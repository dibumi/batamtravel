<script setup lang="ts">
import { computed, ref } from 'vue'
import ConfirmModal from '../../components/ConfirmModal.vue'
import { useStore } from '../../lib/store'
import { formatDate } from '../../lib/format'
import { Pencil, Plus, Search, SearchX, Trash2 } from 'lucide-vue-next'

const { state, removeCustomer } = useStore()
const search = ref('')
const pendingDelete = ref<{ name: string; id: string } | null>(null)

const filtered = computed(() =>
  state.customers.filter((c) => {
    const q = search.value.toLowerCase()
    return !q || c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)
  }),
)

const confirmDelete = (name: string, id: string) => (pendingDelete.value = { name, id })
const deleteCustomer = () => {
  if (pendingDelete.value) removeCustomer(pendingDelete.value.id)
  pendingDelete.value = null
}
</script>

<template>
  <div class="space-y-6">
    <ConfirmModal :open="!!pendingDelete" title="Hapus pelanggan?" :message="`Data pelanggan ${pendingDelete?.name ?? ''} akan dihapus permanen.`" @cancel="pendingDelete = null" @confirm="deleteCustomer" />
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-[28px]/[1.43] font-bold text-hof">Pelanggan</h1>
        <p class="mt-1 text-[14px] text-foggy">{{ state.customers.length }} pelanggan terdaftar</p>
      </div>
      <RouterLink :to="{ name: 'admin-customer-new' }" class="btn btn-primary">
        <Plus class="h-4 w-4" /> Tambah pelanggan
      </RouterLink>
    </div>

    <div class="relative max-w-xs"><Search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input v-model="search" class="input !pl-10" placeholder="Cari nama atau email..." /></div>

    <section class="overflow-x-auto rounded-[12px] bg-white">
      <table class="table-base table-pinned-last min-w-[760px]">
        <thead>
          <tr><th>ID</th><th>Nama</th><th>Email</th><th>Pesanan</th><th>Terdaftar</th><th>Aksi</th></tr>
        </thead>
        <tbody>
          <tr v-for="c in filtered" :key="c.id">
            <td class="font-medium text-hof">{{ c.id }}</td>
            <td>{{ c.name }}</td>
            <td class="text-foggy">{{ c.email }}</td>
            <td>{{ state.orders.filter((o) => o.customerId === c.id).length }}</td>
            <td class="text-foggy">{{ formatDate(c.joined) }}</td>
            <td>
              <div class="flex gap-1">
                <RouterLink :to="{ name: 'admin-customer', params: { id: c.id } }" class="btn btn-secondary btn-sm">
                  <Pencil class="h-3.5 w-3.5" /> Detail
                </RouterLink>
                <button class="btn btn-ghost btn-sm" type="button" @click="confirmDelete(c.name, c.id)">
                  <Trash2 class="h-3.5 w-3.5" /> Hapus
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      <p v-if="!filtered.length" class="flex items-center justify-center gap-2 px-4 py-8 text-[14px] text-foggy">
        <SearchX class="h-4 w-4" /> Tidak ada pelanggan yang cocok.
      </p>
    </section>
  </div>
</template>
