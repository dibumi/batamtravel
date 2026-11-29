<script setup lang="ts">
import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import type { Passenger } from '../../data/mock'
import { useStore } from '../../lib/store'
import ConfirmModal from '../../components/ConfirmModal.vue'
import { CalendarDays, IdCard, ListFilter, Pencil, Plus, Trash2, UserRound, Users, X } from 'lucide-vue-next'

const { state, upsertPassenger, removePassenger } = useStore()

const draft = reactive<Passenger>({ id: '', name: '', idNumber: '', birthDate: '', type: 'dewasa' })
const error = ref('')
const formOpen = ref(false)
const pendingDelete = ref<Passenger | null>(null)
const confirmRemove = (p: Passenger) => (pendingDelete.value = p)
const deletePassenger = () => {
  if (pendingDelete.value) removePassenger(pendingDelete.value.id)
  pendingDelete.value = null
}

const resetDraft = () => Object.assign(draft, { id: '', name: '', idNumber: '', birthDate: '', type: 'dewasa' })
const openAdd = () => {
  resetDraft()
  error.value = ''
  formOpen.value = true
}
const edit = (p: Passenger) => {
  Object.assign(draft, p)
  error.value = ''
  formOpen.value = true
}

const save = () => {
  if (!draft.name.trim() || !draft.idNumber.trim()) {
    error.value = 'Nama dan nomor identitas wajib diisi.'
    return
  }
  upsertPassenger({ ...draft, id: draft.id || `PSG-${Date.now()}` })
  formOpen.value = false
  resetDraft()
  error.value = ''
}

const onKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') formOpen.value = false
}
onMounted(() => document.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div class="space-y-6">
    <ConfirmModal :open="!!pendingDelete" title="Hapus penumpang?" :message="`Data ${pendingDelete?.name ?? ''} akan dihapus dari daftar tersimpan.`" @cancel="pendingDelete = null" @confirm="deletePassenger" />
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-[28px]/[1.43] font-bold text-hof">Penumpang tersimpan</h1>
        <p class="mt-1 text-[14px] text-foggy">Gunakan data ini untuk mempercepat pemesanan berikutnya.</p>
      </div>
      <button class="btn btn-primary" type="button" @click="openAdd">
        <Plus class="h-4 w-4" /> Tambah penumpang
      </button>
    </div>

    <div>
      <section class="rounded-[12px] bg-white">
        <ul class="divide-y divide-bebe">
          <li v-for="p in state.passengers" :key="p.id" class="flex flex-wrap items-center justify-between gap-3 px-4 py-4">
            <div>
              <p class="flex items-center gap-2 text-[14px] font-medium text-hof"><Users class="h-4 w-4 text-foggy" />{{ p.name }}</p>
              <p class="text-[12px] text-foggy">{{ p.type }} · {{ p.birthDate || '—' }} · {{ p.idNumber }}</p>
            </div>
            <div class="flex gap-2">
              <button class="btn btn-secondary btn-sm" type="button" @click="edit(p)">
                <Pencil class="h-3.5 w-3.5" /> Edit
              </button>
              <button class="btn btn-ghost btn-sm" type="button" @click="confirmRemove(p)">
                <Trash2 class="h-3.5 w-3.5" /> Hapus
              </button>
            </div>
          </li>
        </ul>
        <p v-if="!state.passengers.length" class="flex items-center justify-center gap-2 px-4 py-8 text-[14px] text-foggy">
          <Users class="h-4 w-4" /> Belum ada penumpang tersimpan.
        </p>
      </section>
    </div>

    <Teleport to="body">
      <div v-if="formOpen" class="fixed inset-0 z-[100] grid place-items-center overflow-y-auto bg-black/40 p-4" @click.self="formOpen = false">
        <section role="dialog" aria-modal="true" :aria-label="draft.id ? 'Edit penumpang' : 'Tambah penumpang'" class="w-full max-w-md rounded-[16px] bg-white p-6 shadow-overlay">
          <div class="flex items-start justify-between gap-3">
            <div>
              <h2 class="text-[20px]/[1.2] font-semibold tracking-[-0.009em] text-hof">{{ draft.id ? 'Edit penumpang' : 'Tambah penumpang' }}</h2>
              <p class="mt-1 text-[13px] text-foggy">Data penumpang tersimpan untuk pemesanan berikutnya.</p>
            </div>
            <button type="button" class="grid h-8 w-8 shrink-0 place-items-center rounded-full text-foggy hover:bg-faint" aria-label="Tutup" @click="formOpen = false"><X class="h-4 w-4" /></button>
          </div>

          <form class="mt-5 space-y-4" @submit.prevent="save">
            <div>
              <label class="label" for="n">Nama</label>
              <div class="relative"><UserRound class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input id="n" v-model="draft.name" class="input !pl-10" /></div>
            </div>
            <div>
              <label class="label" for="i">Nomor identitas</label>
              <div class="relative"><IdCard class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input id="i" v-model="draft.idNumber" class="input !pl-10" /></div>
            </div>
            <div>
              <label class="label" for="b">Tanggal lahir</label>
              <div class="relative"><CalendarDays class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input id="b" v-model="draft.birthDate" type="date" class="input !pl-10" /></div>
            </div>
            <div>
              <label class="label" for="t">Kategori</label>
              <div class="relative"><ListFilter class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><select id="t" v-model="draft.type" class="input !pl-10">
                <option value="dewasa">Dewasa</option>
                <option value="anak">Anak</option>
              </select></div>
            </div>
            <p v-if="error" class="text-[12px] font-medium text-rausch">{{ error }}</p>
            <div class="flex justify-end gap-2 border-t border-bebe pt-4">
              <button class="btn btn-secondary" type="button" @click="formOpen = false">Batal</button>
              <button class="btn btn-primary" type="submit">
                <Plus class="h-4 w-4" /> {{ draft.id ? 'Simpan perubahan' : 'Tambah' }}
              </button>
            </div>
          </form>
        </section>
      </div>
    </Teleport>
  </div>
</template>
