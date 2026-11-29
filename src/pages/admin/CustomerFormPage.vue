<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { Customer } from '../../lib/store'
import { useStore } from '../../lib/store'
import { ArrowLeft, CalendarDays, Mail, Save, UserRound, Users } from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const { state, upsertCustomer } = useStore()

const editing = computed(() => Boolean(route.params.id))
const existing = computed(() => state.customers.find((c) => c.id === route.params.id))

const draft = ref<Customer>(
  existing.value
    ? { ...existing.value }
    : { id: '', name: '', email: '', orders: 0, joined: new Date().toISOString().slice(0, 10) },
)
const error = ref('')

const save = () => {
  if (!draft.value.name.trim() || !draft.value.email.trim()) {
    error.value = 'Nama dan email wajib diisi.'
    return
  }
  upsertCustomer({
    ...draft.value,
    id: draft.value.id || `CST-${Date.now()}`,
    orders: Number(draft.value.orders) || 0,
  })
  router.push({ name: 'admin-customers' })
}
</script>

<template>
  <div class="max-w-xl space-y-6">
    <RouterLink :to="{ name: 'admin-customers' }" class="inline-flex items-center gap-1.5 text-[14px] font-medium text-hof underline underline-offset-2">
      <ArrowLeft class="h-4 w-4" /> Pelanggan
    </RouterLink>

    <div>
      <h1 class="text-[28px]/[1.43] font-bold text-hof">{{ editing ? 'Edit pelanggan' : 'Tambah pelanggan' }}</h1>
      <p class="mt-1 text-[14px] text-foggy">Data pelanggan untuk keperluan demo.</p>
    </div>

    <form class="space-y-4 rounded-[12px] bg-white p-5" @submit.prevent="save">
      <div>
        <label class="label" for="cname">Nama</label>
        <div class="relative"><UserRound class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input id="cname" v-model="draft.name" class="input !pl-10" /></div>
      </div>
      <div>
        <label class="label" for="cemail">Email</label>
        <div class="relative"><Mail class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input id="cemail" v-model="draft.email" type="email" class="input !pl-10" /></div>
      </div>
      <div class="grid gap-3 sm:grid-cols-2">
        <div>
          <label class="label" for="corders">Jumlah pesanan</label>
          <div class="relative"><Users class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input id="corders" v-model.number="draft.orders" type="number" min="0" class="input !pl-10" /></div>
        </div>
        <div>
          <label class="label" for="cjoined">Terdaftar</label>
          <div class="relative"><CalendarDays class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input id="cjoined" v-model="draft.joined" type="date" class="input !pl-10" /></div>
        </div>
      </div>

      <p v-if="error" class="text-[12px] font-medium text-rausch">{{ error }}</p>

      <div class="flex justify-end gap-2 border-t border-bebe pt-4">
        <RouterLink :to="{ name: 'admin-customers' }" class="btn btn-secondary">Batal</RouterLink>
        <button class="btn btn-primary" type="submit">
          <Save class="h-4 w-4" /> Simpan
        </button>
      </div>
    </form>
  </div>
</template>
