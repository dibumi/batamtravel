<script setup lang="ts">
import { computed } from 'vue'
import { CheckCircle2, Circle, CircleDashed, CirclePlay, Clock } from 'lucide-vue-next'
import type { ProjectStatus, TaskStatus } from '../data/mock'

const props = defineProps<{ status: ProjectStatus | TaskStatus }>()

const labels: Record<ProjectStatus | TaskStatus, string> = {
  perencanaan: 'Perencanaan',
  berjalan: 'Berjalan',
  belum: 'Belum',
  proses: 'Proses',
  selesai: 'Selesai',
}

const icons = {
  perencanaan: CircleDashed,
  berjalan: CirclePlay,
  belum: Circle,
  proses: Clock,
  selesai: CheckCircle2,
}

const icon = computed(() => icons[props.status])
const active = computed(() => props.status === 'berjalan' || props.status === 'proses')
</script>

<template>
  <span class="badge">
    <component :is="icon" class="h-3.5 w-3.5" :class="active ? 'text-accent' : 'text-hof'" />
    {{ labels[status] }}
  </span>
</template>
