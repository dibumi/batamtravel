<script setup lang="ts">
import { computed } from 'vue'
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { formatDate, formatTime, rupiah } from '../../lib/format'
import { useStore } from '../../lib/store'
import ConfirmModal from '../../components/ConfirmModal.vue'
import { ArrowLeft, CalendarDays, Clock, MapPin, Pencil, Trash2, Users } from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const { state, removeTrip } = useStore()
const trip = computed(() => state.trips.find((t) => t.id === route.params.id))
const confirmingDelete = ref(false)

const destroy = () => {
  if (!trip.value) return
  confirmingDelete.value = true
}

const confirmDestroy = () => {
  confirmingDelete.value = false
  if (!trip.value) return
  removeTrip(trip.value.id)
  router.push({ name: 'admin-trips' })
}
</script>

<template>
  <div v-if="trip" class="space-y-6">
    <ConfirmModal :open="confirmingDelete" title="Hapus produk?" :message="`Produk ${trip.title} akan dihapus permanen.`" @cancel="confirmingDelete = false" @confirm="confirmDestroy" />
    <RouterLink :to="{ name: 'admin-trips' }" class="inline-flex items-center gap-1.5 text-[14px] font-medium text-hof underline underline-offset-2">
      <ArrowLeft class="h-4 w-4" /> Tiket &amp; jadwal
    </RouterLink>

    <div class="flex flex-wrap items-start justify-between gap-3">
      <div>
        <p class="text-[12px] font-medium text-foggy">{{ trip.id }} · {{ trip.type === 'tiket' ? 'Tiket' : 'Paket wisata' }}</p>
        <h1 class="mt-1 text-[28px]/[1.43] font-bold text-hof">{{ trip.title }}</h1>
        <p class="mt-1 text-[14px] text-foggy">{{ trip.operator }} · {{ trip.duration }}</p>
      </div>
      <div class="flex gap-2">
        <RouterLink :to="{ name: 'admin-trip-edit', params: { id: trip.id } }" class="btn btn-secondary">
          <Pencil class="h-4 w-4" /> Edit
        </RouterLink>
        <button class="btn btn-ghost" type="button" @click="destroy">
          <Trash2 class="h-4 w-4" /> Hapus
        </button>
      </div>
    </div>

    <div class="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div class="space-y-6">
        <div class="overflow-hidden rounded-[12px] bg-white">
          <img :src="trip.images[0]" :alt="trip.title" class="aspect-[16/10] w-full object-cover" />
        </div>

        <section v-if="trip.images.length > 1" class="rounded-[12px] bg-white p-4">
          <h2 class="text-[20px]/[1.2] font-semibold tracking-[-0.009em] text-hof">Galeri ({{ trip.images.length }})</h2>
          <div class="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
            <img
              v-for="(src, i) in trip.images"
              :key="i"
              :src="src"
              :alt="`${trip.title} ${i + 1}`"
              class="aspect-square w-full rounded-[8px] bg-deco object-cover"
            />
          </div>
        </section>

        <section class="rounded-[12px] bg-white p-4">
          <h2 class="text-[20px]/[1.2] font-semibold tracking-[-0.009em] text-hof">Deskripsi</h2>
          <p class="mt-2 text-[14px]/[1.65] text-hof">{{ trip.description }}</p>
        </section>

        <section class="rounded-[12px] bg-white p-4">
          <h2 class="text-[20px]/[1.2] font-semibold tracking-[-0.009em] text-hof">Yang termasuk dalam produk</h2>
          <ul class="mt-3 grid gap-2 sm:grid-cols-2">
            <li v-for="item in trip.includes" :key="item" class="flex items-center gap-2 text-[14px] text-hof">
              <span class="h-1.5 w-1.5 rounded-full bg-rausch" />{{ item }}
            </li>
          </ul>
        </section>
      </div>

      <aside class="h-fit space-y-4 rounded-[12px] bg-white p-4">
        <div>
          <p class="text-[12px] font-medium text-foggy">Harga per orang</p>
          <p class="mt-1 text-[22px]/[1.18] font-medium tracking-[-0.02em] text-hof">{{ rupiah(trip.price) }}</p>
        </div>
        <dl class="space-y-3 border-t border-bebe pt-4 text-[14px]">
          <div class="flex items-center justify-between gap-3">
            <dt class="flex items-center gap-1.5 text-foggy"><MapPin class="h-3.5 w-3.5" />Rute</dt>
            <dd class="text-right font-medium text-hof">{{ trip.from }} → {{ trip.to }}</dd>
          </div>
          <div class="flex items-center justify-between gap-3">
            <dt class="flex items-center gap-1.5 text-foggy"><CalendarDays class="h-3.5 w-3.5" />Berangkat</dt>
            <dd class="text-right font-medium text-hof">{{ formatDate(trip.departure) }}</dd>
          </div>
          <div class="flex items-center justify-between gap-3">
            <dt class="flex items-center gap-1.5 text-foggy"><Clock class="h-3.5 w-3.5" />Jam</dt>
            <dd class="text-right font-medium text-hof">{{ formatTime(trip.departure) }}</dd>
          </div>
          <div class="flex items-center justify-between gap-3">
            <dt class="flex items-center gap-1.5 text-foggy"><Users class="h-3.5 w-3.5" />Rating</dt>
            <dd class="text-right font-medium text-hof">{{ trip.rating }} ({{ trip.reviews }} ulasan)</dd>
          </div>
        </dl>
      </aside>
    </div>
  </div>

  <div v-else class="rounded-[12px] bg-white p-6 text-center text-[14px] text-foggy">Produk tidak ditemukan.</div>
</template>
