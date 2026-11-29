<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import StatusBadge from '../../components/StatusBadge.vue'
import OrderTimeline from '../../components/OrderTimeline.vue'
import type { OrderStatus } from '../../data/mock'
import { formatDate, formatTime, rupiah } from '../../lib/format'
import { useStore } from '../../lib/store'
import { ArrowLeft, CalendarDays, ListFilter, Mail, MapPin, Phone, UserRound, Users } from 'lucide-vue-next'

const route = useRoute()
const { state, setOrderStatus } = useStore()
const order = computed(() => state.orders.find((o) => o.id === route.params.id))

const statusOptions: { value: OrderStatus; label: string }[] = [
  { value: 'menunggu-pembayaran', label: 'Menunggu pembayaran' },
  { value: 'dibayar', label: 'Dibayar' },
  { value: 'dikonfirmasi', label: 'Dikonfirmasi' },
  { value: 'selesai', label: 'Selesai' },
  { value: 'dibatalkan', label: 'Dibatalkan' },
  { value: 'kedaluwarsa', label: 'Kedaluwarsa' },
]
</script>

<template>
  <div v-if="order" class="space-y-6">
    <RouterLink :to="{ name: 'admin-orders' }" class="inline-flex items-center gap-1.5 text-[14px] font-medium text-hof underline underline-offset-2">
      <ArrowLeft class="h-4 w-4" /> Pesanan
    </RouterLink>

    <div class="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 class="text-[28px]/[1.43] font-bold text-hof">{{ order.id }}</h1>
        <p class="mt-1 text-[14px] text-foggy">{{ order.tripTitle }}</p>
      </div>
      <StatusBadge :status="order.status" />
    </div>

    <div class="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div class="space-y-6">
        <section class="rounded-[12px] bg-white p-4">
          <h2 class="flex items-center gap-2 text-[20px]/[1.2] font-semibold tracking-[-0.009em] text-hof">
            <UserRound class="h-4 w-4" /> Data pemesan
          </h2>
          <dl class="mt-3 grid gap-3 text-[14px] sm:grid-cols-3">
            <div>
              <dt class="flex items-center gap-1.5 text-[12px] text-foggy"><UserRound class="h-3.5 w-3.5" />Nama lengkap</dt>
              <dd class="mt-0.5 font-medium text-hof">{{ order.customerName || '—' }}</dd>
            </div>
            <div>
              <dt class="flex items-center gap-1.5 text-[12px] text-foggy"><Mail class="h-3.5 w-3.5" />Email</dt>
              <dd class="mt-0.5 break-all font-medium text-hof">{{ order.customerEmail || '—' }}</dd>
            </div>
            <div>
              <dt class="flex items-center gap-1.5 text-[12px] text-foggy"><Phone class="h-3.5 w-3.5" />Nomor telepon</dt>
              <dd class="mt-0.5 font-medium text-hof">{{ order.customerPhone || '—' }}</dd>
            </div>
          </dl>
        </section>

        <section class="rounded-[12px] bg-white p-4">
          <h2 class="flex items-center gap-2 text-[20px]/[1.2] font-semibold tracking-[-0.009em] text-hof">
            <Users class="h-4 w-4" /> Penumpang ({{ order.passengers.length }})
          </h2>
          <ul class="mt-3 divide-y divide-bebe">
            <li v-for="p in order.passengers" :key="p.id" class="flex items-center justify-between gap-3 py-3 text-[14px]">
              <div>
                <p class="font-medium text-hof">{{ p.name }}</p>
                <p class="text-[12px] text-foggy">{{ p.birthDate ? formatDate(p.birthDate) : '—' }}</p>
              </div>
              <span class="text-foggy">{{ p.idNumber }}</span>
            </li>
          </ul>
        </section>

        <section class="rounded-[12px] bg-white p-4">
          <h2 class="text-[20px]/[1.2] font-semibold tracking-[-0.009em] text-hof">Riwayat status</h2>
          <OrderTimeline :history="order.statusHistory ?? []" />
        </section>

        <section class="rounded-[12px] bg-white p-4">
          <h2 class="text-[20px]/[1.2] font-semibold tracking-[-0.009em] text-hof">Ubah status</h2>
          <div class="mt-3 max-w-xs">
            <label class="label" for="ostatus">Status pesanan</label>
            <div class="relative"><ListFilter class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><select
              id="ostatus"
              class="input !pl-10"
              :value="order.status"
              @change="setOrderStatus(order.id, ($event.target as HTMLSelectElement).value as OrderStatus)"
            >
              <option v-for="opt in statusOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
            </select></div>
          </div>
        </section>
      </div>

      <aside class="h-fit space-y-4 rounded-[12px] bg-white p-4">
        <div>
          <p class="text-[12px] font-medium text-foggy">Total</p>
          <p class="mt-1 text-[22px]/[1.18] font-medium tracking-[-0.02em] text-hof">{{ rupiah(order.total) }}</p>
        </div>
        <dl class="space-y-3 border-t border-bebe pt-4 text-[14px]">
          <div class="flex items-center justify-between gap-3">
            <dt class="flex items-center gap-1.5 text-foggy"><MapPin class="h-3.5 w-3.5" />Rute</dt>
            <dd class="text-right font-medium text-hof">{{ order.route }}</dd>
          </div>
          <div class="flex items-center justify-between gap-3">
            <dt class="flex items-center gap-1.5 text-foggy"><CalendarDays class="h-3.5 w-3.5" />Berangkat</dt>
            <dd class="text-right font-medium text-hof">{{ formatDate(order.departure) }}</dd>
          </div>
          <div class="flex items-center justify-between gap-3">
            <dt class="text-foggy">Dibuat</dt>
            <dd class="text-right font-medium text-hof">{{ formatDate(order.createdAt) }} · {{ formatTime(order.createdAt) }}</dd>
          </div>
        </dl>
      </aside>
    </div>
  </div>

  <div v-else class="rounded-[12px] bg-white p-6 text-center text-[14px] text-foggy">Pesanan tidak ditemukan.</div>
</template>
