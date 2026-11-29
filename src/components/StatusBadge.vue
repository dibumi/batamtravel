<script setup lang="ts">
import { CheckCircle2, CircleDollarSign, CircleSlash, Clock } from 'lucide-vue-next'
import type { OrderStatus } from '../data/mock'

defineProps<{ status: OrderStatus }>()

const labels: Record<OrderStatus, string> = {
  'menunggu-pembayaran': 'Menunggu pembayaran',
  dibayar: 'Dibayar',
  dikonfirmasi: 'Dikonfirmasi',
  selesai: 'Selesai',
  dibatalkan: 'Dibatalkan',
  kedaluwarsa: 'Kedaluwarsa',
}

const icons = {
  'menunggu-pembayaran': Clock,
  dibayar: CircleDollarSign,
  dikonfirmasi: CheckCircle2,
  selesai: CheckCircle2,
  dibatalkan: CircleSlash,
  kedaluwarsa: CircleSlash,
}
</script>

<template>
  <span class="badge">
    <component :is="icons[status]" class="h-3.5 w-3.5" :class="status === 'menunggu-pembayaran' ? 'text-rausch' : 'text-hof'" />
    {{ labels[status] }}
  </span>
</template>
