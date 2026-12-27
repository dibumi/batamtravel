<script setup lang="ts">
import { computed, ref } from 'vue'
import ConfirmModal from '../../components/ConfirmModal.vue'
import WorkBadge from '../../components/WorkBadge.vue'
import type { Employee } from '../../data/mock'
import { formatDate } from '../../lib/format'
import { useStore } from '../../lib/store'
import { Plus, Search, SearchX, Trash2, UserRound } from 'lucide-vue-next'

const { state, removeEmployee } = useStore()
const search = ref('')
const pendingDelete = ref<Employee | null>(null)

const filtered = computed(() =>
  state.employees.filter((e) => {
    const q = search.value.toLowerCase()
    return !q || e.name.toLowerCase().includes(q) || e.email.toLowerCase().includes(q) || e.position.toLowerCase().includes(q)
  }),
)

const projectsLed = (id: string) => state.projects.filter((p) => p.leadId === id)
const tasksFor = (id: string) => state.tasks.filter((t) => t.assigneeId === id)
const countByStatus = (id: string, status: string) => tasksFor(id).filter((t) => t.status === status).length
const projectName = (id: string) => state.projects.find((p) => p.id === id)?.name ?? 'Project dihapus'

const deleteEmployee = () => {
  if (pendingDelete.value) removeEmployee(pendingDelete.value.id)
  pendingDelete.value = null
}
</script>

<template>
  <div class="space-y-6">
    <ConfirmModal
      :open="!!pendingDelete"
      title="Hapus karyawan?"
      :message="`Data karyawan ${pendingDelete?.name ?? ''} akan dihapus. Project dan task miliknya akan menjadi belum ditugaskan.`"
      @cancel="pendingDelete = null"
      @confirm="deleteEmployee"
    />

    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-[28px]/[1.43] font-bold text-hof">Karyawan</h1>
        <p class="mt-1 text-[14px] text-foggy">{{ state.employees.length }} karyawan · {{ state.tasks.length }} task</p>
      </div>
      <RouterLink :to="{ name: 'admin-employee-new' }" class="btn btn-primary">
        <Plus class="h-4 w-4" /> Tambah karyawan
      </RouterLink>
    </div>

    <div class="relative max-w-xs">
      <Search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" />
      <input v-model="search" class="input !pl-10" placeholder="Cari nama, jabatan, atau email..." />
    </div>

    <div v-if="filtered.length" class="grid gap-4 xl:grid-cols-2">
      <article v-for="e in filtered" :key="e.id" class="flex flex-col rounded-[12px] bg-white p-5">
        <div class="flex items-start gap-3">
          <span class="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-faint text-[16px] font-semibold text-hof">
            {{ e.name.trim().charAt(0).toUpperCase() || 'K' }}
          </span>
          <div class="min-w-0 flex-1">
            <p class="truncate text-[16px] font-semibold text-hof">{{ e.name }}</p>
            <p class="truncate text-[13px] text-foggy">{{ e.position }} · {{ e.email }}</p>
          </div>
          <div class="flex shrink-0 gap-1">
            <RouterLink :to="{ name: 'admin-employee', params: { id: e.id } }" class="btn btn-secondary btn-sm">
              <UserRound class="h-3.5 w-3.5" /> Detail
            </RouterLink>
            <button type="button" class="btn btn-ghost btn-sm" @click="pendingDelete = e">
              <Trash2 class="h-3.5 w-3.5" /> Hapus
            </button>
          </div>
        </div>

        <div class="mt-4 grid grid-cols-4 gap-2 rounded-[8px] bg-faint p-2 text-center">
          <div>
            <p class="text-[16px]/[1.2] font-semibold text-hof">{{ projectsLed(e.id).length }}</p>
            <p class="text-[11px] text-foggy">Project</p>
          </div>
          <div>
            <p class="text-[16px]/[1.2] font-semibold text-hof">{{ countByStatus(e.id, 'belum') }}</p>
            <p class="text-[11px] text-foggy">Belum</p>
          </div>
          <div>
            <p class="text-[16px]/[1.2] font-semibold text-hof">{{ countByStatus(e.id, 'proses') }}</p>
            <p class="text-[11px] text-foggy">Proses</p>
          </div>
          <div>
            <p class="text-[16px]/[1.2] font-semibold text-hof">{{ countByStatus(e.id, 'selesai') }}</p>
            <p class="text-[11px] text-foggy">Selesai</p>
          </div>
        </div>

        <div class="mt-4 flex-1">
          <p class="text-[12px] font-medium text-foggy">Task milik {{ e.name.split(' ')[0] }}</p>
          <ul v-if="tasksFor(e.id).length" class="mt-1 divide-y divide-bebe border-t border-bebe">
            <li v-for="t in tasksFor(e.id)" :key="t.id" class="flex items-start gap-2 py-2.5">
              <WorkBadge :status="t.status" />
              <div class="min-w-0 flex-1">
                <p class="truncate text-[14px] text-hof">{{ t.title }}</p>
                <RouterLink :to="{ name: 'admin-project', params: { id: t.projectId } }" class="text-[12px] text-foggy underline underline-offset-2 hover:text-hof">
                  {{ projectName(t.projectId) }}
                </RouterLink>
              </div>
              <span class="shrink-0 text-[12px] text-foggy">{{ t.dueDate ? formatDate(t.dueDate) : '—' }}</span>
            </li>
          </ul>
          <p v-else class="mt-1 border-t border-bebe pt-3 text-[13px] text-foggy">Belum ada task.</p>
        </div>
      </article>
    </div>

    <p v-else class="flex items-center justify-center gap-2 rounded-[12px] bg-white px-4 py-8 text-[14px] text-foggy">
      <SearchX class="h-4 w-4" /> Tidak ada karyawan yang cocok.
    </p>
  </div>
</template>
