<script setup lang="ts">
import { computed, ref } from 'vue'
import StatusBadge from '../../components/StatusBadge.vue'
import type { OrderStatus } from '../../data/mock'
import { formatDate, rupiah } from '../../lib/format'
import { useStore } from '../../lib/store'
import { ListFilter } from 'lucide-vue-next'
import { CreditCard, Eye } from 'lucide-vue-next'

const { state } = useStore()
const filter = ref<'semua' | OrderStatus>('semua')

const filtered = computed(() =>
  filter.value === 'semua' ? state.orders : state.orders.filter((o) => o.status === filter.value),
)
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-[28px]/[1.43] font-bold text-hof">Pesanan saya</h1>
        <p class="mt-1 text-[14px] text-foggy">{{ state.orders.length }} pesanan</p>
      </div>
      <div class="relative"><ListFilter class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><select v-model="filter" class="input w-auto !pl-10">
        <option value="semua">Semua status</option>
        <option value="menunggu-pembayaran">Menunggu pembayaran</option>
        <option value="dibayar">Dibayar</option>
        <option value="dikonfirmasi">Dikonfirmasi</option>
        <option value="selesai">Selesai</option>
        <option value="dibatalkan">Dibatalkan</option>
        <option value="kedaluwarsa">Kedaluwarsa</option>
      </select></div>
    </div>

    <div class="grid gap-4 sm:grid-cols-2">
      <article v-for="order in filtered" :key="order.id" class="rounded-[12px] bg-white p-4">
        <div class="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p class="text-[12px] font-medium text-foggy">{{ order.id }}</p>
            <h2 class="mt-1 text-[16px] font-medium text-hof">{{ order.tripTitle }}</h2>
            <p class="mt-0.5 text-[14px] text-foggy">{{ order.route }} · {{ formatDate(order.departure) }}</p>
          </div>
          <StatusBadge :status="order.status" />
        </div>
        <div class="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-bebe pt-3">
          <p class="text-[14px] text-foggy">{{ order.passengers.length }} penumpang · <span class="font-semibold text-hof">{{ rupiah(order.total) }}</span></p>
          <div class="flex gap-2">
            <RouterLink :to="{ name: 'account-order', params: { id: order.id } }" class="btn btn-secondary btn-sm">
              <Eye class="h-3.5 w-3.5" /> Detail
            </RouterLink>
            <RouterLink v-if="order.status === 'menunggu-pembayaran'" :to="{ name: 'payment', query: { order: order.id } }" class="btn btn-primary btn-sm">
              <CreditCard class="h-3.5 w-3.5" /> Bayar
            </RouterLink>
          </div>
        </div>
      </article>
    </div>

    <p v-if="!filtered.length" class="text-[14px] text-foggy">Belum ada pesanan dengan status ini.</p>
  </div>
</template>
