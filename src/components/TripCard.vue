<script setup lang="ts">
import { Heart, MapPin, Star } from 'lucide-vue-next'
import { rupiah } from '../lib/format'
import { useStore } from '../lib/store'
import type { Trip } from '../data/mock'

defineProps<{ trip: Trip }>()
const { isFavorite, toggleFavorite } = useStore()
</script>

<template>
  <div class="group">
    <div class="relative">
      <RouterLink :to="{ name: 'trip', params: { id: trip.id } }">
        <div class="aspect-square overflow-hidden rounded-[12px] bg-deco">
          <img
            :src="trip.images[0]"
            :alt="trip.title"
            loading="lazy"
            class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </div>
        <span class="absolute left-3 top-3 rounded-full bg-white px-3 py-1.5 text-[12px] font-semibold text-hof shadow-subtle">
          Tamu favorit
        </span>
      </RouterLink>

      <button
        class="absolute right-2 top-2 grid h-12 w-12 place-items-center rounded-full"
        type="button"
        :aria-label="isFavorite(trip.id) ? 'Hapus dari wishlist' : 'Simpan ke wishlist'"
        :aria-pressed="isFavorite(trip.id)"
        @click="toggleFavorite(trip.id)"
      >
        <Heart
          class="h-5 w-5 drop-shadow transition-colors"
          :class="isFavorite(trip.id) ? 'fill-rausch text-rausch' : 'text-white'"
        />
      </button>
    </div>

    <RouterLink :to="{ name: 'trip', params: { id: trip.id } }" class="block pt-3">
      <h3 class="truncate text-[14px] font-medium text-hof">{{ trip.title }}</h3>
      <p class="mt-0.5 flex items-center gap-1 truncate text-[14px] text-foggy">
        <MapPin class="h-3.5 w-3.5 shrink-0" />
        {{ trip.operator }} · {{ trip.duration }}
      </p>
      <p class="mt-0.5 flex items-center gap-1 text-[14px] text-hof">
        <span class="font-semibold">{{ rupiah(trip.price) }}</span>
        <span class="text-foggy">·</span>
        <Star class="h-3 w-3 fill-current text-hof" />
        <span>{{ trip.rating.toFixed(1) }}</span>
        <span class="text-foggy">({{ trip.reviews }})</span>
      </p>
    </RouterLink>
  </div>
</template>
