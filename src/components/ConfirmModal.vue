<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { AlertTriangle, X } from 'lucide-vue-next'

const props = withDefaults(defineProps<{
  open: boolean
  title: string
  message: string
  confirmLabel?: string
}>(), { confirmLabel: 'Hapus' })

const emit = defineEmits<{ cancel: []; confirm: [] }>()
const cancelButton = ref<HTMLButtonElement | null>(null)
const onKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && props.open) emit('cancel')
}
watch(() => props.open, (open) => {
  if (open) requestAnimationFrame(() => cancelButton.value?.focus())
})
onMounted(() => document.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown))
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="fixed inset-0 z-[100] grid place-items-center bg-black/40 p-4" @click.self="emit('cancel')">
      <section role="alertdialog" aria-modal="true" :aria-label="title" class="w-full max-w-md rounded-[16px] bg-white p-6 shadow-overlay">
        <div class="flex items-start gap-3">
          <span class="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-rausch/10 text-rausch"><AlertTriangle class="h-5 w-5" /></span>
          <div class="min-w-0 flex-1">
            <h2 class="text-[18px] font-semibold text-hof">{{ title }}</h2>
            <p class="mt-2 text-[14px]/[1.6] text-foggy">{{ message }}</p>
          </div>
          <button type="button" class="grid h-8 w-8 place-items-center rounded-full text-foggy hover:bg-faint" aria-label="Tutup" @click="emit('cancel')"><X class="h-4 w-4" /></button>
        </div>
        <div class="mt-6 flex justify-end gap-2">
          <button ref="cancelButton" type="button" class="btn btn-secondary" @click="emit('cancel')">Batal</button>
          <button type="button" class="btn btn-primary" @click="emit('confirm')">{{ confirmLabel }}</button>
        </div>
      </section>
    </div>
  </Teleport>
</template>
