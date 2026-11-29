<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import TripRow from '../../components/TripRow.vue'
import DatePicker from '../../components/DatePicker.vue'
import GuestStepper from '../../components/GuestStepper.vue'
import { useStore } from '../../lib/store'
import { CalendarDays, Compass, MapPin, Search } from 'lucide-vue-next'

const router = useRouter()
const { state } = useStore()
const type = ref<'tiket' | 'paket'>('tiket')
const keyword = ref('')
const date = ref('')
const guests = ref(2)

const tikets = computed(() => state.trips.filter((t) => t.type === 'tiket'))
const pakets = computed(() => state.trips.filter((t) => t.type === 'paket'))
const featured = computed(() => state.trips.filter((t) => t.rating >= 4.7).slice(0, 10))

const search = () => {
  router.push({
    name: 'search',
    query: {
      type: type.value,
      q: keyword.value.trim(),
      date: date.value,
      guests: String(guests.value),
    },
  })
}
</script>

<template>
  <div class="bg-white pb-12">
    <section class="container-page pt-10">
      <div class="mx-auto max-w-[880px] text-center">
        <h1 class="text-[28px]/[1.43] font-bold text-hof sm:text-[32px]/[1.3]">
          Temukan perjalanan berikutnya
        </h1>
        <p class="mt-2 text-[14px] text-foggy">
          Tiket feri dan paket wisata dari Batam, dipesan dalam beberapa menit.
        </p>
      </div>

      <form
        class="mx-auto mt-7 max-w-[880px] rounded-[12px] bg-white p-2 shadow-subtle sm:rounded-full"
        @submit.prevent="search"
      >
        <div class="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div class="min-w-0 flex-1 border-b border-bebe px-5 py-2 sm:border-b-0 sm:border-r">
            <label class="label mb-0" for="keyword">Keyword</label>
            <div class="flex items-center gap-2">
              <MapPin class="h-4 w-4 shrink-0 text-foggy" />
              <input id="keyword" v-model="keyword" class="w-full border-0 bg-transparent p-0 text-[14px] text-hof placeholder:text-grey-500 focus:outline-none" placeholder="Cari rute, operator, atau kota" />
            </div>
          </div>
          <div class="min-w-0 flex-1 border-b border-bebe px-5 py-2 sm:border-b-0 sm:border-r">
            <label class="label mb-0" for="date">Tanggal</label>
            <div class="flex items-center gap-2"><CalendarDays class="h-4 w-4 shrink-0 text-foggy" /><DatePicker id="date" v-model="date" placeholder="Pilih tanggal" /></div>
          </div>
          <div class="min-w-0 flex-1 border-b border-bebe px-5 py-2 sm:border-b-0 sm:border-r">
            <label class="label mb-0">Tamu</label>
            <GuestStepper v-model="guests" />
          </div>
          <div class="flex items-center pl-5 sm:pl-0">
            <button
              type="submit"
              class="grid h-12 w-full place-items-center rounded-full bg-rausch text-white transition-colors hover:bg-rausch-600 sm:w-12"
              aria-label="Cari perjalanan"
            >
              <Search class="h-5 w-5" />
            </button>
          </div>
        </div>
      </form>

      <div class="mx-auto mt-4 flex max-w-[880px] justify-center gap-2">
        <button
          v-for="option in (['tiket', 'paket'] as const)"
          :key="option"
          type="button"
          class="rounded-full px-4 py-2 text-[14px] font-medium transition-colors"
          :class="type === option ? 'bg-hof text-white' : 'bg-faint text-foggy hover:text-hof'"
          @click="type = option"
        >
          {{ option === 'tiket' ? 'Tiket' : 'Paket wisata' }}
        </button>
      </div>
    </section>

    <div class="mt-12 space-y-12">
      <section class="container-page">
        <TripRow title="Tiket populer" :items="tikets" />
      </section>
      <section class="container-page">
        <TripRow title="Paket wisata pilihan" :items="pakets" />
      </section>
      <section class="container-page">
        <TripRow title="Rating tertinggi" :items="featured" />
      </section>

      <section class="container-page">
        <RouterLink :to="{ name: 'search' }" class="btn btn-secondary">
          <Compass class="h-4 w-4" />
          Lihat semua {{ state.trips.length }} perjalanan
        </RouterLink>
      </section>
    </div>
  </div>
</template>
