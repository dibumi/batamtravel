import { reactive, toRaw } from 'vue'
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

export type Role = 'user' | 'admin'
export type { Customer }

// Derived from the order list so the dashboard never shows a stale hardcoded number.
export const computeStats = (orders: Order[]) => ({
  orders: orders.length,
  revenue: orders
    .filter((o) => o.status !== 'dibatalkan' && o.status !== 'kedaluwarsa')
    .reduce((sum, o) => sum + o.total, 0),
  pending: orders.filter((o) => o.status === 'menunggu-pembayaran').length,
})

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

const state = reactive<State>({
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

  const placeOrder = () => {
    if (!state.cart) return null
    const { trip, passengers, saveToAccount, customerName, customerEmail, customerPhone } = state.cart
    const order: Order = {
      id: `BT-2026-${String(state.orders.length + 1).padStart(4, '0')}`,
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
  }

  const tripById = (id: string) => state.trips.find((t) => t.id === id)

  const upsertTrip = (trip: Trip) => {
    const index = state.trips.findIndex((t) => t.id === trip.id)
    if (index >= 0) state.trips[index] = trip
    else state.trips.unshift(trip)
  }

  const removeTrip = (id: string) => {
    state.trips = state.trips.filter((t) => t.id !== id)
  }

  const upsertCustomer = (customer: Customer) => {
    const index = state.customers.findIndex((c) => c.id === customer.id)
    if (index >= 0) state.customers[index] = customer
    else state.customers.unshift(customer)
  }

  const removeCustomer = (id: string) => {
    state.customers = state.customers.filter((c) => c.id !== id)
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

  return {
    state,
    login,
    logout,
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
