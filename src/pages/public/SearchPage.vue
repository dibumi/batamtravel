<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { SearchX, SlidersHorizontal } from 'lucide-vue-next'
import TripCard from '../../components/TripCard.vue'
import { useStore } from '../../lib/store'
import { CalendarDays, ListFilter, MapPin, SortAsc } from 'lucide-vue-next'

const route = useRoute()
const { state } = useStore()
const type = ref<'semua' | 'tiket' | 'paket'>(
  route.query.type === 'paket' ? 'paket' : route.query.type === 'tiket' ? 'tiket' : 'semua',
)
const destination = ref(String(route.query.q ?? route.query.to ?? ''))
const date = ref(String(route.query.date ?? ''))
const guests = ref(Number(route.query.guests ?? 0) || 2)
const maxPrice = ref(4000000)
const sort = ref<'populer' | 'murah' | 'mahal' | 'rating'>('populer')

const filtered = computed(() => {
  const q = destination.value.trim().toLowerCase()
  return state.trips
    .filter((t) => type.value === 'semua' || t.type === type.value)
    .filter((t) => !q || `${t.to} ${t.from} ${t.title}`.toLowerCase().includes(q))
    .filter((t) => t.price <= maxPrice.value)
    .sort((a, b) => {
      if (sort.value === 'murah') return a.price - b.price
      if (sort.value === 'mahal') return b.price - a.price
      if (sort.value === 'rating') return b.rating - a.rating
      return b.reviews - a.rating
    })
})
</script>

<template>
  <div class="bg-white pb-12">
    <div class="container-page pt-6 text-[14px] text-foggy">
      <RouterLink :to="{ name: 'home' }" class="hover:text-hof">Beranda</RouterLink> / Pencarian
    </div>

    <div class="container-page mt-3">
      <h1 class="section-title">Hasil pencarian</h1>
      <p class="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] text-foggy">
        <span>{{ filtered.length }} perjalanan ditemukan</span>
        <span v-if="route.query.q" class="chip">Keyword: {{ route.query.q }}</span>
        <span v-if="date" class="chip">{{ date }}</span>
        <span class="chip">{{ guests }} tamu</span>
      </p>

      <div class="mt-5 grid gap-3 rounded-[12px] bg-faint p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label class="label" for="f-type">Jenis</label>
          <div class="relative"><ListFilter class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><select id="f-type" v-model="type" class="input !pl-10">
            <option value="semua">Semua</option>
            <option value="tiket">Tiket</option>
            <option value="paket">Paket wisata</option>
          </select></div>
        </div>
        <div>
          <label class="label" for="f-dest">Keyword</label>
          <div class="relative"><MapPin class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input id="f-dest" v-model="destination" class="input !pl-10" placeholder="Rute, operator, atau kota" /></div>
        </div>
        <div>
          <label class="label" for="f-date">Tanggal</label>
          <div class="relative"><CalendarDays class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input id="f-date" v-model="date" type="date" class="input !pl-10" /></div>
        </div>
        <div>
          <label class="label" for="f-price">Harga maksimal: {{ (maxPrice / 1000000).toFixed(1) }} jt</label>
          <input id="f-price" v-model.number="maxPrice" type="range" min="200000" max="4000000" step="100000" class="w-full accent-hof" />
        </div>
        <div>
          <label class="label" for="f-sort">Urutkan</label>
          <div class="relative"><SortAsc class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><select id="f-sort" v-model="sort" class="input !pl-10">
            <option value="populer">Paling populer</option>
            <option value="murah">Harga terendah</option>
            <option value="mahal">Harga tertinggi</option>
            <option value="rating">Rating tertinggi</option>
          </select></div>
        </div>
      </div>

      <div class="mt-6 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <TripCard v-for="trip in filtered" :key="trip.id" :trip="trip" />
      </div>

      <div v-if="!filtered.length" class="mt-10 flex items-center gap-2 text-[14px] text-foggy">
        <SearchX class="h-4 w-4" />
        Tidak ada perjalanan yang cocok. Coba longgarkan filter.
      </div>

      <p v-else class="mt-8 flex items-center justify-center gap-2 text-[12px] text-foggy">
        <SlidersHorizontal class="h-3.5 w-3.5" /> Menampilkan semua {{ filtered.length }} hasil tanpa paginasi.
      </p>
    </div>
  </div>
</template>
