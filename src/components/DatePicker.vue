<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { CalendarDays, ChevronLeft, ChevronRight, X } from 'lucide-vue-next'

// Value is a local "YYYY-MM-DD" string so the calendar never shifts by timezone.
const props = defineProps<{ modelValue: string; placeholder?: string }>()
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const ACCENT = 'bg-hof text-white'
const months = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
]
const weekdays = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']

const open = ref(false)
const root = ref<HTMLElement | null>(null)
const today = new Date()
const todayKey = toKey(today)
const view = ref({ year: today.getFullYear(), month: today.getMonth() })

function toKey(d: Date) {
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

const label = computed(() => {
  if (!props.modelValue) return props.placeholder ?? 'Pilih tanggal'
  const [y, m, d] = props.modelValue.split('-').map(Number)
  return `${d} ${months[m - 1]} ${y}`
})

// Monday-first grid; null cells pad the start and end of the month.
const cells = computed(() => {
  const first = new Date(view.value.year, view.value.month, 1)
  const lead = (first.getDay() + 6) % 7
  const days = new Date(view.value.year, view.value.month + 1, 0).getDate()
  const out: (string | null)[] = Array(lead).fill(null)
  for (let d = 1; d <= days; d++) out.push(toKey(new Date(view.value.year, view.value.month, d)))
  while (out.length % 7) out.push(null)
  return out
})

const isPast = (key: string) => key < todayKey
const shift = (step: number) => {
  const d = new Date(view.value.year, view.value.month + step, 1)
  view.value = { year: d.getFullYear(), month: d.getMonth() }
}
const pick = (key: string) => {
  emit('update:modelValue', key)
  open.value = false
}
const clear = () => {
  emit('update:modelValue', '')
  open.value = false
}
const toggle = () => {
  open.value = !open.value
  if (open.value && props.modelValue) {
    const [y, m] = props.modelValue.split('-').map(Number)
    view.value = { year: y, month: m - 1 }
  }
}

const onDocClick = (e: MouseEvent) => {
  if (open.value && root.value && !root.value.contains(e.target as Node)) open.value = false
}
onMounted(() => document.addEventListener('mousedown', onDocClick))
onBeforeUnmount(() => document.removeEventListener('mousedown', onDocClick))
</script>

<template>
  <div ref="root" class="relative">
    <button
      type="button"
      class="flex w-full items-center gap-2 text-left text-[14px]"
      @click="toggle"
    >
      <CalendarDays class="h-3.5 w-3.5 shrink-0 text-foggy" />
      <span :class="modelValue ? 'text-hof' : 'text-grey-500'">{{ label }}</span>
    </button>

    <div
      v-if="open"
      class="absolute left-0 top-[calc(100%+10px)] z-30 w-[300px] rounded-[12px] bg-white p-3 shadow-subtle ring-1 ring-bebe"
    >
      <div class="flex items-center justify-between px-1">
        <button type="button" class="grid h-8 w-8 place-items-center rounded-full hover:bg-faint" aria-label="Bulan sebelumnya" @click="shift(-1)">
          <ChevronLeft class="h-4 w-4" />
        </button>
        <p class="text-[14px] font-semibold text-hof">{{ months[view.month] }} {{ view.year }}</p>
        <button type="button" class="grid h-8 w-8 place-items-center rounded-full hover:bg-faint" aria-label="Bulan berikutnya" @click="shift(1)">
          <ChevronRight class="h-4 w-4" />
        </button>
      </div>

      <div class="mt-2 grid grid-cols-7 text-center text-[11px] font-medium text-foggy">
        <span v-for="w in weekdays" :key="w" class="py-1">{{ w }}</span>
      </div>

      <div class="grid grid-cols-7 gap-0.5">
        <template v-for="(key, i) in cells" :key="i">
          <span v-if="!key" />
          <button
            v-else
            type="button"
            class="grid h-9 place-items-center rounded-full text-[13px] transition-colors"
            :class="[
              key === modelValue ? ACCENT : 'text-hof hover:bg-faint',
              isPast(key) ? 'cursor-not-allowed text-bebe hover:bg-transparent' : '',
              key === todayKey && key !== modelValue ? 'font-semibold underline underline-offset-2' : '',
            ]"
            :disabled="isPast(key)"
            @click="pick(key)"
          >
            {{ Number(key.slice(-2)) }}
          </button>
        </template>
      </div>

      <div class="mt-2 flex items-center justify-between border-t border-bebe pt-2">
        <button type="button" class="rounded-full px-2 py-1 text-[12px] font-medium text-hof hover:bg-faint" @click="pick(todayKey)">
          Hari ini
        </button>
        <button
          v-if="modelValue"
          type="button"
          class="flex items-center gap-1 rounded-full px-2 py-1 text-[12px] font-medium text-foggy hover:bg-faint"
          @click="clear"
        >
          <X class="h-3 w-3" /> Hapus
        </button>
      </div>
    </div>
  </div>
</template>
