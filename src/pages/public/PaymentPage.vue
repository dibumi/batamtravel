<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { formatDate, rupiah } from '../../lib/format'
import { useStore } from '../../lib/store'
import ConfirmModal from '../../components/ConfirmModal.vue'
import { ArrowLeft, Banknote, CalendarDays, CheckCircle2, Copy, CreditCard, IdCard, Lock, QrCode, Timer, XCircle } from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const { state, setOrderStatus } = useStore()
const orderId = computed(() => String(route.query.order ?? state.lastOrderId ?? ''))

// The order being paid: the one from checkout, or the one opened from the order list.
const order = computed(() =>
  state.orders.find((o) => o.id === orderId.value && o.status === 'menunggu-pembayaran'),
)

const methods = [
  { id: 'va', label: 'Virtual Account', detail: 'Transfer melalui bank pilihan' },
  { id: 'qris', label: 'QRIS', detail: 'Bayar dengan aplikasi pembayaran' },
  { id: 'card', label: 'Kartu debit/kredit', detail: 'Visa · Mastercard' },
]
const method = ref(state.paymentMethod)
const showInstruction = ref(false)
const confirmingCancel = ref(false)
const copied = ref(false)

const vaNumber = '1234567890123456'
const copyVa = async () => {
  try {
    await navigator.clipboard.writeText(vaNumber)
    copied.value = true
    setTimeout(() => (copied.value = false), 1500)
  } catch {
    copied.value = false
  }
}

const seconds = ref(14 * 60 + 32)
const timer = setInterval(() => {
  if (seconds.value > 0) seconds.value--
  else clearInterval(timer)
}, 1000)
onUnmounted(() => clearInterval(timer))

const countdown = computed(() => {
  const m = Math.floor(seconds.value / 60)
  const s = seconds.value % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
})

const paid = () => {
  const current = order.value
  if (!current) return
  // Read the id first: paying changes the status, which clears the `order` computed.
  setOrderStatus(current.id, 'dibayar')
  router.push({ name: 'success', params: { orderId: current.id } })
}

const cancel = () => {
  confirmingCancel.value = true
}
const confirmCancel = () => {
  confirmingCancel.value = false
  if (order.value) setOrderStatus(order.value.id, 'dibatalkan')
  router.push({ name: 'home' })
}
</script>

<template>
  <div class="bg-white pb-12">
    <ConfirmModal :open="confirmingCancel" title="Batalkan pesanan?" message="Pesanan ini tidak dapat dilanjutkan setelah dibatalkan." confirm-label="Ya, batalkan" @cancel="confirmingCancel = false" @confirm="confirmCancel" />
    <div class="container-page max-w-[1080px] pt-6">
      <ol class="flex flex-wrap items-center gap-2 text-[12px] font-medium text-foggy">
        <li>Pemesanan</li>
        <li>›</li>
        <li class="text-hof">Pembayaran</li>
        <li>›</li>
        <li>Konfirmasi</li>
      </ol>

      <template v-if="order">
        <RouterLink :to="{ name: 'checkout' }" class="mt-2 inline-flex items-center gap-1.5 text-[14px] font-medium text-hof underline underline-offset-2">
          <ArrowLeft class="h-4 w-4" /> Kembali ke checkout
        </RouterLink>
        <h1 class="mt-2 text-[28px]/[1.43] font-bold text-hof">Selesaikan pembayaran Anda</h1>
        <p class="mt-1 flex items-center gap-1.5 text-[14px] text-foggy">
          <Timer class="h-4 w-4 text-rausch" />
          Selesaikan dalam <span class="font-semibold text-rausch">{{ countdown }}</span> menit
        </p>

        <div class="mt-6 grid gap-8 lg:grid-cols-[1fr_340px]">
          <div>
            <template v-if="!showInstruction">
              <h2 class="text-[20px]/[1.2] font-semibold tracking-[-0.009em] text-hof">Pilih metode pembayaran</h2>
              <div class="mt-3 overflow-hidden rounded-[12px] border border-bebe">
                <label
                  v-for="m in methods"
                  :key="m.id"
                  class="flex cursor-pointer items-start gap-3 border-b border-bebe p-4 last:border-b-0 transition-colors"
                  :class="method === m.id ? 'bg-faint' : 'hover:bg-faint'"
                >
                  <input v-model="method" type="radio" name="method" :value="m.id" class="mt-1 accent-hof" />
                  <component :is="m.id === 'va' ? Banknote : m.id === 'qris' ? QrCode : CreditCard" class="mt-0.5 h-4 w-4 text-foggy" />
                  <span>
                    <span class="block text-[16px] font-medium text-hof">{{ m.label }}</span>
                    <span class="block text-[14px] text-foggy">{{ m.detail }}</span>
                  </span>
                </label>
              </div>
              <button class="btn btn-primary btn-lg btn-block mt-4" type="button" @click="showInstruction = true">
                <Lock class="h-4 w-4" /> Lanjutkan pembayaran · {{ rupiah(order.total) }}
              </button>
              <p class="mt-4 flex items-center justify-center gap-1.5 text-[12px] text-foggy">
                <Lock class="h-3.5 w-3.5" /> Pembayaran aman · Data terlindungi
              </p>
            </template>

            <template v-else>
              <div class="flex items-center justify-between">
                <h2 class="text-[20px]/[1.2] font-semibold tracking-[-0.009em] text-hof">Menunggu pembayaran</h2>
                <span class="badge"><span class="h-1.5 w-1.5 rounded-full bg-rausch" />{{ countdown }}</span>
              </div>

              <div v-if="method === 'va'" class="mt-4 rounded-[12px] border border-bebe p-4">
                <p class="text-[12px] font-medium text-foggy">BANK BCA · Virtual Account</p>
                <div class="mt-1 flex items-center justify-between gap-3">
                  <p class="text-[22px]/[1.18] font-semibold tracking-[0.02em] text-hof">{{ vaNumber }}</p>
                  <button class="btn btn-secondary btn-sm" type="button" @click="copyVa">
                    <Copy class="h-3.5 w-3.5" /> {{ copied ? 'Tersalin' : 'Salin' }}
                  </button>
                </div>
                <p class="mt-1 text-[12px] text-foggy">Atas nama: Batam Travel</p>
              </div>

              <div v-else-if="method === 'qris'" class="mt-4 grid place-items-center rounded-[12px] border border-bebe p-6">
                <div class="grid h-40 w-40 place-items-center rounded-[8px] bg-faint text-[12px] text-foggy">QRIS</div>
                <p class="mt-3 text-[12px] text-foggy">Pindai kode dengan aplikasi pembayaran Anda.</p>
              </div>

              <div v-else class="mt-4 grid gap-3 rounded-[12px] border border-bebe p-4 sm:grid-cols-2">
                <div class="relative sm:col-span-2"><CreditCard class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input class="input !pl-10" placeholder="Nomor kartu" /></div>
                <div class="relative"><CalendarDays class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input class="input !pl-10" placeholder="MM / YY" /></div>
                <div class="relative"><IdCard class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input class="input !pl-10" placeholder="CVV" /></div>
              </div>

              <div class="mt-4 flex items-center justify-between border-t border-bebe pt-4">
                <span class="text-[14px] text-foggy">Total pembayaran</span>
                <span class="text-[22px]/[1.18] font-semibold tracking-[-0.02em] text-hof">{{ rupiah(order.total) }}</span>
              </div>

              <ol class="mt-4 list-decimal space-y-1 pl-5 text-[14px] text-foggy">
                <li>Buka aplikasi atau ATM bank.</li>
                <li>Pilih transfer {{ method === 'va' ? 'Virtual Account' : 'sesuai metode' }}.</li>
                <li>Masukkan nomor di atas dan periksa total pembayaran.</li>
              </ol>

              <div class="mt-5 flex flex-wrap gap-3">
                <button class="btn btn-primary" type="button" @click="paid">
                  <CheckCircle2 class="h-4 w-4" /> Saya sudah membayar
                </button>
                <button class="btn btn-secondary" type="button" @click="cancel">
                  <XCircle class="h-4 w-4" /> Batalkan pesanan
                </button>
              </div>
            </template>
          </div>

          <aside class="h-fit rounded-[12px] bg-white p-5 shadow-subtle lg:sticky lg:top-[104px]">
            <h2 class="text-[16px] font-semibold text-hof">Ringkasan pesanan</h2>
            <p class="mt-3 text-[14px] font-medium text-hof">{{ order.tripTitle }}</p>
            <p class="mt-0.5 text-[12px] text-foggy">{{ formatDate(order.departure) }} · {{ order.passengers.length }} orang</p>
            <dl class="mt-4 space-y-2 border-t border-bebe pt-4 text-[14px]">
              <div class="flex justify-between">
                <dt class="text-foggy">Nomor pesanan</dt>
                <dd class="font-medium text-hof">{{ order.id }}</dd>
              </div>
              <div class="flex justify-between">
                <dt class="text-foggy">Status</dt>
                <dd><span class="badge"><span class="h-1.5 w-1.5 rounded-full bg-rausch" />Menunggu pembayaran</span></dd>
              </div>
              <div class="flex justify-between border-t border-bebe pt-3 text-[16px] font-semibold">
                <dt class="text-hof">Total</dt>
                <dd class="text-hof">{{ rupiah(order.total) }}</dd>
              </div>
            </dl>
          </aside>
        </div>
      </template>

      <div v-else class="mt-8 rounded-[12px] bg-faint p-6 text-center">
        <p class="text-[14px] font-medium text-hof">Tidak ada pesanan yang menunggu pembayaran.</p>
        <RouterLink :to="{ name: 'search' }" class="btn btn-primary mt-4">Cari perjalanan</RouterLink>
      </div>
    </div>
  </div>
</template>
