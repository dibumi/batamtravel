<script setup lang="ts">
import { computed, ref } from 'vue'
import ConfirmModal from '../../components/ConfirmModal.vue'
import WorkBadge from '../../components/WorkBadge.vue'
import type { Project } from '../../data/mock'
import { formatDate } from '../../lib/format'
import { useStore } from '../../lib/store'
import { Eye, ListFilter, Pencil, Plus, SearchX, Trash2 } from 'lucide-vue-next'

const { state, removeProject, referenceLabel, referenceRoute } = useStore()
const status = ref<'semua' | Project['status']>('semua')
const pendingDelete = ref<Project | null>(null)

const filtered = computed(() => state.projects.filter((p) => status.value === 'semua' || p.status === status.value))

const leadName = (id: string) => state.employees.find((e) => e.id === id)?.name ?? 'Belum ditugaskan'

const progress = (projectId: string) => {
  const list = state.tasks.filter((t) => t.projectId === projectId)
  const done = list.filter((t) => t.status === 'selesai').length
  return { done, total: list.length, percent: list.length ? Math.round((done / list.length) * 100) : 0 }
}

const deleteMessage = computed(() => {
  const p = pendingDelete.value
  if (!p) return ''
  const count = state.tasks.filter((t) => t.projectId === p.id).length
  return `Project ${p.name} beserta ${count} task di dalamnya akan dihapus permanen.`
})

const deleteProject = () => {
  if (pendingDelete.value) removeProject(pendingDelete.value.id)
  pendingDelete.value = null
}
</script>

<template>
  <div class="space-y-6">
    <ConfirmModal :open="!!pendingDelete" title="Hapus project?" :message="deleteMessage" @cancel="pendingDelete = null" @confirm="deleteProject" />

    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-[28px]/[1.43] font-bold text-hof">Project</h1>
        <p class="mt-1 text-[14px] text-foggy">{{ state.projects.length }} project · {{ state.tasks.length }} task</p>
      </div>
      <RouterLink :to="{ name: 'admin-project-new' }" class="btn btn-primary">
        <Plus class="h-4 w-4" /> Tambah project
      </RouterLink>
    </div>

    <div class="max-w-[280px]">
      <label class="label" for="fstatus">Status project</label>
      <div class="relative">
        <ListFilter class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" />
        <select id="fstatus" v-model="status" class="input !pl-10">
          <option value="semua">Semua status</option>
          <option value="perencanaan">Perencanaan</option>
          <option value="berjalan">Berjalan</option>
          <option value="selesai">Selesai</option>
        </select>
      </div>
    </div>

    <section class="overflow-x-auto rounded-[12px] bg-white">
      <table class="table-base table-pinned-last min-w-[980px]">
        <thead>
          <tr><th>ID</th><th>Project</th><th>Lead</th><th>Terkait</th><th>Tenggat</th><th>Progress</th><th>Status</th><th>Aksi</th></tr>
        </thead>
        <tbody>
          <tr v-for="p in filtered" :key="p.id">
            <td class="font-medium text-hof">{{ p.id }}</td>
            <td>
              <p class="font-medium text-hof">{{ p.name }}</p>
              <p class="max-w-[260px] truncate text-[12px] text-foggy">{{ p.description }}</p>
            </td>
            <td class="text-foggy">{{ leadName(p.leadId) }}</td>
            <td>
              <RouterLink v-if="p.reference" :to="referenceRoute(p.reference)" class="chip max-w-[220px] truncate hover:bg-bebe">
                {{ referenceLabel(p.reference) }}
              </RouterLink>
              <span v-else class="text-foggy">—</span>
            </td>
            <td class="text-foggy">{{ p.dueDate ? formatDate(p.dueDate) : '—' }}</td>
            <td>
              <div class="w-28">
                <p class="text-[12px] text-foggy">{{ progress(p.id).done }}/{{ progress(p.id).total }} selesai</p>
                <div class="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-faint">
                  <div class="h-full rounded-full bg-hof" :style="{ width: `${progress(p.id).percent}%` }" />
                </div>
              </div>
            </td>
            <td><WorkBadge :status="p.status" /></td>
            <td>
              <div class="flex gap-1">
                <RouterLink :to="{ name: 'admin-project', params: { id: p.id } }" class="btn btn-secondary btn-sm">
                  <Eye class="h-3.5 w-3.5" /> Detail
                </RouterLink>
                <RouterLink :to="{ name: 'admin-project-edit', params: { id: p.id } }" class="btn btn-secondary btn-sm">
                  <Pencil class="h-3.5 w-3.5" /> Edit
                </RouterLink>
                <button class="btn btn-ghost btn-sm" type="button" @click="pendingDelete = p">
                  <Trash2 class="h-3.5 w-3.5" /> Hapus
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      <p v-if="!filtered.length" class="flex items-center justify-center gap-2 px-4 py-8 text-[14px] text-foggy">
        <SearchX class="h-4 w-4" /> Belum ada project.
      </p>
    </section>
  </div>
</template>
