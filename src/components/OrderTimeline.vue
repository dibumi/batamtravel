<script setup lang="ts">
import type { Order } from '../data/mock'
import { formatDate, formatTime } from '../lib/format'
import { CheckCircle2 } from 'lucide-vue-next'

const props = defineProps<{ history: Order['statusHistory'] }>()
const labels: Record<Order['status'], string> = {
  'menunggu-pembayaran': 'Pesanan dibuat · Menunggu pembayaran',
  dibayar: 'Pembayaran diterima',
  dikonfirmasi: 'Pesanan dikonfirmasi',
  selesai: 'Pesanan selesai',
  dibatalkan: 'Pesanan dibatalkan',
  kedaluwarsa: 'Pesanan kedaluwarsa',
}
</script>

<template>
  <ol v-if="history.length" class="mt-4">
    <li v-for="(event, index) in history" :key="`${event.status}-${event.at}-${index}`" class="flex gap-3">
      <div class="flex flex-col items-center">
        <span class="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-hof bg-hof text-white">
          <CheckCircle2 class="h-3.5 w-3.5" />
        </span>
        <span v-if="index < history.length - 1" class="my-1 w-px flex-1 bg-hof" />
      </div>
      <div class="pb-4">
        <p class="text-[14px] font-medium text-hof">{{ labels[event.status] }}</p>
        <p class="text-[12px] text-foggy">{{ formatDate(event.at) }} · {{ formatTime(event.at) }} · {{ event.actor }}</p>
      </div>
    </li>
  </ol>
  <p v-else class="mt-3 text-[13px] text-foggy">Riwayat status belum tersedia.</p>
</template>
