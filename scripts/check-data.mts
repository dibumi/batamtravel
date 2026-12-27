import assert from 'node:assert/strict'
import { customers, employees, initialOrders, projects, tasks, trips } from '../src/data/mock.ts'
import { computeRevenueTrend, computeStats, isOverdue, localDate, nextOrderId } from '../src/lib/stats.ts'

const tripIds = new Set(trips.map((t) => t.id))
const orderIds = new Set(initialOrders.map((o) => o.id))
const employeeIds = new Set(employees.map((e) => e.id))
const customerIds = new Set(customers.map((c) => c.id))
const projectIds = new Set(projects.map((p) => p.id))

// Referensi & keunikan ID
assert.equal(tripIds.size, trips.length, 'ID trip unik')
assert.equal(orderIds.size, initialOrders.length, 'ID order unik')
assert.equal(customerIds.size, customers.length, 'ID customer unik')
assert.equal(projectIds.size, projects.length, 'ID project unik')
assert.equal(new Set(tasks.map((t) => t.id)).size, tasks.length, 'ID task unik')
for (const o of initialOrders) {
  assert.ok(tripIds.has(o.tripId), `trip ${o.tripId} ada`)
  assert.ok(customerIds.has(o.customerId), `customer ${o.customerId} ada`)
  const customer = customers.find((c) => c.id === o.customerId)!
  assert.equal(o.customerEmail, customer.email, `email order ${o.id} cocok`)
  assert.ok(o.passengers.length >= 1, `order ${o.id} punya penumpang`)
}
for (const c of customers) {
  assert.equal(c.orders, initialOrders.filter((o) => o.customerId === c.id).length, `jumlah order ${c.id}`)
  const own = initialOrders.filter((o) => o.customerId === c.id)
  assert.ok(!own.length || own.every((o) => o.createdAt.slice(0, 10) >= c.joined), `joined ${c.id} sebelum order`)
}
for (const p of projects) {
  assert.ok(!p.leadId || employeeIds.has(p.leadId), `lead ${p.id}`)
  if (p.reference) {
    const valid = p.reference.type === 'trip' ? tripIds.has(p.reference.id) : orderIds.has(p.reference.id)
    assert.ok(valid, `referensi ${p.id} valid`)
  }
}
for (const t of tasks) {
  assert.ok(projectIds.has(t.projectId), `project task ${t.id}`)
  assert.ok(!t.assigneeId || employeeIds.has(t.assigneeId), `assignee task ${t.id}`)
  assert.ok(t.description.trim().length > 0, `deskripsi task ${t.id}`)
}

// Tanggal relatif hari ini
const today = localDate()
const newestOrder = initialOrders.reduce((max, o) => (o.createdAt > max ? o.createdAt : max), '')
const ageDays = (Date.now() - new Date(newestOrder).getTime()) / 86400000
assert.ok(ageDays >= 0 && ageDays <= 7, `pesanan terbaru dekat hari ini (${ageDays.toFixed(1)} hari)`)
assert.ok(trips.every((t) => t.departure.slice(0, 10) >= today), 'semua keberangkatan mendatang')
assert.ok(initialOrders.every((o) => o.createdAt.slice(0, 10) <= o.departure.slice(0, 10)), 'order sebelum keberangkatan')
assert.ok(tasks.some((t) => t.status !== 'selesai' && isOverdue(t.dueDate, false, today)), 'ada task terlambat')
assert.ok(tasks.filter((t) => t.status !== 'selesai' && t.dueDate >= today).length >= 5, 'ada task mendatang')
assert.ok(projects.some((p) => p.startDate <= today && p.dueDate >= today), 'ada project berjalan')
assert.equal(isOverdue(today, false, today), false, 'tenggat hari ini belum terlambat')

// Stats
const stats = computeStats(initialOrders)
assert.equal(stats.orders, initialOrders.length)
assert.equal(
  stats.revenue,
  initialOrders.filter((o) => o.status !== 'dibatalkan' && o.status !== 'kedaluwarsa').reduce((s, o) => s + o.total, 0),
)
assert.equal(stats.pending, initialOrders.filter((o) => o.status === 'menunggu-pembayaran').length)
const trend = computeRevenueTrend(initialOrders)
assert.ok(trend.last7 >= 0 && trend.last30 >= trend.last7, 'tren 30 hari mencakup 7 hari')

// nextOrderId tidak bentrok walau ada order di tengah yang dihapus
const withoutMiddle = initialOrders.filter((o) => o.id !== 'BT-2026-0006')
const next = nextOrderId(withoutMiddle)
assert.ok(!withoutMiddle.some((o) => o.id === next), 'ID order baru unik')
assert.equal(next, 'BT-2026-0121', 'ID order baru melanjutkan nomor tertinggi')

// Ringkasan seed untuk log
console.log(`OK — ${trips.length} trip, ${initialOrders.length} pesanan, ${customers.length} pelanggan, ${projects.length} project, ${tasks.length} task, ${employees.length} karyawan`)
console.log(`Pesanan terbaru: ${newestOrder.slice(0, 10)} (${ageDays.toFixed(1)} hari lalu) · pendapatan 7 hari ${trend.last7}, 30 hari ${trend.last30}`)
