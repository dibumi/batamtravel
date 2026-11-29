<script setup lang="ts">
import { computed, ref } from 'vue'
import StatusBadge from '../../components/StatusBadge.vue'
import ConfirmModal from '../../components/ConfirmModal.vue'
import type { OrderStatus } from '../../data/mock'
import { formatDate, rupiah } from '../../lib/format'
import { useStore } from '../../lib/store'
import { Eye, ListFilter, Search, SearchX, Trash2 } from 'lucide-vue-next'

const { state, removeOrder } = useStore()
const search = ref('')
const status = ref<'semua' | OrderStatus>('semua')
const pendingDelete = ref<string | null>(null)

const statusOptions: { value: OrderStatus; label: string }[] = [
  { value: 'menunggu-pembayaran', label: 'Menunggu pembayaran' },
  { value: 'dibayar', label: 'Dibayar' },
  { value: 'dikonfirmasi', label: 'Dikonfirmasi' },
  { value: 'selesai', label: 'Selesai' },
  { value: 'dibatalkan', label: 'Dibatalkan' },
  { value: 'kedaluwarsa', label: 'Kedaluwarsa' },
]

const filtered = computed(() =>
  state.orders.filter((o) => {
    const matchStatus = status.value === 'semua' || o.status === status.value
    const q = search.value.toLowerCase()
    const matchSearch = !q || o.id.toLowerCase().includes(q) || o.tripTitle.toLowerCase().includes(q)
    return matchStatus && matchSearch
  }),
)

const confirmDelete = (id: string) => (pendingDelete.value = id)
const deleteOrder = () => {
  if (pendingDelete.value) removeOrder(pendingDelete.value)
  pendingDelete.value = null
}
</script>

<template>
  <div class="space-y-6">
    <ConfirmModal :open="!!pendingDelete" title="Hapus pesanan?" :message="`Pesanan ${pendingDelete ?? ''} akan dihapus permanen.`" @cancel="pendingDelete = null" @confirm="deleteOrder" />
    <div>
      <h1 class="text-[28px]/[1.43] font-bold text-hof">Pesanan</h1>
      <p class="mt-1 text-[14px] text-foggy">{{ filtered.length }} dari {{ state.orders.length }} pesanan</p>
    </div>

    <div class="flex flex-wrap gap-3">
      <div class="relative max-w-xs"><Search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input v-model="search" class="input !pl-10" placeholder="Cari ID atau produk..." /></div>
      <div class="relative"><ListFilter class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><select v-model="status" class="input w-auto !pl-10">
        <option value="semua">Semua status</option>
        <option v-for="opt in statusOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
      </select></div>
    </div>

    <section class="overflow-x-auto rounded-[12px] bg-white">
      <table class="table-base table-pinned-last min-w-[820px]">
        <thead>
          <tr><th>ID</th><th>Produk</th><th>Rute</th><th>Tanggal</th><th>Total</th><th>Status</th><th>Aksi</th></tr>
        </thead>
        <tbody>
          <tr v-for="order in filtered" :key="order.id">
            <td class="font-medium text-hof">{{ order.id }}</td>
            <td>{{ order.tripTitle }}</td>
            <td class="text-foggy">{{ order.route }}</td>
            <td class="text-foggy">{{ formatDate(order.departure) }}</td>
            <td>{{ rupiah(order.total) }}</td>
            <td><StatusBadge :status="order.status" /></td>
            <td>
              <div class="flex gap-1">
                <RouterLink :to="{ name: 'admin-order', params: { id: order.id } }" class="btn btn-secondary btn-sm">
                  <Eye class="h-3.5 w-3.5" /> Detail
                </RouterLink>
                <button class="btn btn-ghost btn-sm" type="button" @click="confirmDelete(order.id)">
                  <Trash2 class="h-3.5 w-3.5" /> Hapus
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      <p v-if="!filtered.length" class="flex items-center justify-center gap-2 px-4 py-8 text-[14px] text-foggy">
        <SearchX class="h-4 w-4" /> Tidak ada pesanan yang cocok.
      </p>
    </section>
  </div>
</template>
