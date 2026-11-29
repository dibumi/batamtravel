import { reactive, toRaw } from 'vue'
import {
  customers as seedCustomers,
  initialOrders,
  initialPassengers,
  paymentGateways as seedPaymentGateways,
  trips as seedTrips,
  type Customer,
  type Order,
  type Passenger,
  type PaymentGateway,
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
    isFavorite,
    toggleFavorite,
    upsertPassenger,
    removePassenger,
    isOrderSaved,
  }
}
