<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import type { Passenger } from '../../data/mock'
import { formatDate, rupiah } from '../../lib/format'
import { useStore } from '../../lib/store'
import { CalendarDays, CreditCard, IdCard, Mail, Phone, UserRound } from 'lucide-vue-next'

const router = useRouter()
const { state, placeOrder } = useStore()

const cart = state.cart
if (!cart) router.replace({ name: 'home' })

const error = ref('')
const agreed = ref(false)

const selectedSaved = ref<(string | null)[]>([])
const usedSavedIds = computed(() => selectedSaved.value.filter((id): id is string => Boolean(id)))
const initializeSlots = () => {
  if (!cart) return
  cart.saveToAccount = false
  cart.passengers = Array.from({ length: cart.passengerCount }, (_, i) => cart.passengers[i] ?? {
    id: `DRAFT-${i + 1}`, name: '', idNumber: '', birthDate: '', type: 'dewasa' as Passenger['type'],
  })
  selectedSaved.value = cart.passengers.map((p) => state.passengers.find((saved) => saved.idNumber === p.idNumber)?.id ?? null)
}
initializeSlots()

const selectSaved = (index: number, id: string) => {
  selectedSaved.value[index] = id || null
  const saved = state.passengers.find((p) => p.id === id)
  if (saved && cart) cart.passengers[index] = { ...saved }
  else if (cart) cart.passengers[index] = { id: `DRAFT-${index + 1}`, name: '', idNumber: '', birthDate: '', type: 'dewasa' }
  error.value = ''
}

const total = computed(() => (cart ? cart.trip.price * cart.passengerCount : 0))

const submit = () => {
  if (!cart) return
  if (!cart.customerName.trim() || !cart.customerEmail.trim() || !cart.customerPhone.trim()) {
    error.value = 'Lengkapi data pemesan.'
    return
  }
  if (cart.passengers.length !== cart.passengerCount || cart.passengers.some((p) => !p.name.trim() || !p.idNumber.trim())) {
    error.value = `Lengkapi data untuk semua ${cart.passengerCount} penumpang.`
    return
  }
  if (!agreed.value) {
    error.value = 'Setujui kebijakan pemesanan untuk melanjutkan.'
    return
  }
  const order = placeOrder()
  if (order) router.push({ name: 'payment', query: { order: order.id } })
}
</script>

<template>
  <div v-if="cart" class="bg-white pb-12">
    <div class="container-page max-w-[1080px] pt-6">
      <ol class="flex flex-wrap items-center gap-2 text-[12px] font-medium text-foggy">
        <li class="text-hof">Pemesanan</li>
        <li>›</li>
        <li>Pembayaran</li>
        <li>›</li>
        <li>Konfirmasi</li>
      </ol>
      <h1 class="mt-2 text-[28px]/[1.43] font-bold text-hof">Konfirmasi dan pesan</h1>

      <div class="mt-6 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div class="space-y-8">
          <section>
            <h2 class="text-[20px]/[1.2] font-semibold tracking-[-0.009em] text-hof">Data pemesan</h2>
            <div class="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <label class="label" for="cname">Nama lengkap</label>
                <div class="relative"><UserRound class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input id="cname" v-model="cart.customerName" class="input !pl-10" /></div>
              </div>
              <div>
                <label class="label" for="cemail">Email</label>
                <div class="relative"><Mail class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input id="cemail" v-model="cart.customerEmail" type="email" class="input !pl-10" /></div>
              </div>
              <div class="sm:col-span-2">
                <label class="label" for="cphone">Nomor telepon</label>
                <div class="relative"><Phone class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input id="cphone" v-model="cart.customerPhone" class="input !pl-10" placeholder="08xxxxxxxxxx" /></div>
              </div>
            </div>
          </section>

          <section class="border-t border-bebe pt-6">
            <div class="flex items-center justify-between">
              <h2 class="text-[20px]/[1.2] font-semibold tracking-[-0.009em] text-hof">Data penumpang</h2>
              <span class="text-[12px] text-foggy">{{ cart.passengers.length }} penumpang</span>
            </div>

            <div class="mt-3 space-y-4">
              <article v-for="(p, index) in cart.passengers" :key="p.id" class="rounded-[12px] bg-faint p-4">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <h3 class="text-[14px] font-semibold text-hof">Penumpang {{ index + 1 }}</h3>
                  <label class="flex items-center gap-1.5 text-[12px] text-foggy">
                    <IdCard class="h-3.5 w-3.5" /> Pilih tersimpan
                    <select class="input !w-auto !py-1" :value="selectedSaved[index] ?? ''" @change="selectSaved(index, ($event.target as HTMLSelectElement).value)">
                      <option value="">Isi manual</option>
                      <option v-for="saved in state.passengers" :key="saved.id" :value="saved.id" :disabled="usedSavedIds.includes(saved.id) && selectedSaved[index] !== saved.id">{{ saved.name }} · {{ saved.idNumber.slice(-4) }}</option>
                    </select>
                  </label>
                </div>
                <div class="mt-3 grid gap-3 sm:grid-cols-2">
                  <div><label class="label" :for="`pname-${index}`">Nama lengkap</label><div class="relative"><UserRound class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input :id="`pname-${index}`" v-model="p.name" class="input !pl-10" /></div></div>
                  <div><label class="label" :for="`pid-${index}`">Nomor identitas</label><div class="relative"><IdCard class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input :id="`pid-${index}`" v-model="p.idNumber" class="input !pl-10" /></div></div>
                  <div><label class="label" :for="`pbirth-${index}`">Tanggal lahir</label><div class="relative"><CalendarDays class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input :id="`pbirth-${index}`" v-model="p.birthDate" type="date" class="input !pl-10" /></div></div>
                  <div><label class="label" :for="`ptype-${index}`">Kategori</label><select :id="`ptype-${index}`" v-model="p.type" class="input"><option value="dewasa">Dewasa</option><option value="anak">Anak</option></select></div>
                </div>
              </article>
            </div>

          </section>

          <label class="flex items-start gap-2 border-t border-bebe pt-6 text-[14px] text-hof">
            <input v-model="agreed" type="checkbox" class="mt-0.5 h-4 w-4 accent-hof" />
            Saya menyetujui kebijakan pemesanan dan pembatalan Batam Travel.
          </label>

          <p v-if="error" class="rounded-[8px] bg-faint px-4 py-3 text-[14px] font-medium text-rausch">{{ error }}</p>
        </div>

        <aside class="h-fit rounded-[12px] bg-white p-5 shadow-subtle lg:sticky lg:top-[104px]">
          <div class="aspect-[4/3] overflow-hidden rounded-[12px] bg-deco">
            <img :src="cart.trip.images[0]" :alt="cart.trip.title" class="h-full w-full object-cover" />
          </div>
          <p class="mt-3 text-[14px] font-medium text-hof">{{ cart.trip.title }}</p>
          <p class="mt-0.5 text-[12px] text-foggy">{{ formatDate(cart.trip.departure) }} · {{ cart.trip.from }} → {{ cart.trip.to }}</p>
          <dl class="mt-4 space-y-2 border-t border-bebe pt-4 text-[14px]">
            <div class="flex justify-between">
              <dt class="text-foggy">{{ rupiah(cart.trip.price) }} × {{ cart.passengerCount }}</dt>
              <dd class="text-hof">{{ rupiah(total) }}</dd>
            </div>
            <div class="flex justify-between pt-2 text-[16px] font-semibold">
              <dt class="text-hof">Total</dt>
              <dd class="text-hof">{{ rupiah(total) }}</dd>
            </div>
          </dl>
          <button class="btn btn-primary btn-lg btn-block mt-4" type="button" @click="submit">
            <CreditCard class="h-4 w-4" /> Lanjutkan ke pembayaran
          </button>
        </aside>
      </div>
    </div>
  </div>
</template>
