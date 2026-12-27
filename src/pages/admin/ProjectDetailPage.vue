<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import ConfirmModal from '../../components/ConfirmModal.vue'
import WorkBadge from '../../components/WorkBadge.vue'
import type { ProjectTask, TaskStatus } from '../../data/mock'
import { formatDate } from '../../lib/format'
import { useStore } from '../../lib/store'
import { ArrowLeft, CalendarDays, Clock3, Link2, Pencil, Plus, Save, Trash2, UserRound, X } from 'lucide-vue-next'

const route = useRoute()
const { state, upsertTask, removeTask, referenceLabel, referenceRoute } = useStore()

const project = computed(() => state.projects.find((p) => p.id === route.params.id))
const projectTasks = computed(() => state.tasks.filter((t) => t.projectId === route.params.id))

const filterEmployee = ref('semua')

const filtered = computed(() =>
  projectTasks.value.filter((t) => filterEmployee.value === 'semua' || t.assigneeId === filterEmployee.value),
)

const columns: { status: TaskStatus }[] = [{ status: 'belum' }, { status: 'proses' }, { status: 'selesai' }]

const tasksIn = (status: TaskStatus) =>
  filtered.value
    .filter((t) => t.status === status)
    .sort((a, b) => (a.dueDate || '9999').localeCompare(b.dueDate || '9999'))

const employeeName = (id: string) => state.employees.find((e) => e.id === id)?.name ?? 'Belum ditugaskan'
const hasUnassigned = computed(() => projectTasks.value.some((t) => !t.assigneeId))

const progress = computed(() => {
  const total = projectTasks.value.length
  const done = projectTasks.value.filter((t) => t.status === 'selesai').length
  return { done, total, percent: total ? Math.round((done / total) * 100) : 0 }
})

// Drag & drop antar kolom status (modal edit tetap bisa dipakai untuk mengubah status).
const draggingId = ref<string | null>(null)
const dragOver = ref<TaskStatus | null>(null)

const onDragStart = (task: ProjectTask, event: DragEvent) => {
  draggingId.value = task.id
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', task.id)
  }
}

const onDragEnd = () => {
  draggingId.value = null
  dragOver.value = null
}

const onDrop = (status: TaskStatus) => {
  const task = state.tasks.find((t) => t.id === draggingId.value)
  if (task && task.status !== status) upsertTask({ ...task, status })
  onDragEnd()
}

// Hapus task
const pendingDelete = ref<ProjectTask | null>(null)
const deleteTask = () => {
  if (pendingDelete.value) removeTask(pendingDelete.value.id)
  pendingDelete.value = null
}

// Modal tambah/detail task
const modalOpen = ref(false)
const editingTask = ref<ProjectTask | null>(null)
const draft = ref({ id: '', title: '', description: '', assigneeId: '', status: 'belum' as TaskStatus, dueDate: '' })
const error = ref('')

const openCreate = () => {
  editingTask.value = null
  draft.value = { id: '', title: '', description: '', assigneeId: '', status: 'belum', dueDate: '' }
  error.value = ''
  modalOpen.value = true
}
const openEdit = (task: ProjectTask) => {
  editingTask.value = task
  draft.value = { id: task.id, title: task.title, description: task.description, assigneeId: task.assigneeId, status: task.status, dueDate: task.dueDate }
  error.value = ''
  modalOpen.value = true
}
const closeModal = () => {
  modalOpen.value = false
  error.value = ''
}

const saveTask = () => {
  if (!project.value) return
  const d = draft.value
  if (!d.title.trim()) {
    error.value = 'Judul task wajib diisi.'
    return
  }
  upsertTask({
    id: d.id || `TSK-${Date.now()}`,
    projectId: project.value.id,
    title: d.title.trim(),
    description: d.description.trim(),
    assigneeId: d.assigneeId,
    status: d.status,
    dueDate: d.dueDate,
  })
  closeModal()
}

const onKeydown = (event: KeyboardEvent) => {
  if (event.key !== 'Escape') return
  if (pendingDelete.value) pendingDelete.value = null
  else if (modalOpen.value) closeModal()
}
onMounted(() => document.addEventListener('keydown', onKeydown))
onUnmounted(() => document.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div v-if="project" class="space-y-6">
    <ConfirmModal
      :open="!!pendingDelete"
      title="Hapus task?"
      :message="`Task ${pendingDelete?.title ?? ''} akan dihapus permanen.`"
      @cancel="pendingDelete = null"
      @confirm="deleteTask"
    />

    <Teleport to="body">
      <div v-if="modalOpen" class="fixed inset-0 z-[100] grid place-items-center bg-black/40 p-4" @click.self="closeModal">
        <section role="dialog" aria-modal="true" aria-label="Form task" class="w-full max-w-md rounded-[16px] bg-white p-6 shadow-overlay">
          <div class="flex items-start justify-between gap-3">
            <h2 class="text-[18px] font-semibold text-hof">{{ editingTask ? 'Detail task' : 'Tambah task' }}</h2>
            <button type="button" class="grid h-8 w-8 place-items-center rounded-full text-foggy hover:bg-faint" aria-label="Tutup" @click="closeModal">
              <X class="h-4 w-4" />
            </button>
          </div>

          <form class="mt-4 space-y-3" @submit.prevent="saveTask">
            <div>
              <label class="label" for="ttitle">Judul task</label>
              <input id="ttitle" v-model="draft.title" class="input" placeholder="Contoh: Hubungi peserta untuk konfirmasi" />
            </div>
            <div>
              <label class="label" for="tdesc">Deskripsi</label>
              <textarea id="tdesc" v-model="draft.description" rows="4" class="input" placeholder="Detail pekerjaan, langkah, atau catatan..." />
            </div>
            <div class="grid gap-3 sm:grid-cols-2">
              <div>
                <label class="label" for="tassignee">Karyawan</label>
                <select id="tassignee" v-model="draft.assigneeId" class="input">
                  <option value="">Belum ditugaskan</option>
                  <option v-for="e in state.employees" :key="e.id" :value="e.id">{{ e.name }}</option>
                </select>
              </div>
              <div>
                <label class="label" for="tstatus">Status</label>
                <select id="tstatus" v-model="draft.status" class="input">
                  <option value="belum">Belum</option>
                  <option value="proses">Proses</option>
                  <option value="selesai">Selesai</option>
                </select>
              </div>
            </div>
            <div>
              <label class="label" for="tdue">Tenggat</label>
              <input id="tdue" v-model="draft.dueDate" type="date" class="input" />
            </div>

            <p v-if="error" class="text-[12px] font-medium text-accent">{{ error }}</p>

            <div class="flex justify-end gap-2 border-t border-bebe pt-4">
              <button type="button" class="btn btn-secondary" @click="closeModal">Batal</button>
              <button type="submit" class="btn btn-primary"><Save class="h-4 w-4" /> Simpan</button>
            </div>
          </form>
        </section>
      </div>
    </Teleport>

    <RouterLink :to="{ name: 'admin-projects' }" class="inline-flex items-center gap-1.5 text-[14px] font-medium text-hof underline underline-offset-2">
      <ArrowLeft class="h-4 w-4" /> Project
    </RouterLink>

    <div class="flex flex-wrap items-start justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-3">
          <h1 class="text-[28px]/[1.43] font-bold text-hof">{{ project.name }}</h1>
          <WorkBadge :status="project.status" />
        </div>
        <p class="mt-1 max-w-2xl text-[14px] text-foggy">{{ project.description || 'Belum ada deskripsi.' }}</p>
      </div>
      <RouterLink :to="{ name: 'admin-project-edit', params: { id: project.id } }" class="btn btn-secondary">
        <Pencil class="h-4 w-4" /> Edit project
      </RouterLink>
    </div>

    <section class="rounded-[12px] bg-white p-5">
      <div class="grid gap-4 text-[14px] sm:grid-cols-3">
        <div>
          <p class="text-[12px] font-medium text-foggy">Lead project</p>
          <p class="mt-1 flex items-center gap-1.5 text-hof"><UserRound class="h-4 w-4 text-foggy" />{{ employeeName(project.leadId) }}</p>
        </div>
        <div>
          <p class="text-[12px] font-medium text-foggy">Periode</p>
          <p class="mt-1 flex items-center gap-1.5 text-hof">
            <CalendarDays class="h-4 w-4 text-foggy" />
            {{ project.startDate ? formatDate(project.startDate) : '—' }} – {{ project.dueDate ? formatDate(project.dueDate) : '—' }}
          </p>
        </div>
        <div>
          <p class="text-[12px] font-medium text-foggy">Terkait</p>
          <p class="mt-1">
            <RouterLink v-if="project.reference" :to="referenceRoute(project.reference)" class="inline-flex items-center gap-1.5 text-[14px] font-medium text-hof underline underline-offset-2">
              <Link2 class="h-4 w-4 text-foggy" /> {{ referenceLabel(project.reference) }}
            </RouterLink>
            <span v-else class="text-foggy">—</span>
          </p>
        </div>
      </div>

      <div class="mt-4 border-t border-bebe pt-4">
        <div class="flex items-center justify-between text-[12px] text-foggy">
          <span>Progress task</span>
          <span class="font-medium text-hof">{{ progress.done }}/{{ progress.total }} selesai</span>
        </div>
        <div class="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-faint">
          <div class="h-full rounded-full bg-hof transition-[width]" :style="{ width: `${progress.percent}%` }" />
        </div>
      </div>
    </section>

    <section class="space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-3">
          <h2 class="text-[20px]/[1.2] font-semibold tracking-[-0.009em] text-hof">
            Task <span class="text-[14px] font-normal text-foggy">({{ filtered.length }})</span>
          </h2>
          <select v-model="filterEmployee" class="input max-w-[220px] !py-1.5" aria-label="Filter karyawan">
            <option value="semua">Semua karyawan</option>
            <option v-if="hasUnassigned" value="">Belum ditugaskan</option>
            <option v-for="e in state.employees" :key="e.id" :value="e.id">{{ e.name }}</option>
          </select>
        </div>
        <button type="button" class="btn btn-primary btn-sm" @click="openCreate">
          <Plus class="h-4 w-4" /> Tambah task
        </button>
      </div>

      <div class="grid gap-3 md:grid-cols-3">
        <div
          v-for="col in columns"
          :key="col.status"
          class="flex min-h-[220px] flex-col gap-2 rounded-[12px] p-2.5 transition-colors"
          :class="dragOver === col.status ? 'bg-accent/5 outline outline-2 outline-accent/30' : 'bg-bebe/40'"
          @dragover.prevent="dragOver = col.status"
          @drop="onDrop(col.status)"
        >
          <div class="flex items-center justify-between px-1 py-0.5">
            <WorkBadge :status="col.status" />
            <span class="text-[12px] font-medium text-foggy">{{ tasksIn(col.status).length }}</span>
          </div>

          <article
            v-for="t in tasksIn(col.status)"
            :key="t.id"
            draggable="true"
            class="cursor-grab rounded-[10px] bg-white p-3 transition-opacity active:cursor-grabbing"
            :class="draggingId === t.id ? 'opacity-50' : ''"
            @dragstart="onDragStart(t, $event)"
            @dragend="onDragEnd"
            @click="openEdit(t)"
          >
            <div class="flex items-start justify-between gap-2">
              <p class="text-[14px] font-medium text-hof">{{ t.title }}</p>
              <div class="flex shrink-0 gap-0.5">
                <button
                  type="button"
                  class="grid h-7 w-7 place-items-center rounded-full text-foggy transition-colors hover:bg-faint hover:text-hof"
                  :aria-label="`Edit task ${t.title}`"
                  @click.stop="openEdit(t)"
                >
                  <Pencil class="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  class="grid h-7 w-7 place-items-center rounded-full text-foggy transition-colors hover:bg-faint hover:text-hof"
                  :aria-label="`Hapus task ${t.title}`"
                  @click.stop="pendingDelete = t"
                >
                  <Trash2 class="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <p v-if="t.description" class="mt-1 line-clamp-2 text-[12px]/[1.5] text-foggy">{{ t.description }}</p>

            <div class="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-foggy">
              <span class="inline-flex items-center gap-1.5">
                <span v-if="t.assigneeId" class="grid h-5 w-5 place-items-center rounded-full bg-faint text-[10px] font-semibold text-hof">
                  {{ employeeName(t.assigneeId).charAt(0) }}
                </span>
                <span v-else class="grid h-5 w-5 place-items-center rounded-full bg-faint"><UserRound class="h-3 w-3" /></span>
                {{ employeeName(t.assigneeId) }}
              </span>
              <span class="inline-flex items-center gap-1"><Clock3 class="h-3.5 w-3.5" />{{ t.dueDate ? formatDate(t.dueDate) : '—' }}</span>
            </div>
          </article>

          <p v-if="!tasksIn(col.status).length" class="rounded-[8px] border border-dashed border-bebe px-3 py-6 text-center text-[12px] text-foggy">
            {{ draggingId ? 'Tarik task ke sini' : 'Belum ada task' }}
          </p>
        </div>
      </div>
    </section>
  </div>

  <div v-else class="space-y-4">
    <RouterLink :to="{ name: 'admin-projects' }" class="inline-flex items-center gap-1.5 text-[14px] font-medium text-hof underline underline-offset-2">
      <ArrowLeft class="h-4 w-4" /> Project
    </RouterLink>
    <p class="rounded-[12px] bg-white px-4 py-8 text-center text-[14px] text-foggy">Project tidak ditemukan.</p>
  </div>
</template>
