<script setup lang="ts">
import { computed } from 'vue'
import StatusBadge from '../../components/StatusBadge.vue'
import { formatDate, rupiah } from '../../lib/format'
import { useStore } from '../../lib/store'
import { ArrowRight, ClipboardList, Clock3, CheckCircle2, Users } from 'lucide-vue-next'

const { state } = useStore()
const recent = computed(() => state.orders.slice(0, 3))
const upcoming = computed(() => state.orders.filter((o) => o.status === 'dikonfirmasi' || o.status === 'dibayar').length)
const done = computed(() => state.orders.filter((o) => o.status === 'selesai').length)
</script>

<template>
  <div class="space-y-10">
    <div>
      <h1 class="text-[28px]/[1.43] font-bold text-hof">Perjalanan saya</h1>
      <p class="mt-1 text-[14px] text-foggy">Selamat datang, {{ state.user?.name ?? 'Pelanggan' }}.</p>
    </div>

    <div class="grid gap-4 sm:grid-cols-3">
      <div class="rounded-[12px] bg-white p-4">
        <p class="flex items-center gap-1.5 text-[12px] font-medium text-foggy"><ClipboardList class="h-3.5 w-3.5" />Total pesanan</p>
        <p class="mt-1 text-[22px]/[1.18] font-medium tracking-[-0.02em] text-hof">{{ state.orders.length }}</p>
      </div>
      <div class="rounded-[12px] bg-white p-4">
        <p class="flex items-center gap-1.5 text-[12px] font-medium text-foggy"><Clock3 class="h-3.5 w-3.5" />Akan datang</p>
        <p class="mt-1 text-[22px]/[1.18] font-medium tracking-[-0.02em] text-hof">{{ upcoming }}</p>
      </div>
      <div class="rounded-[12px] bg-white p-4">
        <p class="flex items-center gap-1.5 text-[12px] font-medium text-foggy"><CheckCircle2 class="h-3.5 w-3.5" />Selesai</p>
        <p class="mt-1 text-[22px]/[1.18] font-medium tracking-[-0.02em] text-hof">{{ done }}</p>
      </div>
    </div>

    <section class="rounded-[12px] bg-white">
      <div class="flex items-center justify-between border-b border-bebe px-4 py-3">
        <h2 class="text-[20px]/[1.2] font-semibold tracking-[-0.009em] text-hof">Pesanan terbaru</h2>
        <RouterLink :to="{ name: 'account-orders' }" class="inline-flex items-center gap-1 text-[14px] font-medium text-hof underline underline-offset-2">
          Lihat semua <ArrowRight class="h-3.5 w-3.5" />
        </RouterLink>
      </div>
      <div class="overflow-x-auto">
        <table class="table-base min-w-[560px]">
          <thead>
            <tr><th>No. pesanan</th><th>Perjalanan</th><th>Tanggal</th><th>Total</th><th>Status</th></tr>
          </thead>
          <tbody>
            <tr v-for="order in recent" :key="order.id">
              <td class="font-medium text-hof">
                <RouterLink :to="{ name: 'account-order', params: { id: order.id } }" class="hover:underline">
                  {{ order.id }}
                </RouterLink>
              </td>
              <td>{{ order.tripTitle }}</td>
              <td class="text-foggy">{{ formatDate(order.departure) }}</td>
              <td>{{ rupiah(order.total) }}</td>
              <td><StatusBadge :status="order.status" /></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="rounded-[12px] bg-white">
      <div class="flex items-center justify-between border-b border-bebe px-4 py-3">
        <h2 class="text-[20px]/[1.2] font-semibold tracking-[-0.009em] text-hof">Penumpang tersimpan</h2>
        <RouterLink :to="{ name: 'account-passengers' }" class="inline-flex items-center gap-1 text-[14px] font-medium text-hof underline underline-offset-2">
          Kelola <ArrowRight class="h-3.5 w-3.5" />
        </RouterLink>
      </div>
      <ul class="divide-y divide-bebe">
        <li v-for="p in state.passengers" :key="p.id" class="flex items-center justify-between px-4 py-3 text-[14px]">
          <span class="flex items-center gap-2 font-medium text-hof"><Users class="h-4 w-4 text-foggy" />{{ p.name }}</span>
          <span class="text-foggy">•••• {{ p.idNumber.slice(-4) }}</span>
        </li>
      </ul>
    </section>
  </div>
</template>
