<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import ConfirmModal from '../../components/ConfirmModal.vue'
import { paymentChannels, paymentProviderOptions, type PaymentGateway } from '../../data/mock'
import { rupiah } from '../../lib/format'
import { useStore } from '../../lib/store'
import { Banknote, CreditCard, KeyRound, Pencil, Percent, Plug, Plus, ShieldCheck, Trash2, Wallet, X } from 'lucide-vue-next'

const { state, upsertPaymentGateway, removePaymentGateway, togglePaymentGateway } = useStore()

const blank = (): PaymentGateway => ({
  id: '',
  provider: 'Midtrans',
  adapter: 'midtrans-snap',
  channel: 'Virtual Account',
  feeAmount: 4000,
  feePercent: 0,
  mode: 'sandbox',
  active: true,
  apiKey: '',
})

const draft = reactive<PaymentGateway>(blank())
const formOpen = ref(false)
const error = ref('')
const pendingDelete = ref<PaymentGateway | null>(null)

const activeCount = computed(() => state.paymentGateways.filter((g) => g.active).length)
const productionCount = computed(() => state.paymentGateways.filter((g) => g.mode === 'production').length)
const adapterOptions = computed(
  () => paymentProviderOptions.find((option) => option.provider === draft.provider)?.adapters ?? [],
)
const feeLabel = (gateway: PaymentGateway) => {
  const parts = []
  if (gateway.feeAmount > 0) parts.push(rupiah(gateway.feeAmount))
  if (gateway.feePercent > 0) parts.push(`${gateway.feePercent}%`)
  return parts.length ? parts.join(' + ') : 'Gratis'
}

watch(
  () => draft.provider,
  () => {
    if (!adapterOptions.value.includes(draft.adapter)) draft.adapter = adapterOptions.value[0] ?? ''
  },
)

const openAdd = () => {
  Object.assign(draft, blank())
  error.value = ''
  formOpen.value = true
}

const openEdit = (gateway: PaymentGateway) => {
  Object.assign(draft, blank(), gateway)
  error.value = ''
  formOpen.value = true
}

const save = () => {
  if (!draft.provider.trim() || !draft.channel.trim()) {
    error.value = 'Provider dan kanal pembayaran wajib diisi.'
    return
  }
  upsertPaymentGateway({
    ...draft,
    id: draft.id || `PGW-${Date.now()}`,
    feeAmount: Number(draft.feeAmount) || 0,
    feePercent: Number(draft.feePercent) || 0,
  })
  formOpen.value = false
  error.value = ''
}

const deleteGateway = () => {
  if (pendingDelete.value) removePaymentGateway(pendingDelete.value.id)
  pendingDelete.value = null
}

const onKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') formOpen.value = false
}
onMounted(() => document.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div class="space-y-6">
    <ConfirmModal
      :open="!!pendingDelete"
      title="Hapus payment gateway?"
      :message="`${pendingDelete?.provider ?? ''} akan dihapus dari daftar kanal pembayaran.`"
      @cancel="pendingDelete = null"
      @confirm="deleteGateway"
    />

    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-[28px]/[1.43] font-bold text-hof">Payment gateway</h1>
        <p class="mt-1 text-[14px] text-foggy">
          {{ activeCount }} dari {{ state.paymentGateways.length }} gateway aktif · {{ productionCount }} mode production
        </p>
      </div>
      <button class="btn btn-primary" type="button" @click="openAdd">
        <Plus class="h-4 w-4" /> Tambah gateway
      </button>
    </div>

    <section class="overflow-x-auto rounded-[12px] bg-white">
      <table class="table-base table-pinned-last min-w-[900px]">
        <thead>
          <tr><th>Gateway</th><th>Adapter</th><th>Kanal</th><th>Biaya</th><th>Mode</th><th>Status</th><th>Aksi</th></tr>
        </thead>
        <tbody>
          <tr v-for="gateway in state.paymentGateways" :key="gateway.id">
            <td>
              <p class="font-medium text-hof">{{ gateway.provider }}</p>
              <p class="text-[12px] text-foggy">{{ gateway.id }}</p>
            </td>
            <td><span class="chip font-mono text-[11px]">{{ gateway.adapter }}</span></td>
            <td>{{ gateway.channel }}</td>
            <td>{{ feeLabel(gateway) }}</td>
            <td>
              <span class="badge">
                <span class="h-1.5 w-1.5 rounded-full" :class="gateway.mode === 'production' ? 'bg-hof' : 'bg-grey-500'" />
                {{ gateway.mode === 'production' ? 'Production' : 'Sandbox' }}
              </span>
            </td>
            <td>
              <button
                type="button"
                role="switch"
                :aria-checked="gateway.active"
                class="inline-flex items-center gap-2 text-[13px] font-medium"
                :class="gateway.active ? 'text-hof' : 'text-foggy'"
                @click="togglePaymentGateway(gateway.id)"
              >
                <span class="relative h-5 w-9 rounded-full transition-colors" :class="gateway.active ? 'bg-hof' : 'bg-deco'">
                  <span class="absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all" :class="gateway.active ? 'left-[18px]' : 'left-0.5'" />
                </span>
                {{ gateway.active ? 'Aktif' : 'Nonaktif' }}
              </button>
            </td>
            <td>
              <div class="flex gap-1">
                <button class="btn btn-secondary btn-sm" type="button" @click="openEdit(gateway)">
                  <Pencil class="h-3.5 w-3.5" /> Atur
                </button>
                <button class="btn btn-ghost btn-sm" type="button" @click="pendingDelete = gateway">
                  <Trash2 class="h-3.5 w-3.5" /> Hapus
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      <p v-if="!state.paymentGateways.length" class="flex items-center justify-center gap-2 px-4 py-8 text-[14px] text-foggy">
        <Wallet class="h-4 w-4" /> Belum ada payment gateway. Tambahkan kanal pembayaran pertama.
      </p>
    </section>

    <Teleport to="body">
      <div v-if="formOpen" class="fixed inset-0 z-[100] grid place-items-center overflow-y-auto bg-black/40 p-4" @click.self="formOpen = false">
        <section
          role="dialog"
          aria-modal="true"
          :aria-label="draft.id ? 'Atur payment gateway' : 'Tambah payment gateway'"
          class="w-full max-w-lg rounded-[16px] bg-white p-6 shadow-overlay"
        >
          <div class="flex items-start justify-between gap-3">
            <div>
              <h2 class="flex items-center gap-2 text-[20px]/[1.2] font-semibold tracking-[-0.009em] text-hof">
                <CreditCard class="h-4 w-4" />
                {{ draft.id ? 'Atur payment gateway' : 'Tambah payment gateway' }}
              </h2>
              <p class="mt-1 text-[13px] text-foggy">Kredensial dan biaya yang dipakai saat pelanggan membayar.</p>
            </div>
            <button type="button" class="grid h-8 w-8 shrink-0 place-items-center rounded-full text-foggy hover:bg-faint" aria-label="Tutup" @click="formOpen = false">
              <X class="h-4 w-4" />
            </button>
          </div>

          <form class="mt-5 space-y-4" @submit.prevent="save">
            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label class="label" for="pg-provider">Provider</label>
                <div class="relative"><CreditCard class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><select id="pg-provider" v-model="draft.provider" class="input !pl-10">
                  <option v-for="option in paymentProviderOptions" :key="option.provider" :value="option.provider">{{ option.provider }}</option>
                </select></div>
              </div>
              <div>
                <label class="label" for="pg-adapter">Adapter</label>
                <div class="relative"><Plug class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><select id="pg-adapter" v-model="draft.adapter" class="input !pl-10">
                  <option v-for="adapter in adapterOptions" :key="adapter" :value="adapter">{{ adapter }}</option>
                </select></div>
              </div>
              <div>
                <label class="label" for="pg-channel">Kanal</label>
                <div class="relative"><Wallet class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><select id="pg-channel" v-model="draft.channel" class="input !pl-10">
                  <option v-for="channel in paymentChannels" :key="channel" :value="channel">{{ channel }}</option>
                </select></div>
              </div>
              <div>
                <label class="label" for="pg-mode">Mode</label>
                <div class="relative"><ShieldCheck class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><select id="pg-mode" v-model="draft.mode" class="input !pl-10">
                  <option value="sandbox">Sandbox</option>
                  <option value="production">Production</option>
                </select></div>
              </div>
              <div>
                <label class="label" for="pg-fee-amount">Biaya tetap (IDR)</label>
                <div class="relative"><Banknote class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input id="pg-fee-amount" v-model.number="draft.feeAmount" type="number" min="0" step="500" class="input !pl-10" /></div>
              </div>
              <div>
                <label class="label" for="pg-fee-percent">Biaya persentase (%)</label>
                <div class="relative"><Percent class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input id="pg-fee-percent" v-model.number="draft.feePercent" type="number" min="0" step="0.1" class="input !pl-10" /></div>
              </div>
            </div>
            <div>
              <label class="label" for="pg-key">API key</label>
              <div class="relative"><KeyRound class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input id="pg-key" v-model="draft.apiKey" class="input !pl-10" placeholder="Kunci dari dashboard provider" /></div>
            </div>
            <label class="flex items-center gap-2 text-[14px] text-hof">
              <input v-model="draft.active" type="checkbox" class="h-4 w-4 accent-hof" />
              Aktifkan gateway ini
            </label>
            <p v-if="error" class="text-[12px] font-medium text-rausch">{{ error }}</p>
            <div class="flex justify-end gap-2 border-t border-bebe pt-4">
              <button class="btn btn-secondary" type="button" @click="formOpen = false">Batal</button>
              <button class="btn btn-primary" type="submit">{{ draft.id ? 'Simpan perubahan' : 'Tambah gateway' }}</button>
            </div>
          </form>
        </section>
      </div>
    </Teleport>
  </div>
</template>
