<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { Customer } from '../../lib/store'
import { useStore } from '../../lib/store'
import { formatDate, rupiah } from '../../lib/format'
import StatusBadge from '../../components/StatusBadge.vue'
import { ArrowLeft, CalendarDays, IdCard, KeyRound, Mail, Save, SearchX, ShieldCheck, UserRound, Users } from 'lucide-vue-next'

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
const password = ref('')
const passwordMessage = ref('')

const customerOrders = computed(() => state.orders.filter((o) => o.customerId === route.params.id))
const initial = computed(() => draft.value.name.trim().charAt(0).toUpperCase() || 'U')
const hasPassword = computed(() => Boolean(existing.value?.password))
type Tab = 'detail' | 'password' | 'orders'
const tab = ref<Tab>('detail')
const tabs = computed(() => [
  { id: 'detail' as Tab, label: 'Detail', icon: UserRound },
  ...(editing.value ? [
    { id: 'password' as Tab, label: 'Kata sandi', icon: KeyRound },
    { id: 'orders' as Tab, label: `Pesanan (${customerOrders.value.length})`, icon: Users },
  ] : []),
])

const save = () => {
  if (!draft.value.name.trim() || !draft.value.email.trim()) {
    error.value = 'Nama dan email wajib diisi.'
    return
  }
  upsertCustomer({
    ...draft.value,
    id: draft.value.id || `CST-${Date.now()}`,
    ...(existing.value?.password ? { password: existing.value.password } : {}),
    orders: Number(draft.value.orders) || 0,
  })
  router.push({ name: 'admin-customers' })
}

const savePassword = () => {
  if (!editing.value || !existing.value) return
  if (!password.value.trim()) {
    passwordMessage.value = 'Kosongkan jika tidak ingin mengubah kata sandi.'
    return
  }
  upsertCustomer({ ...existing.value, password: password.value })
  password.value = ''
  passwordMessage.value = 'Kata sandi berhasil diperbarui.'
}
</script>

<template>
  <div class="max-w-3xl space-y-6">
    <RouterLink :to="{ name: 'admin-customers' }" class="inline-flex items-center gap-1.5 text-[14px] font-medium text-hof underline underline-offset-2">
      <ArrowLeft class="h-4 w-4" /> Pelanggan
    </RouterLink>

    <div>
      <h1 class="text-[28px]/[1.43] font-bold text-hof">{{ editing ? 'Detail pelanggan' : 'Tambah pelanggan' }}</h1>
      <p class="mt-1 text-[14px] text-foggy">Data pelanggan untuk keperluan demo.</p>
    </div>

    <section class="rounded-[12px] bg-white p-5">
      <div class="flex items-center gap-3">
        <span class="grid h-12 w-12 place-items-center rounded-full bg-faint text-[18px] font-semibold text-hof">{{ initial }}</span>
        <div class="min-w-0">
          <p class="truncate text-[16px] font-medium text-hof">{{ draft.name || 'Pelanggan baru' }}</p>
          <p class="truncate text-[14px] text-foggy">{{ draft.email || 'Belum ada email' }}</p>
          <p v-if="editing" class="mt-0.5 text-[12px] text-foggy">{{ draft.id }} · Pelanggan sejak {{ formatDate(draft.joined) }}</p>
        </div>
      </div>
    </section>

    <div role="tablist" aria-label="Detail pelanggan" class="flex flex-wrap gap-2">
      <button
        v-for="item in tabs"
        :key="item.id"
        type="button"
        role="tab"
        :aria-selected="tab === item.id"
        class="flex items-center gap-2 rounded-full px-4 py-2 text-[14px] font-medium transition-colors"
        :class="tab === item.id ? 'bg-hof text-white' : 'bg-white text-foggy ring-1 ring-bebe hover:text-hof'"
        @click="tab = item.id"
      >
        <component :is="item.icon" class="h-4 w-4" /> {{ item.label }}
      </button>
    </div>

    <form v-if="tab === 'detail'" class="space-y-4 rounded-[12px] bg-white p-5" @submit.prevent="save">
      <h2 class="flex items-center gap-2 text-[18px] font-semibold text-hof"><UserRound class="h-4 w-4" /> Detail pelanggan</h2>
      <div v-if="editing">
        <label class="label" for="cid">ID pelanggan</label>
        <div class="relative"><IdCard class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input id="cid" class="input !pl-10" :value="draft.id" readonly /></div>
      </div>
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

    <form v-if="tab === 'password' && editing" class="space-y-4 rounded-[12px] bg-white p-5" @submit.prevent="savePassword">
      <div>
        <h2 class="flex items-center gap-2 text-[18px] font-semibold text-hof"><KeyRound class="h-4 w-4" /> Kata sandi</h2>
        <p class="mt-1 text-[13px] text-foggy">Opsional. Kosongkan jika kata sandi tidak perlu diubah.</p>
        <p class="mt-2 flex items-center gap-1.5 text-[12px] text-foggy"><ShieldCheck class="h-3.5 w-3.5" /> Status: {{ hasPassword ? 'Kata sandi telah diatur' : 'Belum ada kata sandi' }}</p>
      </div>
      <div class="max-w-sm">
        <label class="label" for="cpassword">Kata sandi baru</label>
        <div class="relative"><KeyRound class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input id="cpassword" v-model="password" type="password" autocomplete="new-password" class="input !pl-10" placeholder="Minimal 6 karakter" /></div>
      </div>
      <p v-if="passwordMessage" class="text-[12px] font-medium text-foggy">{{ passwordMessage }}</p>
      <div class="flex justify-end border-t border-bebe pt-4">
        <button class="btn btn-secondary" type="submit"><Save class="h-4 w-4" /> Simpan kata sandi</button>
      </div>
    </form>

    <section v-if="tab === 'orders' && editing" class="rounded-[12px] bg-white">
      <h2 class="flex items-center gap-2 border-b border-bebe px-5 py-4 text-[18px] font-semibold text-hof">
        <Users class="h-4 w-4" /> Pesanan pelanggan ({{ customerOrders.length }})
      </h2>
      <div v-if="customerOrders.length" class="overflow-x-auto">
        <table class="table-base min-w-[620px]">
          <thead><tr><th>ID pesanan</th><th>Produk</th><th>Tanggal</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>
            <tr v-for="order in customerOrders" :key="order.id">
              <td class="font-medium text-hof">
                <RouterLink :to="{ name: 'admin-order', params: { id: order.id } }" class="underline underline-offset-2">{{ order.id }}</RouterLink>
              </td>
              <td>{{ order.tripTitle }}</td>
              <td class="text-foggy">{{ formatDate(order.departure) }}</td>
              <td>{{ rupiah(order.total) }}</td>
              <td><StatusBadge :status="order.status" /></td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-else class="flex items-center justify-center gap-2 px-4 py-8 text-[14px] text-foggy"><SearchX class="h-4 w-4" /> Belum ada pesanan untuk pelanggan ini.</p>
    </section>
  </div>
</template>
