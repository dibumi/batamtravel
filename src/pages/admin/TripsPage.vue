<script setup lang="ts">
import { ref } from 'vue'
import ConfirmModal from '../../components/ConfirmModal.vue'
import type { Trip } from '../../data/mock'
import { formatDate, rupiah } from '../../lib/format'
import { useStore } from '../../lib/store'
import { Eye, ListFilter, Pencil, Plus, SearchX, Trash2 } from 'lucide-vue-next'

const { state, removeTrip } = useStore()
const type = ref<'semua' | Trip['type']>('semua')
const pendingDelete = ref<Trip | null>(null)

const filtered = () => state.trips.filter((t) => type.value === 'semua' || t.type === type.value)

const confirmDelete = (trip: Trip) => (pendingDelete.value = trip)
const deleteTrip = () => {
  if (pendingDelete.value) removeTrip(pendingDelete.value.id)
  pendingDelete.value = null
}
</script>

<template>
  <div class="space-y-6">
    <ConfirmModal :open="!!pendingDelete" title="Hapus produk?" :message="`Produk ${pendingDelete?.title ?? ''} akan dihapus dan tidak dapat dipulihkan.`" @cancel="pendingDelete = null" @confirm="deleteTrip" />
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-[28px]/[1.43] font-bold text-hof">Tiket &amp; jadwal</h1>
        <p class="mt-1 text-[14px] text-foggy">{{ state.trips.length }} produk perjalanan</p>
      </div>
      <RouterLink :to="{ name: 'admin-trip-new' }" class="btn btn-primary">
        <Plus class="h-4 w-4" /> Tambah produk
      </RouterLink>
    </div>

    <div class="max-w-[280px]">
      <label class="label" for="ftype">Jenis produk</label>
      <div class="relative"><ListFilter class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><select id="ftype" v-model="type" class="input !pl-10">
        <option value="semua">Semua jenis</option>
        <option value="tiket">Tiket</option>
        <option value="paket">Paket wisata</option>
      </select></div>
    </div>

    <section class="overflow-x-auto rounded-[12px] bg-white">
      <table class="table-base table-pinned-last min-w-[880px]">
        <thead>
          <tr><th>ID</th><th>Produk</th><th>Jenis</th><th>Rute</th><th>Berangkat</th><th>Harga</th><th>Aksi</th></tr>
        </thead>
        <tbody>
          <tr v-for="trip in filtered()" :key="trip.id">
            <td class="font-medium text-hof">{{ trip.id }}</td>
            <td>
              <div class="flex items-center gap-3">
                <img :src="trip.images[0]" :alt="trip.title" loading="eager" class="h-10 w-10 shrink-0 rounded-[8px] bg-deco object-cover" />
                <span>{{ trip.title }}</span>
              </div>
            </td>
            <td><span class="chip">{{ trip.type === 'tiket' ? 'Tiket' : 'Paket' }}</span></td>
            <td class="text-foggy">{{ trip.from }} → {{ trip.to }}</td>
            <td class="text-foggy">{{ trip.departure ? formatDate(trip.departure) : '—' }}</td>
            <td>{{ rupiah(trip.price) }}</td>
            <td>
              <div class="flex gap-1">
                <RouterLink :to="{ name: 'admin-trip', params: { id: trip.id } }" class="btn btn-secondary btn-sm">
                  <Eye class="h-3.5 w-3.5" /> Detail
                </RouterLink>
                <RouterLink :to="{ name: 'admin-trip-edit', params: { id: trip.id } }" class="btn btn-secondary btn-sm">
                  <Pencil class="h-3.5 w-3.5" /> Edit
                </RouterLink>
                <button class="btn btn-ghost btn-sm" type="button" @click="confirmDelete(trip)">
                  <Trash2 class="h-3.5 w-3.5" /> Hapus
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      <p v-if="!filtered().length" class="flex items-center justify-center gap-2 px-4 py-8 text-[14px] text-foggy">
        <SearchX class="h-4 w-4" /> Belum ada produk.
      </p>
    </section>
  </div>
</template>
