import { reactive, toRaw, watch } from 'vue'
import {
  customers as seedCustomers,
  employees as seedEmployees,
  initialOrders,
  initialPassengers,
  paymentGateways as seedPaymentGateways,
  projects as seedProjects,
  tasks as seedTasks,
  trips as seedTrips,
  type Customer,
  type Employee,
  type Order,
  type Passenger,
  type PaymentGateway,
  type Project,
  type ProjectTask,
  type Trip,
} from '../data/mock'
import { nextOrderId } from './stats'

export type Role = 'user' | 'admin'
export type { Customer }

const STORAGE_KEY = 'batamtravel-state-v1'
const PERSIST_KEYS = [
  'user',
  'orders',
  'passengers',
  'trips',
  'customers',
  'paymentGateways',
  'employees',
  'projects',
  'tasks',
  'favorites',
] as const

interface State {
  user: { name: string; email: string; phone: string; role: Role } | null
  orders: Order[]
  passengers: Passenger[]
  trips: Trip[]
  customers: Customer[]
  paymentGateways: PaymentGateway[]
  employees: Employee[]
  projects: Project[]
  tasks: ProjectTask[]
  cart: {
    trip: Trip
    passengerCount: number
    passengers: Passenger[]
    customerName: string
    customerEmail: string
    customerPhone: string
    saveToAccount: boolean
  } | null
  paymentMethod: string
  lastOrderId: string | null
  favorites: string[]
}

const createSeedState = (): State => ({
  user: null,
  orders: structuredClone(initialOrders),
  passengers: structuredClone(initialPassengers),
  trips: structuredClone(seedTrips),
  customers: structuredClone(seedCustomers),
  paymentGateways: structuredClone(seedPaymentGateways),
  employees: structuredClone(seedEmployees),
  projects: structuredClone(seedProjects),
  tasks: structuredClone(seedTasks),
  cart: null,
  paymentMethod: 'va',
  lastOrderId: null,
  favorites: [],
})

const loadState = (): State => {
  const fresh = createSeedState()
  try {
    if (typeof localStorage === 'undefined') return fresh
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return fresh
    const saved = JSON.parse(raw) as Partial<State>
    if (!Array.isArray(saved.orders) || !Array.isArray(saved.tasks) || !Array.isArray(saved.trips)) return fresh
    for (const key of PERSIST_KEYS) {
      if (saved[key] !== undefined) (fresh as unknown as Record<string, unknown>)[key] = saved[key]
    }
  } catch {
    // data tersimpan rusak atau tidak bisa dibaca → mulai dari seed
  }
  return fresh
}

const state = reactive<State>(loadState())

// Setiap perubahan state langsung ditulis agar data admin bertahan setelah reload.
watch(
  () => state,
  () => {
    try {
      if (typeof localStorage === 'undefined') return
      const data = Object.fromEntries(PERSIST_KEYS.map((key) => [key, state[key]]))
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch {
      // penyimpanan penuh/diblokir → demo tetap berjalan in-memory
    }
  },
  { deep: true, flush: 'sync' },
)

export const useStore = () => {
  const login = (role: Role = 'user') => {
    state.user =
      role === 'admin'
        ? { name: 'Admin Batam Travel', email: 'admin@batamtravel.test', phone: '0812 1000 2000', role }
        : { name: 'Rudi Hartono', email: 'rudi@example.com', phone: '0812 3456 7890', role }
  }
  const logout = () => {
    state.user = null
  }

  const startBooking = (trip: Trip, passengerCount = 1) => {
    state.cart = {
      trip,
      passengerCount,
      passengers: [],
      customerName: state.user?.name ?? '',
      customerEmail: state.user?.email ?? '',
      customerPhone: state.user?.phone ?? '',
      saveToAccount: true,
    }
  }

  const isOrderSaved = (p: Passenger) => state.passengers.some((saved) => saved.idNumber === p.idNumber)

  const upsertPassenger = (p: Passenger) => {
    const index = state.passengers.findIndex((saved) => saved.id === p.id)
    if (index >= 0) state.passengers[index] = p
    else state.passengers.push({ ...p })
  }

  const removePassenger = (id: string) => {
    state.passengers = state.passengers.filter((p) => p.id !== id)
  }

  const syncCustomerOrders = () => {
    state.customers.forEach((customer) => {
      customer.orders = state.orders.filter((o) => o.customerId === customer.id).length
    })
  }

  const placeOrder = () => {
    if (!state.cart) return null
    const { trip, passengers, saveToAccount, customerName, customerEmail, customerPhone } = state.cart
    const order: Order = {
      id: nextOrderId(state.orders),
      tripId: trip.id,
      tripTitle: trip.title,
      type: trip.type,
      route: `${trip.from} → ${trip.to}`,
      departure: trip.departure,
      total: trip.price * passengers.length,
      customerId: state.customers.find((c) => c.email === customerEmail)?.id ?? '',
      customerName,
      customerEmail,
      customerPhone,
      status: 'menunggu-pembayaran',
      statusHistory: [{ status: 'menunggu-pembayaran', at: new Date().toISOString(), actor: 'Sistem' }],
      createdAt: new Date().toISOString(),
      passengers: passengers.map((p) => ({ ...toRaw(p) })),
    }
    state.orders.unshift(order)
    state.lastOrderId = order.id
    syncCustomerOrders()
    if (saveToAccount) passengers.forEach((p) => !isOrderSaved(p) && upsertPassenger(p))
    return order
  }

  const orderById = (id: string) => state.orders.find((o) => o.id === id)

  const setOrderStatus = (id: string, status: Order['status']) => {
    const order = state.orders.find((o) => o.id === id)
    if (order && order.status !== status) {
      order.status = status
      order.statusHistory.push({
        status,
        at: new Date().toISOString(),
        actor: status === 'dibayar' ? 'Pembayaran otomatis' : state.user?.name ?? 'Sistem',
      })
    }
  }

  const removeOrder = (id: string) => {
    state.orders = state.orders.filter((o) => o.id !== id)
    syncCustomerOrders()
  }

  const tripById = (id: string) => state.trips.find((t) => t.id === id)

  const upsertTrip = (trip: Trip) => {
    const index = state.trips.findIndex((t) => t.id === trip.id)
    if (index >= 0) state.trips[index] = trip
    else state.trips.unshift(trip)
  }

  const removeTrip = (id: string) => {
    state.trips = state.trips.filter((t) => t.id !== id)
    state.projects.forEach((p) => {
      if (p.reference?.type === 'trip' && p.reference.id === id) p.reference = null
    })
  }

  const upsertCustomer = (customer: Customer) => {
    const index = state.customers.findIndex((c) => c.id === customer.id)
    if (index >= 0) state.customers[index] = customer
    else state.customers.unshift(customer)
  }

  const removeCustomer = (id: string) => {
    state.customers = state.customers.filter((c) => c.id !== id)
    state.orders.forEach((o) => {
      if (o.customerId === id) o.customerId = ''
    })
    syncCustomerOrders()
  }

  const upsertPaymentGateway = (gateway: PaymentGateway) => {
    const index = state.paymentGateways.findIndex((g) => g.id === gateway.id)
    if (index >= 0) state.paymentGateways[index] = gateway
    else state.paymentGateways.push(gateway)
  }

  const removePaymentGateway = (id: string) => {
    state.paymentGateways = state.paymentGateways.filter((g) => g.id !== id)
  }

  const togglePaymentGateway = (id: string) => {
    const gateway = state.paymentGateways.find((g) => g.id === id)
    if (gateway) gateway.active = !gateway.active
  }

  const upsertEmployee = (employee: Employee) => {
    const index = state.employees.findIndex((e) => e.id === employee.id)
    if (index >= 0) state.employees[index] = employee
    else state.employees.unshift(employee)
  }

  // Karyawan yang dihapus tidak membuang project/task; penanggung jawabnya dikosongkan.
  const removeEmployee = (id: string) => {
    state.employees = state.employees.filter((e) => e.id !== id)
    state.projects.forEach((p) => {
      if (p.leadId === id) p.leadId = ''
    })
    state.tasks.forEach((t) => {
      if (t.assigneeId === id) t.assigneeId = ''
    })
  }

  const upsertProject = (project: Project) => {
    const index = state.projects.findIndex((p) => p.id === project.id)
    if (index >= 0) state.projects[index] = project
    else state.projects.unshift(project)
  }

  const removeProject = (id: string) => {
    state.projects = state.projects.filter((p) => p.id !== id)
    state.tasks = state.tasks.filter((t) => t.projectId !== id)
  }

  const upsertTask = (task: ProjectTask) => {
    const index = state.tasks.findIndex((t) => t.id === task.id)
    if (index >= 0) state.tasks[index] = task
    else state.tasks.push(task)
  }

  const removeTask = (id: string) => {
    state.tasks = state.tasks.filter((t) => t.id !== id)
  }

  const referenceLabel = (ref: Project['reference']) => {
    if (!ref) return ''
    if (ref.type === 'trip') return state.trips.find((t) => t.id === ref.id)?.title ?? ref.id
    const order = state.orders.find((o) => o.id === ref.id)
    return order ? `${order.id} · ${order.customerName}` : ref.id
  }

  const referenceRoute = (ref: NonNullable<Project['reference']>) =>
    ref.type === 'trip'
      ? { name: 'admin-trip', params: { id: ref.id } }
      : { name: 'admin-order', params: { id: ref.id } }

  const isFavorite = (tripId: string) => state.favorites.includes(tripId)

  const toggleFavorite = (tripId: string) => {
    state.favorites = isFavorite(tripId)
      ? state.favorites.filter((id) => id !== tripId)
      : [...state.favorites, tripId]
  }

  // Kembalikan semua data ke seed; sesi login admin yang sedang aktif dipertahankan.
  const resetDemoData = () => {
    const user = state.user
    Object.assign(state, createSeedState(), { user })
    try {
      if (typeof localStorage !== 'undefined') localStorage.removeItem(STORAGE_KEY)
    } catch {
      // abaikan jika storage tidak tersedia
    }
  }

  return {
    state,
    login,
    logout,
    resetDemoData,
    startBooking,
    placeOrder,
    orderById,
    setOrderStatus,
    removeOrder,
    tripById,
    upsertTrip,
    removeTrip,
    upsertCustomer,
    removeCustomer,
    upsertPaymentGateway,
    removePaymentGateway,
    togglePaymentGateway,
    upsertEmployee,
    removeEmployee,
    upsertProject,
    removeProject,
    upsertTask,
    removeTask,
    referenceLabel,
    referenceRoute,
    isFavorite,
    toggleFavorite,
    upsertPassenger,
    removePassenger,
    isOrderSaved,
  }
}
