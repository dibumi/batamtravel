<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { Trip } from '../../data/mock'
import ConfirmModal from '../../components/ConfirmModal.vue'
import { useStore } from '../../lib/store'
import { ArrowLeft, CalendarDays, Clock3, ImagePlus, ListChecks, MapPin, Package, Sailboat, Save, Star, Tag, Text, Users, Wallet, Trash2 } from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const { state, upsertTrip } = useStore()

const editing = computed(() => Boolean(route.params.id))
const existing = computed(() => state.trips.find((t) => t.id === route.params.id))

const blank = (): Trip => ({
  id: '',
  type: 'tiket',
  title: '',
  from: '',
  to: '',
  operator: '',
  price: 0,
  duration: '',
  departure: '',
  arrival: '',
  rating: 4.5,
  reviews: 0,
  images: [],
  description: '',
  includes: [],
})

// datetime-local needs "YYYY-MM-DDTHH:mm"; structuredClone throws on a reactive proxy.
const cloneTrip = (t: Trip): Trip => ({
  ...t,
  includes: [...t.includes],
  departure: t.departure.slice(0, 16),
  arrival: t.arrival.slice(0, 16),
})
const draft = ref<Trip>(existing.value ? cloneTrip(existing.value) : blank())
const fileInput = ref<HTMLInputElement | null>(null)
const pendingImage = ref<number | null>(null)

// Uploaded files become data URLs so the demo works with no backend.
const onFiles = (event: Event) => {
  const input = event.target as HTMLInputElement
  const files = Array.from(input.files ?? []).filter((f) => f.type.startsWith('image/'))
  files.forEach((file) => {
    const reader = new FileReader()
    reader.onload = () => draft.value.images.push(String(reader.result))
    reader.readAsDataURL(file)
  })
  input.value = ''
}

const removeImage = (index: number) => (pendingImage.value = index)
const confirmRemoveImage = () => {
  if (pendingImage.value !== null) draft.value.images.splice(pendingImage.value, 1)
  pendingImage.value = null
}

const makeCover = (index: number) => {
  const [img] = draft.value.images.splice(index, 1)
  draft.value.images.unshift(img)
}
const includesText = ref(existing.value?.includes.join('\n') ?? '')
const error = ref('')

const save = () => {
  const d = draft.value
  if (!d.title.trim() || !d.from.trim() || !d.to.trim() || !d.price || !d.departure) {
    error.value = 'Judul, rute, harga, dan tanggal berangkat wajib diisi.'
    return
  }
  if (!d.images.length) {
    error.value = 'Unggah minimal satu foto produk.'
    return
  }
  const id = d.id || `TRP-${Date.now()}`
  upsertTrip({
    ...d,
    id,
    price: Number(d.price),
    rating: Number(d.rating) || 0,
    includes: includesText.value.split('\n').map((s) => s.trim()).filter(Boolean),
  })
  router.push({ name: 'admin-trip', params: { id } })
}
</script>

<template>
  <div class="max-w-3xl space-y-6">
    <ConfirmModal :open="pendingImage !== null" title="Hapus foto?" message="Foto ini akan dihapus dari produk. Perubahan berlaku setelah produk disimpan." @cancel="pendingImage = null" @confirm="confirmRemoveImage" />
    <RouterLink :to="{ name: 'admin-trips' }" class="inline-flex items-center gap-1.5 text-[14px] font-medium text-hof underline underline-offset-2">
      <ArrowLeft class="h-4 w-4" /> Tiket &amp; jadwal
    </RouterLink>

    <div>
      <h1 class="text-[28px]/[1.43] font-bold text-hof">{{ editing ? 'Edit produk' : 'Tambah produk' }}</h1>
      <p class="mt-1 text-[14px] text-foggy">Produk ini langsung tampil di situs publik.</p>
    </div>

    <form class="space-y-4 rounded-[12px] bg-white p-5" @submit.prevent="save">
      <div class="grid gap-3 sm:grid-cols-2">
        <div>
          <label class="label" for="ttype">Jenis</label>
          <div class="relative"><Package class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><select id="ttype" v-model="draft.type" class="input !pl-10">
            <option value="tiket">Tiket</option>
            <option value="paket">Paket wisata</option>
          </select></div>
        </div>
        <div>
          <label class="label" for="tprice">Harga (Rp)</label>
          <div class="relative"><Wallet class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input id="tprice" v-model.number="draft.price" type="number" min="0" class="input !pl-10" /></div>
        </div>
      </div>

      <div>
        <label class="label" for="ttitle">Judul</label>
        <div class="relative"><Tag class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input id="ttitle" v-model="draft.title" class="input !pl-10" /></div>
      </div>

      <div class="grid gap-3 sm:grid-cols-2">
        <div>
          <label class="label" for="tfrom">Dari</label>
          <div class="relative"><MapPin class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input id="tfrom" v-model="draft.from" class="input !pl-10" /></div>
        </div>
        <div>
          <label class="label" for="tto">Ke</label>
          <div class="relative"><MapPin class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input id="tto" v-model="draft.to" class="input !pl-10" /></div>
        </div>
      </div>

      <div class="grid gap-3 sm:grid-cols-2">
        <div>
          <label class="label" for="top">Operator</label>
          <div class="relative"><Sailboat class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input id="top" v-model="draft.operator" class="input !pl-10" /></div>
        </div>
        <div>
          <label class="label" for="tdur">Durasi</label>
          <div class="relative"><Clock3 class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input id="tdur" v-model="draft.duration" class="input !pl-10" placeholder="1 jam 10 menit" /></div>
        </div>
      </div>

      <div class="grid gap-3 sm:grid-cols-2">
        <div>
          <label class="label" for="tdep">Berangkat</label>
          <div class="relative"><CalendarDays class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input id="tdep" v-model="draft.departure" type="datetime-local" class="input !pl-10" /></div>
        </div>
        <div>
          <label class="label" for="tarr">Tiba</label>
          <div class="relative"><CalendarDays class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input id="tarr" v-model="draft.arrival" type="datetime-local" class="input !pl-10" /></div>
        </div>
      </div>

      <div class="grid gap-3 sm:grid-cols-2">
        <div>
          <label class="label" for="trating">Rating</label>
          <div class="relative"><Star class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input id="trating" v-model.number="draft.rating" type="number" step="0.1" min="0" max="5" class="input !pl-10" /></div>
        </div>
        <div>
          <label class="label" for="treviews">Jumlah ulasan</label>
          <div class="relative"><Users class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input id="treviews" v-model.number="draft.reviews" type="number" min="0" class="input !pl-10" /></div>
        </div>
      </div>

      <div>
        <label class="label" for="timg">Foto produk</label>
        <input
          id="timg"
          ref="fileInput"
          type="file"
          accept="image/*"
          multiple
          class="hidden"
          @change="onFiles"
        />
        <button
          type="button"
          class="flex w-full flex-col items-center justify-center gap-1 rounded-[8px] border border-dashed border-bebe bg-faint px-4 py-6 text-[14px] font-medium text-hof transition-colors hover:border-hof"
          @click="fileInput?.click()"
        >
          <ImagePlus class="h-5 w-5" />
          Unggah foto
          <span class="text-[12px] font-normal text-foggy">Bisa pilih beberapa sekaligus (JPG/PNG)</span>
        </button>

        <div v-if="draft.images.length" class="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
          <div v-for="(src, i) in draft.images" :key="i" class="group relative">
            <img :src="src" :alt="`Foto ${i + 1}`" class="aspect-square w-full rounded-[8px] bg-deco object-cover" />
            <span v-if="i === 0" class="absolute left-1 top-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-hof">
              Sampul
            </span>
            <div class="absolute bottom-1 right-1 flex gap-1">
              <button
                v-if="i > 0"
                type="button"
                class="grid h-6 w-6 place-items-center rounded-full bg-white text-hof shadow-subtle"
                aria-label="Jadikan sampul"
                @click="makeCover(i)"
              >
                <Star class="h-3 w-3" />
              </button>
              <button
                type="button"
                class="grid h-6 w-6 place-items-center rounded-full bg-white text-rausch shadow-subtle"
                aria-label="Hapus foto"
                @click="removeImage(i)"
              >
                <Trash2 class="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div>
        <label class="label" for="tdesc">Deskripsi</label>
        <div class="relative"><Text class="pointer-events-none absolute left-3 top-3 h-4 w-4 text-foggy" /><textarea id="tdesc" v-model="draft.description" rows="3" class="input !pl-10"></textarea></div>
      </div>

      <div>
        <label class="label" for="tinc">Fasilitas (satu per baris)</label>
        <div class="relative"><ListChecks class="pointer-events-none absolute left-3 top-3 h-4 w-4 text-foggy" /><textarea id="tinc" v-model="includesText" rows="4" class="input !pl-10"></textarea></div>
      </div>

      <p v-if="error" class="text-[12px] font-medium text-rausch">{{ error }}</p>

      <div class="flex justify-end gap-2 border-t border-bebe pt-4">
        <RouterLink :to="{ name: 'admin-trips' }" class="btn btn-secondary">Batal</RouterLink>
        <button class="btn btn-primary" type="submit">
          <Save class="h-4 w-4" /> Simpan
        </button>
      </div>
    </form>
  </div>
</template>
