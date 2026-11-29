<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import StatusBadge from '../../components/StatusBadge.vue'
import OrderTimeline from '../../components/OrderTimeline.vue'
import { formatDate, formatTime, rupiah } from '../../lib/format'
import { useStore } from '../../lib/store'
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  CreditCard,
  Download,
  HelpCircle,
  MapPin,
  Printer,
  QrCode,
  ShieldCheck,
  Ticket,
  Users,
} from 'lucide-vue-next'

const route = useRoute()
const { state, orderById } = useStore()
const order = computed(() => orderById(String(route.params.id)))
const trip = computed(() => (order.value ? state.trips.find((t) => t.id === order.value?.tripId) : undefined))

const unitPrice = computed(() => (order.value && order.value.passengers.length ? order.value.total / order.value.passengers.length : 0))
// Demo: biaya layanan 0 supaya total tetap sama dengan yang tersimpan di pesanan.
const fee = 0
const print = () => window.print()

const payMethod = computed(() => {
  if (!order.value) return '—'
  return order.value.status === 'menunggu-pembayaran' ? 'Belum dipilih' : 'Virtual Account · BCA'
})
</script>

<template>
  <div v-if="order" class="space-y-6">
    <RouterLink :to="{ name: 'account-orders' }" class="inline-flex items-center gap-1.5 text-[14px] font-medium text-hof underline underline-offset-2">
      <ArrowLeft class="h-4 w-4" /> Semua pesanan
    </RouterLink>

    <div class="flex flex-wrap items-start justify-between gap-3">
      <div>
        <div class="flex items-center gap-2">
          <h1 class="text-[28px]/[1.43] font-bold text-hof">{{ order.id }}</h1>
          <StatusBadge :status="order.status" />
        </div>
        <p class="mt-1 flex items-center gap-1.5 text-[14px] text-foggy">
          <Clock class="h-3.5 w-3.5" /> Dibuat {{ formatDate(order.createdAt) }} · {{ formatTime(order.createdAt) }}
        </p>
      </div>
      <div class="flex gap-2">
        <button class="btn btn-secondary btn-sm" type="button" @click="print">
          <Printer class="h-3.5 w-3.5" /> Cetak
        </button>
        <button class="btn btn-secondary btn-sm" type="button" disabled title="Demo UI">
          <Download class="h-3.5 w-3.5" /> Unduh tiket
        </button>
      </div>
    </div>

    <div class="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div class="space-y-6">
        <!-- Perjalanan -->
        <section class="overflow-hidden rounded-[12px] bg-white">
          <div class="flex flex-col sm:flex-row">
            <img :src="trip?.images[0]" :alt="order.tripTitle" class="h-40 w-full object-cover sm:h-auto sm:w-48 sm:shrink-0" />
            <div class="min-w-0 flex-1 p-4">
              <p class="chip">{{ order.type === 'tiket' ? 'Tiket feri' : 'Paket wisata' }}</p>
              <h2 class="mt-2 text-[20px]/[1.2] font-semibold tracking-[-0.009em] text-hof">{{ order.tripTitle }}</h2>
              <p class="mt-1 text-[14px] text-foggy">{{ trip?.operator ?? 'Batam Travel' }} · {{ trip?.duration ?? '—' }}</p>

              <dl class="mt-4 grid gap-3 border-t border-bebe pt-4 text-[14px] sm:grid-cols-2">
                <div>
                  <dt class="flex items-center gap-1.5 text-[12px] font-medium text-foggy"><MapPin class="h-3.5 w-3.5" />Rute</dt>
                  <dd class="mt-0.5 font-medium text-hof">{{ order.route }}</dd>
                </div>
                <div>
                  <dt class="flex items-center gap-1.5 text-[12px] font-medium text-foggy"><CalendarDays class="h-3.5 w-3.5" />Keberangkatan</dt>
                  <dd class="mt-0.5 font-medium text-hof">{{ formatDate(order.departure) }}</dd>
                  <dd class="text-[12px] text-foggy">{{ formatTime(order.departure) }} WIB</dd>
                </div>
                <div>
                  <dt class="flex items-center gap-1.5 text-[12px] font-medium text-foggy"><Users class="h-3.5 w-3.5" />Penumpang</dt>
                  <dd class="mt-0.5 font-medium text-hof">{{ order.passengers.length }} orang</dd>
                </div>
                <div>
                  <dt class="flex items-center gap-1.5 text-[12px] font-medium text-foggy"><Ticket class="h-3.5 w-3.5" />Kode produk</dt>
                  <dd class="mt-0.5 font-medium text-hof">{{ order.tripId }}</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        <!-- Status -->
        <section class="rounded-[12px] bg-white p-4">
          <h2 class="text-[20px]/[1.2] font-semibold tracking-[-0.009em] text-hof">Status pesanan</h2>

          <OrderTimeline :history="order.statusHistory ?? []" />
          <RouterLink
            v-if="order.status === 'dibatalkan' || order.status === 'kedaluwarsa'"
            :to="{ name: 'search' }"
            class="mt-1 inline-flex text-[13px] font-medium text-hof underline underline-offset-2"
          >Cari perjalanan lain</RouterLink>
        </section>

        <!-- Penumpang -->
        <section class="rounded-[12px] bg-white">
          <h2 class="flex items-center gap-2 border-b border-bebe px-4 py-3 text-[20px]/[1.2] font-semibold tracking-[-0.009em] text-hof">
            <Users class="h-4 w-4" /> Daftar penumpang
          </h2>
          <ul class="divide-y divide-bebe">
            <li v-for="(p, i) in order.passengers" :key="p.id" class="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <div class="flex items-center gap-3">
                <span class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-faint text-[14px] font-semibold text-hof">
                  {{ i + 1 }}
                </span>
                <div>
                  <p class="text-[14px] font-medium text-hof">{{ p.name }}</p>
                  <p class="text-[12px] text-foggy capitalize">{{ p.type }} · Lahir {{ p.birthDate ? formatDate(p.birthDate) : '—' }}</p>
                </div>
              </div>
              <span class="text-[12px] text-foggy">NIK •••• {{ p.idNumber.slice(-4) }}</span>
            </li>
          </ul>
        </section>
      </div>

      <aside class="h-fit space-y-4 lg:sticky lg:top-[104px]">
        <section class="rounded-[12px] bg-white p-4">
          <h2 class="text-[16px] font-semibold text-hof">Rincian pembayaran</h2>
          <dl class="mt-3 space-y-2 text-[14px]">
            <div class="flex justify-between gap-3">
              <dt class="text-foggy">{{ rupiah(unitPrice) }} × {{ order.passengers.length }} penumpang</dt>
              <dd class="text-hof">{{ rupiah(order.total) }}</dd>
            </div>
            <div class="flex justify-between gap-3">
              <dt class="text-foggy">Biaya layanan</dt>
              <dd class="text-hof">{{ rupiah(fee) }}</dd>
            </div>
            <div class="flex justify-between gap-3 border-t border-bebe pt-2 text-[16px] font-semibold">
              <dt class="text-hof">Total dibayar</dt>
              <dd class="text-hof">{{ rupiah(order.total) }}</dd>
            </div>
          </dl>
          <p class="mt-3 flex items-center gap-1.5 text-[12px] text-foggy">
            <CreditCard class="h-3.5 w-3.5" /> {{ payMethod }}
          </p>
          <RouterLink
            v-if="order.status === 'menunggu-pembayaran'"
            :to="{ name: 'payment', query: { order: order.id } }"
            class="btn btn-primary btn-block mt-4"
          >
            <CreditCard class="h-4 w-4" /> Bayar sekarang
          </RouterLink>
        </section>

        <section class="rounded-[12px] bg-white p-4">
          <h2 class="flex items-center gap-2 text-[16px] font-semibold text-hof"><QrCode class="h-4 w-4" /> Tiket</h2>
          <p class="mt-1 text-[12px] text-foggy">
            Kode tiket dikirim ke email setelah pembayaran terverifikasi.
          </p>
          <div class="mt-3 grid h-28 place-items-center rounded-[8px] border border-dashed border-bebe bg-faint">
            <span class="text-[12px] font-medium text-foggy">
              {{ order.status === 'menunggu-pembayaran' ? 'Menunggu pembayaran' : 'BT-' + order.id.slice(-4) + '-QR' }}
            </span>
          </div>
        </section>

        <section class="rounded-[12px] bg-white p-4">
          <h2 class="text-[16px] font-semibold text-hof">Bantuan</h2>
          <ul class="mt-2 space-y-2 text-[14px]">
            <li>
              <RouterLink :to="{ name: 'account-profile' }" class="flex items-center gap-2 text-hof hover:underline">
                <HelpCircle class="h-3.5 w-3.5 text-foggy" /> Pusat bantuan
              </RouterLink>
            </li>
            <li>
              <RouterLink :to="{ name: 'account-profile' }" class="flex items-center gap-2 text-hof hover:underline">
                <ShieldCheck class="h-3.5 w-3.5 text-foggy" /> Kebijakan pembatalan
              </RouterLink>
            </li>
          </ul>
        </section>
      </aside>
    </div>
  </div>

  <div v-else class="rounded-[12px] bg-white p-6 text-center text-[14px] text-foggy">Pesanan tidak ditemukan.</div>
</template>
