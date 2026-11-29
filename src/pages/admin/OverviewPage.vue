<script setup lang="ts">
import { computed } from 'vue'
import StatusBadge from '../../components/StatusBadge.vue'
import { formatDate, rupiah } from '../../lib/format'
import { computeStats, useStore } from '../../lib/store'
import { ArrowRight, ClipboardList, Wallet, Users, Clock3, Package } from 'lucide-vue-next'

const { state } = useStore()
const stats = computed(() => computeStats(state.orders))
</script>

<template>
  <div class="space-y-10">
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
      </div>
      <div class="rounded-[12px] bg-white p-4">
        <p class="flex items-center gap-1.5 text-[12px] font-medium text-foggy"><Users class="h-3.5 w-3.5" />Pelanggan</p>
        <p class="mt-1 text-[22px]/[1.18] font-medium tracking-[-0.02em] text-hof">{{ state.customers.length }}</p>
      </div>
      <div class="rounded-[12px] bg-white p-4">
        <p class="flex items-center gap-1.5 text-[12px] font-medium text-foggy"><Clock3 class="h-3.5 w-3.5" />Menunggu</p>
        <p class="mt-1 flex items-center gap-2 text-[22px]/[1.18] font-medium tracking-[-0.02em] text-hof">
          <span class="h-2 w-2 rounded-full bg-rausch" />{{ stats.pending }}
        </p>
      </div>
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
            <tr><th>ID</th><th>Produk</th><th>Tanggal</th><th>Total</th><th>Status</th></tr>
          </thead>
          <tbody>
            <tr v-for="order in state.orders.slice(0, 5)" :key="order.id">
              <td class="font-medium text-hof">{{ order.id }}</td>
              <td>{{ order.tripTitle }}</td>
              <td class="text-foggy">{{ formatDate(order.createdAt) }}</td>
              <td>{{ rupiah(order.total) }}</td>
              <td><StatusBadge :status="order.status" /></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="rounded-[12px] bg-white">
      <div class="flex items-center justify-between border-b border-bebe px-4 py-3">
        <h2 class="text-[20px]/[1.2] font-semibold tracking-[-0.009em] text-hof">Produk perjalanan</h2>
        <RouterLink :to="{ name: 'admin-trips' }" class="text-[14px] font-medium text-hof underline underline-offset-2">Kelola</RouterLink>
      </div>
      <p class="px-4 py-4 text-[14px] text-foggy">
        {{ state.trips.length }} produk aktif · {{ state.customers.length }} pelanggan terdaftar.
      </p>
    </section>
  </div>
</template>
