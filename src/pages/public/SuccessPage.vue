<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { rupiah } from '../../lib/format'
import { useStore } from '../../lib/store'
import { CheckCircle2, Home, Receipt } from 'lucide-vue-next'

const route = useRoute()
const { orderById } = useStore()
const order = computed(() => orderById(String(route.params.orderId)))
</script>

<template>
  <div class="bg-white pb-12">
    <div class="container-page flex max-w-[560px] flex-col items-center py-16 text-center">
      <div class="grid h-14 w-14 place-items-center rounded-full border border-bebe text-hof">
        <CheckCircle2 class="h-7 w-7" />
      </div>
      <h1 class="mt-4 text-[28px]/[1.43] font-bold text-hof">Pemesanan dikonfirmasi</h1>
      <p class="mt-1 text-[14px] text-foggy">Detail pesanan tersimpan di dashboard Anda.</p>

      <div v-if="order" class="mt-6 w-full rounded-[12px] bg-white p-5 text-left shadow-subtle">
        <dl class="divide-y divide-bebe text-[14px]">
          <div class="flex justify-between gap-4 py-3">
            <dt class="text-foggy">Nomor pesanan</dt>
            <dd class="font-semibold text-hof">{{ order.id }}</dd>
          </div>
          <div class="flex justify-between gap-4 py-3">
            <dt class="text-foggy">Perjalanan</dt>
            <dd class="text-right font-medium text-hof">{{ order.tripTitle }}</dd>
          </div>
          <div class="flex justify-between gap-4 py-3">
            <dt class="text-foggy">Total</dt>
            <dd class="font-semibold text-hof">{{ rupiah(order.total) }}</dd>
          </div>
          <div class="flex justify-between gap-4 py-3">
            <dt class="text-foggy">Status</dt>
            <dd><span class="badge"><span class="h-1.5 w-1.5 rounded-full bg-hof" />Dibayar</span></dd>
          </div>
        </dl>
      </div>

      <div class="mt-6 flex flex-wrap justify-center gap-3">
        <RouterLink :to="{ name: 'account-order', params: { id: route.params.orderId } }" class="btn btn-primary">
          <Receipt class="h-4 w-4" /> Lihat pesanan
        </RouterLink>
        <RouterLink :to="{ name: 'home' }" class="btn btn-secondary">
          <Home class="h-4 w-4" /> Kembali ke beranda
        </RouterLink>
      </div>
    </div>
  </div>
</template>
