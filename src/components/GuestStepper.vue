<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Minus, Plus, Users } from 'lucide-vue-next'

const props = defineProps<{ modelValue: number; min?: number; max?: number; suffix?: string; title?: string }>()
const emit = defineEmits<{ 'update:modelValue': [value: number] }>()

const min = computed(() => props.min ?? 1)
const max = computed(() => props.max ?? 10000)
const open = ref(false)
const root = ref<HTMLElement | null>(null)

const set = (value: number) => {
  emit('update:modelValue', Math.min(max.value, Math.max(min.value, value)))
}

// Typing is the only sane way to reach 10.000; clamp on blur, not per keystroke.
const typed = ref(String(props.modelValue))
watch(() => props.modelValue, (v) => (typed.value = String(v)))

const commitTyped = () => {
  const n = Number(typed.value.replace(/\D/g, ''))
  if (!n) {
    set(min.value)
    typed.value = String(min.value)
    return
  }
  set(n)
  typed.value = String(Math.min(max.value, Math.max(min.value, n)))
}

// Clicking outside closes the popover without stealing the value.
const onDocClick = (e: MouseEvent) => {
  if (open.value && root.value && !root.value.contains(e.target as Node)) open.value = false
}
onMounted(() => document.addEventListener('mousedown', onDocClick))
onBeforeUnmount(() => document.removeEventListener('mousedown', onDocClick))
</script>

<template>
  <div ref="root" class="relative">
    <button type="button" class="flex w-full items-center gap-2 text-left text-[14px]" @click="open = !open">
      <Users class="h-3.5 w-3.5 shrink-0 text-foggy" />
      <span class="text-hof">{{ modelValue }} {{ suffix ?? 'tamu' }}</span>
    </button>

    <div
      v-if="open"
      class="absolute left-0 top-[calc(100%+10px)] z-30 w-[260px] rounded-[12px] bg-white p-4 shadow-subtle ring-1 ring-bebe"
    >
      <p class="text-[14px] font-medium text-hof">{{ title ?? 'Jumlah tamu' }}</p>
      <p class="mt-0.5 text-[12px] text-foggy">Maksimal {{ max }} orang per pesanan.</p>

      <div class="mt-3 flex items-center justify-between">
        <button
          type="button"
          class="grid h-9 w-9 place-items-center rounded-full border border-bebe text-hof transition-colors disabled:opacity-30"
          aria-label="Kurangi tamu"
          :disabled="modelValue <= min"
          @click="set(modelValue - 1)"
        >
          <Minus class="h-4 w-4" />
        </button>
        <input
          v-model="typed"
          class="w-20 border-0 bg-transparent text-center text-[18px] font-semibold tabular-nums text-hof focus:outline-none"
          inputmode="numeric"
          :aria-label="title ?? 'Jumlah tamu'"
          @blur="commitTyped"
          @keydown.enter.prevent="commitTyped"
        />
        <button
          type="button"
          class="grid h-9 w-9 place-items-center rounded-full border border-bebe text-hof transition-colors disabled:opacity-30"
          aria-label="Tambah tamu"
          :disabled="modelValue >= max"
          @click="set(modelValue + 1)"
        >
          <Plus class="h-4 w-4" />
        </button>
      </div>
    </div>
  </div>
</template>
