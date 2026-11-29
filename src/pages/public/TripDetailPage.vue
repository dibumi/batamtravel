<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { formatDate, formatTime, rupiah } from '../../lib/format'
import { useStore } from '../../lib/store'
import { ArrowLeft, CalendarDays, CheckCircle2, Clock, MapPin, Star, Users } from 'lucide-vue-next'
import GuestStepper from '../../components/GuestStepper.vue'

const route = useRoute()
const router = useRouter()
const { state, startBooking } = useStore()
const passengerCount = ref(0)

const trip = computed(() => state.trips.find((t) => t.id === route.params.id))
const activeImage = ref(0)
watch(() => route.params.id, () => (activeImage.value = 0))

const book = () => {
  if (!trip.value) return
  if (passengerCount.value < 1) return
  startBooking(trip.value, passengerCount.value)
  router.push({ name: 'checkout' })
}
</script>

<template>
  <div v-if="trip" class="bg-white pb-12">
    <div class="container-page pt-6">
      <RouterLink :to="{ name: 'search' }" class="inline-flex items-center gap-1.5 text-[14px] font-medium text-hof underline underline-offset-2">
        <ArrowLeft class="h-4 w-4" /> Kembali ke hasil
      </RouterLink>

      <div class="mt-4 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div>
          <div class="relative aspect-square overflow-hidden rounded-[12px] bg-deco sm:aspect-[16/10]">
            <img :src="trip.images[activeImage]" :alt="trip.title" class="h-full w-full object-cover" />
            <span class="absolute left-3 top-3 rounded-full bg-white px-3 py-1.5 text-[12px] font-semibold text-hof shadow-subtle">
              Tamu favorit
            </span>
          </div>

          <div v-if="trip.images.length > 1" class="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-8">
            <button
              v-for="(src, i) in trip.images"
              :key="i"
              type="button"
              class="aspect-square overflow-hidden rounded-[8px] bg-deco transition-opacity"
              :class="i === activeImage ? 'ring-2 ring-hof' : 'opacity-80 hover:opacity-100'"
              :aria-label="`Foto ${i + 1}`"
              @click="activeImage = i"
            >
              <img :src="src" :alt="`${trip.title} ${i + 1}`" class="h-full w-full object-cover" />
            </button>
          </div>

          <div class="mt-6">
            <h1 class="text-[28px]/[1.43] font-bold text-hof">{{ trip.title }}</h1>
            <p class="mt-1 text-[14px] text-foggy">
              {{ trip.operator }} · {{ trip.duration }} · <Star class="inline h-3.5 w-3.5 fill-current text-rausch" /> {{ trip.rating }} ({{ trip.reviews }} ulasan)
            </p>
            <div class="mt-5 space-y-3 text-[14px]/[1.65] text-hof">
              <p>{{ trip.description }}</p>
              <p class="text-foggy">Harga dan jadwal pada halaman ini merupakan informasi katalog. Ketersediaan akhir mengikuti konfirmasi operator.</p>
            </div>
          </div>

          <div class="mt-8 border-t border-bebe pt-6">
            <h2 class="text-[20px]/[1.2] font-semibold tracking-[-0.009em] text-hof">Yang termasuk dalam produk</h2>
            <ul class="mt-3 grid gap-2 sm:grid-cols-2">
              <li v-for="item in trip.includes" :key="item" class="flex items-center gap-2 text-[14px] text-hof">
                <CheckCircle2 class="h-4 w-4 text-rausch" />{{ item }}
              </li>
            </ul>
          </div>

          <div class="mt-8 border-t border-bebe pt-6">
            <h2 class="text-[20px]/[1.2] font-semibold tracking-[-0.009em] text-hof">Detail perjalanan</h2>
            <dl class="mt-4 divide-y divide-bebe text-[14px]">
              <div class="flex justify-between gap-4 py-3">
                <dt class="flex items-center gap-1.5 text-foggy"><MapPin class="h-3.5 w-3.5" />Rute</dt>
                <dd class="font-medium text-hof">{{ trip.from }} → {{ trip.to }}</dd>
              </div>
              <div class="flex justify-between gap-4 py-3">
                <dt class="flex items-center gap-1.5 text-foggy"><CalendarDays class="h-3.5 w-3.5" />Tanggal</dt>
                <dd class="font-medium text-hof">{{ formatDate(trip.departure) }}</dd>
              </div>
              <div class="flex justify-between gap-4 py-3">
                <dt class="flex items-center gap-1.5 text-foggy"><Clock class="h-3.5 w-3.5" />Berangkat</dt>
                <dd class="font-medium text-hof">{{ formatTime(trip.departure) }}</dd>
              </div>
              <div class="flex justify-between gap-4 py-3">
                <dt class="flex items-center gap-1.5 text-foggy"><Clock class="h-3.5 w-3.5" />Durasi</dt>
                <dd class="font-medium text-hof">{{ trip.duration }}</dd>
              </div>
            </dl>
          </div>
        </div>

        <aside class="h-fit rounded-[12px] bg-white p-5 shadow-subtle lg:sticky lg:top-[104px]">
          <p class="text-[22px]/[1.18] font-medium tracking-[-0.02em] text-hof">
            {{ rupiah(trip.price) }} <span class="text-[14px] font-normal text-foggy">/ orang</span>
          </p>
          <div class="relative z-10 mt-4 rounded-[8px] border border-bebe">
            <div class="grid grid-cols-2 divide-x divide-bebe">
              <div class="p-3">
                <p class="flex items-center gap-1 text-[11px] font-semibold uppercase text-hof"><CalendarDays class="h-3 w-3" />Berangkat</p>
                <p class="mt-2 text-[14px] text-foggy">{{ formatDate(trip.departure) }}</p>
              </div>
              <div class="p-3">
                <p class="flex items-center gap-1 text-[11px] font-semibold uppercase text-hof"><Users class="h-3 w-3" />Penumpang</p>
                <div class="mt-2"><GuestStepper v-model="passengerCount" :min="0" suffix="orang" title="Jumlah penumpang" /></div>
              </div>
            </div>
          </div>
          <button class="btn btn-primary btn-lg btn-block mt-4" type="button" :disabled="passengerCount < 1" @click="book">
            Lanjutkan pemesanan
          </button>
          <p class="mt-3 text-center text-[12px] text-foggy">Anda belum dikenakan biaya</p>
        </aside>
      </div>
    </div>
  </div>

  <div v-else class="container-page py-16 text-center">
    <p class="text-[16px] font-semibold text-hof">Perjalanan tidak ditemukan.</p>
    <RouterLink :to="{ name: 'search' }" class="btn btn-primary mt-4">Kembali ke pencarian</RouterLink>
  </div>
</template>
