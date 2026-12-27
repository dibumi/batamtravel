import type { Order } from '../data/mock'

const isPaid = (order: Order) => order.status !== 'dibatalkan' && order.status !== 'kedaluwarsa'

export const computeStats = (orders: Order[]) => ({
  orders: orders.length,
  revenue: orders.filter(isPaid).reduce((sum, o) => sum + o.total, 0),
  pending: orders.filter((o) => o.status === 'menunggu-pembayaran').length,
})

const sumBetween = (orders: Order[], fromDays: number, toDays: number, now: number) =>
  orders
    .filter(isPaid)
    .filter((o) => {
      const at = new Date(o.createdAt).getTime()
      return at >= now - fromDays * 86400000 && at < now - toDays * 86400000
    })
    .reduce((sum, o) => sum + o.total, 0)

const percentChange = (current: number, previous: number) =>
  previous > 0 ? Math.round(((current - previous) / previous) * 100) : null

// Pendapatan 7 & 30 hari terakhir dibanding periode sebelumnya dengan panjang sama.
export const computeRevenueTrend = (orders: Order[], now = new Date()) => {
  const at = now.getTime()
  const last7 = sumBetween(orders, 7, 0, at)
  const last30 = sumBetween(orders, 30, 0, at)
  return {
    last7,
    last30,
    change7: percentChange(last7, sumBetween(orders, 14, 7, at)),
    change30: percentChange(last30, sumBetween(orders, 60, 30, at)),
  }
}

export const nextOrderId = (orders: Order[]) => {
  const prefix = orders[0]?.id.replace(/\d+$/, '') ?? 'BT-2026-'
  const max = orders.reduce((n, o) => {
    const match = /(\d+)$/.exec(o.id)
    return match ? Math.max(n, Number(match[1])) : n
  }, 0)
  return `${prefix}${String(max + 1).padStart(4, '0')}`
}

export const localDate = (date = new Date()) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

export const isOverdue = (dueDate: string, done: boolean, today = localDate()) => !done && Boolean(dueDate) && dueDate < today
