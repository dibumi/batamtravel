<script setup lang="ts">
import { computed } from 'vue'
import StatusBadge from '../../components/StatusBadge.vue'
import WorkBadge from '../../components/WorkBadge.vue'
import type { OrderStatus, TripType } from '../../data/mock'
import { formatDate, rupiah } from '../../lib/format'
import { computeRevenueTrend, computeStats, isOverdue, localDate } from '../../lib/stats'
import { useStore } from '../../lib/store'
import { AlertTriangle, ArrowRight, BarChart3, CalendarClock, ClipboardList, ListChecks, Package, Users, Wallet, Clock3 } from 'lucide-vue-next'

const { state } = useStore()
const stats = computed(() => computeStats(state.orders))
const trend = computed(() => computeRevenueTrend(state.orders))
const today = localDate()

const statusOrder: OrderStatus[] = [
  'menunggu-pembayaran',
  'dibayar',
  'dikonfirmasi',
  'selesai',
  'dibatalkan',
  'kedaluwarsa',
]

const statusCounts = computed(() =>
  statusOrder.map((status) => ({
    status,
    count: state.orders.filter((o) => o.status === status).length,
  })),
)

const topTrips = computed(() => {
  const map = new Map<string, { title: string; type: TripType; orders: number; revenue: number }>()
  for (const order of state.orders) {
    if (order.status === 'dibatalkan' || order.status === 'kedaluwarsa') continue
    const row = map.get(order.tripId) ?? { title: order.tripTitle, type: order.type, orders: 0, revenue: 0 }
    row.orders += 1
    row.revenue += order.total
    map.set(order.tripId, row)
  }
  return [...map.entries()]
    .map(([id, row]) => ({ id, ...row }))
    .sort((a, b) => b.orders - a.orders || b.revenue - a.revenue)
    .slice(0, 5)
})

const activeProjects = computed(() =>
  state.projects
    .filter((p) => p.status !== 'selesai')
    .sort((a, b) => Number(b.status === 'berjalan') - Number(a.status === 'berjalan'))
    .map((p) => {
      const list = state.tasks.filter((t) => t.projectId === p.id)
      const done = list.filter((t) => t.status === 'selesai').length
      return { ...p, done, total: list.length, percent: list.length ? Math.round((done / list.length) * 100) : 0 }
    }),
)

const overdueCount = computed(() => state.tasks.filter((t) => isOverdue(t.dueDate, t.status === 'selesai', today)).length)

const upcomingTasks = computed(() =>
  state.tasks
    .filter((t) => t.status !== 'selesai' && t.dueDate)
    .map((t) => ({
      ...t,
      overdue: isOverdue(t.dueDate, false, today),
      projectName: state.projects.find((p) => p.id === t.projectId)?.name ?? t.projectId,
      assigneeName: state.employees.find((e) => e.id === t.assigneeId)?.name ?? 'Belum ditugaskan',
    }))
    .sort((a, b) => Number(a.overdue) - Number(b.overdue) || a.dueDate.localeCompare(b.dueDate))
    .slice(0, 5),
)
</script>

<template>
  <div class="space-y-8">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-[28px]/[1.43] font-bold text-hof">Ringkasan</h1>
        <p class="mt-1 text-[14px] text-foggy">Pantau pesanan dan performa penjualan.</p>
      </div>
      <RouterLink :to="{ name: 'admin-trips' }" class="btn btn-secondary">
        <Package class="h-4 w-4" /> Kelola produk
      </RouterLink>
    </div>

    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div class="rounded-[12px] bg-white p-4">
        <p class="flex items-center gap-1.5 text-[12px] font-medium text-foggy"><ClipboardList class="h-3.5 w-3.5" />Pesanan</p>
        <p class="mt-1 text-[22px]/[1.18] font-medium tracking-[-0.02em] text-hof">{{ stats.orders }}</p>
      </div>
      <div class="rounded-[12px] bg-white p-4">
        <p class="flex items-center gap-1.5 text-[12px] font-medium text-foggy"><Wallet class="h-3.5 w-3.5" />Pendapatan</p>
        <p class="mt-1 text-[22px]/[1.18] font-medium tracking-[-0.02em] text-hof">{{ rupiah(stats.revenue) }}</p>
        <p class="mt-1.5 text-[12px] text-foggy">7 hari {{ rupiah(trend.last7) }} · 30 hari {{ rupiah(trend.last30) }}</p>
        <p v-if="trend.change30 !== null" class="mt-0.5 text-[12px] text-foggy">
          30 hari
          <span class="font-medium text-hof">{{ trend.change30 >= 0 ? 'naik' : 'turun' }} {{ Math.abs(trend.change30) }}%</span>
          vs 30 hari sebelumnya
        </p>
      </div>
      <div class="rounded-[12px] bg-white p-4">
        <p class="flex items-center gap-1.5 text-[12px] font-medium text-foggy"><Users class="h-3.5 w-3.5" />Pelanggan</p>
        <p class="mt-1 text-[22px]/[1.18] font-medium tracking-[-0.02em] text-hof">{{ state.customers.length }}</p>
      </div>
      <div class="rounded-[12px] bg-white p-4">
        <p class="flex items-center gap-1.5 text-[12px] font-medium text-foggy"><Clock3 class="h-3.5 w-3.5" />Menunggu</p>
        <p class="mt-1 flex items-center gap-2 text-[22px]/[1.18] font-medium tracking-[-0.02em] text-hof">
          <span class="h-2 w-2 rounded-full bg-accent" />{{ stats.pending }}
        </p>
      </div>
    </div>

    <div class="grid gap-4 lg:grid-cols-2">
      <section class="rounded-[12px] bg-white">
        <div class="flex items-center gap-2 border-b border-bebe px-4 py-3">
          <BarChart3 class="h-4 w-4 text-foggy" />
          <h2 class="text-[20px]/[1.2] font-semibold tracking-[-0.009em] text-hof">Status pesanan</h2>
        </div>
        <ul class="divide-y divide-bebe px-4">
          <li v-for="row in statusCounts" :key="row.status" class="flex items-center justify-between py-2.5">
            <StatusBadge :status="row.status" />
            <span class="text-[14px] font-medium text-hof">{{ row.count }}</span>
          </li>
        </ul>
      </section>

      <section class="rounded-[12px] bg-white">
        <div class="flex items-center justify-between border-b border-bebe px-4 py-3">
          <div class="flex items-center gap-2">
            <ListChecks class="h-4 w-4 text-foggy" />
            <h2 class="text-[20px]/[1.2] font-semibold tracking-[-0.009em] text-hof">Project aktif</h2>
          </div>
          <RouterLink :to="{ name: 'admin-projects' }" class="inline-flex items-center gap-1 text-[14px] font-medium text-hof underline underline-offset-2">
            Lihat semua <ArrowRight class="h-3.5 w-3.5" />
          </RouterLink>
        </div>
        <ul class="divide-y divide-bebe px-4">
          <li v-for="p in activeProjects" :key="p.id" class="py-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <RouterLink :to="{ name: 'admin-project', params: { id: p.id } }" class="text-[14px] font-medium text-hof underline underline-offset-2">
                {{ p.name }}
              </RouterLink>
              <WorkBadge :status="p.status" />
            </div>
            <div class="mt-2 flex items-center gap-3">
              <div class="h-1.5 flex-1 overflow-hidden rounded-full bg-faint">
                <div class="h-full rounded-full bg-hof" :style="{ width: `${p.percent}%` }" />
              </div>
              <span class="shrink-0 text-[12px] text-foggy">{{ p.done }}/{{ p.total }} selesai</span>
            </div>
          </li>
          <li v-if="!activeProjects.length" class="py-6 text-center text-[14px] text-foggy">Tidak ada project aktif.</li>
        </ul>
      </section>
    </div>

    <section class="rounded-[12px] bg-white">
      <div class="flex items-center justify-between border-b border-bebe px-4 py-3">
        <h2 class="text-[20px]/[1.2] font-semibold tracking-[-0.009em] text-hof">Pesanan terbaru</h2>
        <RouterLink :to="{ name: 'admin-orders' }" class="inline-flex items-center gap-1 text-[14px] font-medium text-hof underline underline-offset-2">
          Lihat semua <ArrowRight class="h-3.5 w-3.5" />
        </RouterLink>
      </div>
      <div class="overflow-x-auto">
        <table class="table-base min-w-[640px]">
          <thead>
            <tr><th>ID</th><th>Produk</th><th>Pelanggan</th><th>Tanggal pesan</th><th>Total</th><th>Status</th></tr>
          </thead>
          <tbody>
            <tr v-for="order in state.orders.slice(0, 8)" :key="order.id">
              <td class="font-medium text-hof">
                <RouterLink :to="{ name: 'admin-order', params: { id: order.id } }" class="underline underline-offset-2">{{ order.id }}</RouterLink>
              </td>
              <td>{{ order.tripTitle }}</td>
              <td class="text-foggy">{{ order.customerName }}</td>
              <td class="text-foggy">{{ formatDate(order.createdAt) }}</td>
              <td>{{ rupiah(order.total) }}</td>
              <td><StatusBadge :status="order.status" /></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <div class="grid gap-4 lg:grid-cols-2">
      <section class="rounded-[12px] bg-white">
        <div class="flex items-center justify-between border-b border-bebe px-4 py-3">
          <h2 class="text-[20px]/[1.2] font-semibold tracking-[-0.009em] text-hof">Produk terlaris</h2>
          <RouterLink :to="{ name: 'admin-trips' }" class="text-[14px] font-medium text-hof underline underline-offset-2">Kelola</RouterLink>
        </div>
        <div class="overflow-x-auto">
          <table class="table-base min-w-[420px]">
            <thead>
              <tr><th>Produk</th><th>Jenis</th><th class="text-right">Terjual</th><th class="text-right">Pendapatan</th></tr>
            </thead>
            <tbody>
              <tr v-for="trip in topTrips" :key="trip.id">
                <td>
                  <RouterLink :to="{ name: 'admin-trip', params: { id: trip.id } }" class="font-medium text-hof underline underline-offset-2">
                    {{ trip.title }}
                  </RouterLink>
                </td>
                <td><span class="chip">{{ trip.type === 'tiket' ? 'Tiket' : 'Paket' }}</span></td>
                <td class="text-right">{{ trip.orders }}</td>
                <td class="text-right">{{ rupiah(trip.revenue) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="rounded-[12px] bg-white">
        <div class="flex items-center gap-2 border-b border-bebe px-4 py-3">
          <CalendarClock class="h-4 w-4 text-foggy" />
          <h2 class="text-[20px]/[1.2] font-semibold tracking-[-0.009em] text-hof">Task terdekat tenggat</h2>
          <span v-if="overdueCount" class="badge ml-auto"><AlertTriangle class="h-3.5 w-3.5 text-accent" />{{ overdueCount }} terlambat</span>
        </div>
        <ul class="divide-y divide-bebe px-4">
          <li v-for="t in upcomingTasks" :key="t.id" class="py-3">
            <div class="flex flex-wrap items-start justify-between gap-2">
              <div class="min-w-0">
                <p class="text-[14px] font-medium text-hof">{{ t.title }}</p>
                <p class="mt-0.5 text-[12px] text-foggy">
                  <RouterLink :to="{ name: 'admin-project', params: { id: t.projectId } }" class="underline underline-offset-2">{{ t.projectName }}</RouterLink>
                  · {{ t.assigneeName }}
                </p>
              </div>
              <div class="flex shrink-0 flex-col items-end gap-1">
                <div class="flex flex-wrap items-center justify-end gap-1.5">
                  <span v-if="t.overdue" class="badge"><AlertTriangle class="h-3.5 w-3.5 text-accent" />Terlambat</span>
                  <WorkBadge :status="t.status" />
                </div>
                <span class="text-[12px] text-foggy">{{ formatDate(t.dueDate) }}</span>
              </div>
            </div>
          </li>
          <li v-if="!upcomingTasks.length" class="py-6 text-center text-[14px] text-foggy">Tidak ada task mendatang.</li>
        </ul>
      </section>
    </div>

    <p class="text-[14px] text-foggy">
      {{ state.trips.length }} produk perjalanan · {{ state.tasks.length }} task di {{ state.projects.length }} project · {{ state.employees.length }} karyawan.
    </p>
  </div>
</template>
