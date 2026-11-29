<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import type { Trip } from '../data/mock'
import TripCard from './TripCard.vue'

defineProps<{ title: string; items: Trip[] }>()

const track = ref<HTMLElement | null>(null)
const atStart = ref(true)
const atEnd = ref(false)

const update = () => {
  const el = track.value
  if (!el) return
  atStart.value = el.scrollLeft <= 4
  atEnd.value = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4
}

const scrollByCard = (direction: -1 | 1) => {
  const el = track.value
  if (!el) return
  el.scrollBy({ left: direction * el.clientWidth * 0.9, behavior: 'smooth' })
}

onMounted(update)

defineExpose({ update })
</script>

<template>
  <section>
    <div class="flex items-center justify-between">
      <h2 class="section-title flex items-center gap-1.5">
        {{ title }}
        <ChevronRight class="h-5 w-5 text-hof" />
      </h2>
      <div class="hidden gap-2 sm:flex">
        <button
          class="grid h-8 w-8 place-items-center rounded-full bg-white text-hof shadow-subtle transition-opacity disabled:opacity-30"
          type="button"
          aria-label="Sebelumnya"
          :disabled="atStart"
          @click="scrollByCard(-1)"
        >
          <ChevronLeft class="h-4 w-4" />
        </button>
        <button
          class="grid h-8 w-8 place-items-center rounded-full bg-white text-hof shadow-subtle transition-opacity disabled:opacity-30"
          type="button"
          aria-label="Berikutnya"
          :disabled="atEnd"
          @click="scrollByCard(1)"
        >
          <ChevronRight class="h-4 w-4" />
        </button>
      </div>
    </div>

    <div
      ref="track"
      class="mt-4 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      @scroll.passive="update"
    >
      <div v-for="trip in items" :key="trip.id" class="w-[260px] shrink-0 snap-start sm:w-[280px]">
        <TripCard :trip="trip" />
      </div>
    </div>
  </section>
</template>
