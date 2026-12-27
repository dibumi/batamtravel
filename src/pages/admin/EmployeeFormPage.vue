<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import WorkBadge from '../../components/WorkBadge.vue'
import type { Employee } from '../../data/mock'
import { formatDate } from '../../lib/format'
import { useStore } from '../../lib/store'
import { ArrowLeft, Briefcase, FolderKanban, Mail, Save, UserRound } from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const { state, upsertEmployee } = useStore()

const editing = computed(() => Boolean(route.params.id))
const existing = computed(() => state.employees.find((e) => e.id === route.params.id))

const draft = ref<Employee>(
  existing.value ? { ...existing.value } : { id: '', name: '', position: '', email: '' },
)
const error = ref('')

const initial = computed(() => draft.value.name.trim().charAt(0).toUpperCase() || 'K')
const ledProjects = computed(() => state.projects.filter((p) => p.leadId === route.params.id))
const employeeTasks = computed(() => state.tasks.filter((t) => t.assigneeId === route.params.id))
const projectName = (id: string) => state.projects.find((p) => p.id === id)?.name ?? 'Project dihapus'

const save = () => {
  if (!draft.value.name.trim() || !draft.value.position.trim() || !draft.value.email.trim()) {
    error.value = 'Nama, jabatan, dan email wajib diisi.'
    return
  }
  upsertEmployee({
    ...draft.value,
    id: draft.value.id || `EMP-${Date.now()}`,
    name: draft.value.name.trim(),
    position: draft.value.position.trim(),
    email: draft.value.email.trim(),
  })
  router.push({ name: 'admin-employees' })
}
</script>

<template>
  <div v-if="existing || !editing" class="max-w-3xl space-y-6">
    <RouterLink :to="{ name: 'admin-employees' }" class="inline-flex items-center gap-1.5 text-[14px] font-medium text-hof underline underline-offset-2">
      <ArrowLeft class="h-4 w-4" /> Karyawan
    </RouterLink>

    <div>
      <h1 class="text-[28px]/[1.43] font-bold text-hof">{{ editing ? 'Detail karyawan' : 'Tambah karyawan' }}</h1>
      <p class="mt-1 text-[14px] text-foggy">Data karyawan dipakai sebagai lead project dan penanggung jawab task.</p>
    </div>

    <form class="space-y-4 rounded-[12px] bg-white p-5" @submit.prevent="save">
      <div class="flex items-center gap-3">
        <span class="grid h-12 w-12 place-items-center rounded-full bg-faint text-[18px] font-semibold text-hof">{{ initial }}</span>
        <div class="min-w-0">
          <p class="truncate text-[16px] font-medium text-hof">{{ draft.name || 'Karyawan baru' }}</p>
          <p class="truncate text-[13px] text-foggy">{{ draft.position || 'Jabatan belum diisi' }}</p>
        </div>
      </div>

      <div>
        <label class="label" for="ename">Nama lengkap</label>
        <div class="relative"><UserRound class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input id="ename" v-model="draft.name" class="input !pl-10" /></div>
      </div>

      <div class="grid gap-3 sm:grid-cols-2">
        <div>
          <label class="label" for="eposition">Jabatan</label>
          <div class="relative"><Briefcase class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input id="eposition" v-model="draft.position" class="input !pl-10" placeholder="Contoh: Customer Service" /></div>
        </div>
        <div>
          <label class="label" for="eemail">Email</label>
          <div class="relative"><Mail class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input id="eemail" v-model="draft.email" type="email" class="input !pl-10" /></div>
        </div>
      </div>

      <p v-if="error" class="text-[12px] font-medium text-accent">{{ error }}</p>

      <div class="flex justify-end gap-2 border-t border-bebe pt-4">
        <RouterLink :to="{ name: 'admin-employees' }" class="btn btn-secondary">Batal</RouterLink>
        <button class="btn btn-primary" type="submit">
          <Save class="h-4 w-4" /> Simpan
        </button>
      </div>
    </form>

    <template v-if="editing">
      <section class="rounded-[12px] bg-white p-5">
        <h2 class="text-[20px]/[1.2] font-semibold tracking-[-0.009em] text-hof">Project yang dipimpin</h2>
        <ul v-if="ledProjects.length" class="mt-3 divide-y divide-bebe border-t border-bebe">
          <li v-for="p in ledProjects" :key="p.id" class="flex flex-wrap items-center justify-between gap-2 py-3">
            <RouterLink :to="{ name: 'admin-project', params: { id: p.id } }" class="inline-flex items-center gap-2 text-[14px] font-medium text-hof underline underline-offset-2">
              <FolderKanban class="h-4 w-4 text-foggy" /> {{ p.name }}
            </RouterLink>
            <WorkBadge :status="p.status" />
          </li>
        </ul>
        <p v-else class="mt-3 border-t border-bebe pt-3 text-[14px] text-foggy">Belum memimpin project.</p>
      </section>

      <section class="overflow-hidden rounded-[12px] bg-white">
        <div class="flex items-center justify-between border-b border-bebe px-4 py-3">
          <h2 class="text-[20px]/[1.2] font-semibold tracking-[-0.009em] text-hof">Task milik karyawan</h2>
          <span class="text-[13px] text-foggy">{{ employeeTasks.length }} task</span>
        </div>
        <div v-if="employeeTasks.length" class="overflow-x-auto">
          <table class="table-base min-w-[600px]">
            <thead>
              <tr><th>Task</th><th>Project</th><th>Tenggat</th><th>Status</th></tr>
            </thead>
            <tbody>
              <tr v-for="t in employeeTasks" :key="t.id">
                <td class="font-medium text-hof">{{ t.title }}</td>
                <td>
                  <RouterLink :to="{ name: 'admin-project', params: { id: t.projectId } }" class="text-foggy underline underline-offset-2 hover:text-hof">
                    {{ projectName(t.projectId) }}
                  </RouterLink>
                </td>
                <td class="text-foggy">{{ t.dueDate ? formatDate(t.dueDate) : '—' }}</td>
                <td><WorkBadge :status="t.status" /></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p v-else class="px-4 py-6 text-[14px] text-foggy">Belum ada task yang ditugaskan.</p>
      </section>
    </template>

    <p v-else class="text-[13px] text-foggy">Setelah karyawan disimpan, project yang dipimpin dan daftar task-nya akan tampil di sini.</p>
  </div>

  <div v-else class="space-y-4">
    <RouterLink :to="{ name: 'admin-employees' }" class="inline-flex items-center gap-1.5 text-[14px] font-medium text-hof underline underline-offset-2">
      <ArrowLeft class="h-4 w-4" /> Karyawan
    </RouterLink>
    <p class="rounded-[12px] bg-white px-4 py-8 text-center text-[14px] text-foggy">Karyawan tidak ditemukan.</p>
  </div>
</template>
