<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { Project } from '../../data/mock'
import { useStore } from '../../lib/store'
import { ArrowLeft, CalendarDays, FolderKanban, Link2, ListFilter, Save, Text, UserRound } from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const { state, upsertProject } = useStore()

const editing = computed(() => Boolean(route.params.id))
const existing = computed(() => state.projects.find((p) => p.id === route.params.id))

const blank = (): Project => ({
  id: '',
  name: '',
  description: '',
  status: 'perencanaan',
  startDate: new Date().toISOString().slice(0, 10),
  dueDate: '',
  leadId: '',
  reference: null,
})

const draft = ref<Project>(
  existing.value
    ? { ...existing.value, reference: existing.value.reference ? { ...existing.value.reference } : null }
    : blank(),
)
const refType = ref<'none' | 'trip' | 'order'>(existing.value?.reference?.type ?? 'none')
const refId = ref(existing.value?.reference?.id ?? '')
const error = ref('')

const onRefTypeChange = () => {
  refId.value = ''
}

const save = () => {
  const d = draft.value
  if (!d.name.trim() || !d.startDate || !d.dueDate) {
    error.value = 'Nama, tanggal mulai, dan tenggat wajib diisi.'
    return
  }
  if (d.dueDate < d.startDate) {
    error.value = 'Tenggat tidak boleh sebelum tanggal mulai.'
    return
  }
  if (refType.value !== 'none' && !refId.value) {
    error.value = 'Pilih trip atau pesanan yang dikaitkan.'
    return
  }
  const id = d.id || `PRJ-${Date.now()}`
  upsertProject({
    ...d,
    id,
    name: d.name.trim(),
    status: d.status,
    reference: refType.value === 'none' ? null : { type: refType.value, id: refId.value },
  })
  router.push({ name: 'admin-project', params: { id } })
}
</script>

<template>
  <div class="max-w-3xl space-y-6">
    <RouterLink :to="{ name: 'admin-projects' }" class="inline-flex items-center gap-1.5 text-[14px] font-medium text-hof underline underline-offset-2">
      <ArrowLeft class="h-4 w-4" /> Project
    </RouterLink>

    <div>
      <h1 class="text-[28px]/[1.43] font-bold text-hof">{{ editing ? 'Edit project' : 'Tambah project' }}</h1>
      <p class="mt-1 text-[14px] text-foggy">Bagi pekerjaan ke karyawan lewat task di dalam project.</p>
    </div>

    <form class="space-y-4 rounded-[12px] bg-white p-5" @submit.prevent="save">
      <div>
        <label class="label" for="pname">Nama project</label>
        <div class="relative"><FolderKanban class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input id="pname" v-model="draft.name" class="input !pl-10" placeholder="Contoh: Promo Liburan Akhir Tahun" /></div>
      </div>

      <div>
        <label class="label" for="pdesc">Deskripsi</label>
        <div class="relative"><Text class="pointer-events-none absolute left-3 top-3 h-4 w-4 text-foggy" /><textarea id="pdesc" v-model="draft.description" rows="3" class="input !pl-10"></textarea></div>
      </div>

      <div class="grid gap-3 sm:grid-cols-2">
        <div>
          <label class="label" for="pstatus">Status</label>
          <div class="relative"><ListFilter class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><select id="pstatus" v-model="draft.status" class="input !pl-10">
            <option value="perencanaan">Perencanaan</option>
            <option value="berjalan">Berjalan</option>
            <option value="selesai">Selesai</option>
          </select></div>
        </div>
        <div>
          <label class="label" for="plead">Lead project</label>
          <div class="relative"><UserRound class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><select id="plead" v-model="draft.leadId" class="input !pl-10">
            <option value="">Belum ditugaskan</option>
            <option v-for="e in state.employees" :key="e.id" :value="e.id">{{ e.name }} · {{ e.position }}</option>
          </select></div>
        </div>
      </div>

      <div class="grid gap-3 sm:grid-cols-2">
        <div>
          <label class="label" for="pstart">Tanggal mulai</label>
          <div class="relative"><CalendarDays class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input id="pstart" v-model="draft.startDate" type="date" class="input !pl-10" /></div>
        </div>
        <div>
          <label class="label" for="pdue">Tenggat</label>
          <div class="relative"><CalendarDays class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input id="pdue" v-model="draft.dueDate" type="date" class="input !pl-10" /></div>
        </div>
      </div>

      <div class="space-y-3 border-t border-bebe pt-4">
        <div>
          <label class="label" for="pref">Kaitkan dengan data travel (opsional)</label>
          <div class="relative"><Link2 class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><select id="pref" v-model="refType" class="input !pl-10" @change="onRefTypeChange">
            <option value="none">Tanpa kaitan</option>
            <option value="trip">Trip / produk perjalanan</option>
            <option value="order">Pesanan</option>
          </select></div>
        </div>
        <div v-if="refType === 'trip'">
          <label class="label" for="preftrip">Pilih trip</label>
          <select id="preftrip" v-model="refId" class="input">
            <option value="" disabled>Pilih trip...</option>
            <option v-for="t in state.trips" :key="t.id" :value="t.id">{{ t.id }} · {{ t.title }}</option>
          </select>
        </div>
        <div v-if="refType === 'order'">
          <label class="label" for="preforder">Pilih pesanan</label>
          <select id="preforder" v-model="refId" class="input">
            <option value="" disabled>Pilih pesanan...</option>
            <option v-for="o in state.orders" :key="o.id" :value="o.id">{{ o.id }} · {{ o.customerName }} · {{ o.tripTitle }}</option>
          </select>
        </div>
      </div>

      <p v-if="error" class="text-[12px] font-medium text-accent">{{ error }}</p>

      <div class="flex justify-end gap-2 border-t border-bebe pt-4">
        <RouterLink :to="{ name: 'admin-projects' }" class="btn btn-secondary">Batal</RouterLink>
        <button class="btn btn-primary" type="submit">
          <Save class="h-4 w-4" /> Simpan
        </button>
      </div>
    </form>
  </div>
</template>
