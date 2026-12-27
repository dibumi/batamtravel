<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Briefcase,
  ChevronDown,
  ClipboardList,
  CreditCard,
  ExternalLink,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  RotateCcw,
  Ticket,
  Users,
  X,
} from 'lucide-vue-next'
import ConfirmModal from '../components/ConfirmModal.vue'
import { useStore } from '../lib/store'

const links = [
  { name: 'admin-home', label: 'Ringkasan', icon: LayoutDashboard },
  { name: 'admin-orders', label: 'Pesanan', icon: ClipboardList },
  { name: 'admin-trips', label: 'Tiket & jadwal', icon: Ticket },
  { name: 'admin-customers', label: 'Pelanggan', icon: Users },
  { name: 'admin-payments', label: 'Payment gateway', icon: CreditCard },
  { name: 'admin-projects', label: 'Project', icon: FolderKanban },
  { name: 'admin-employees', label: 'Karyawan', icon: Briefcase },
]

const pageTitles: Record<string, string> = {
  'admin-home': 'Ringkasan',
  'admin-orders': 'Pesanan',
  'admin-order': 'Detail pesanan',
  'admin-trips': 'Tiket & jadwal',
  'admin-trip-new': 'Tiket baru',
  'admin-trip': 'Detail tiket',
  'admin-trip-edit': 'Edit tiket',
  'admin-customers': 'Pelanggan',
  'admin-customer-new': 'Pelanggan baru',
  'admin-customer': 'Detail pelanggan',
  'admin-payments': 'Payment gateway',
  'admin-projects': 'Project',
  'admin-project-new': 'Project baru',
  'admin-project': 'Detail project',
  'admin-project-edit': 'Edit project',
  'admin-employees': 'Karyawan',
  'admin-employee-new': 'Karyawan baru',
  'admin-employee': 'Detail karyawan',
}

const { state, logout, resetDemoData } = useStore()
const route = useRoute()
const router = useRouter()

const drawerOpen = ref(false)
const userOpen = ref(false)
const resetOpen = ref(false)
const userRoot = ref<HTMLElement | null>(null)

const pageTitle = computed(() => pageTitles[String(route.name ?? '')] ?? 'Admin')

// Halaman detail tetap menyalakan menu induknya di sidebar.
const section = computed(() => {
  const name = String(route.name ?? '')
  if (name.startsWith('admin-order')) return 'admin-orders'
  if (name.startsWith('admin-trip')) return 'admin-trips'
  if (name.startsWith('admin-customer')) return 'admin-customers'
  if (name.startsWith('admin-project')) return 'admin-projects'
  if (name.startsWith('admin-employee')) return 'admin-employees'
  return name
})

const firstName = computed(() => state.user?.name.split(' ')[0] ?? '')
const initial = computed(() => state.user?.name.charAt(0) ?? '?')

watch(() => route.fullPath, () => {
  drawerOpen.value = false
  userOpen.value = false
})

const onLogout = () => {
  userOpen.value = false
  logout()
  router.push({ name: 'home' })
}

const onResetDemo = () => {
  resetDemoData()
  resetOpen.value = false
  userOpen.value = false
}

const closeUserMenu = (event: MouseEvent) => {
  if (userRoot.value && !userRoot.value.contains(event.target as Node)) userOpen.value = false
}
const onKeydown = (event: KeyboardEvent) => {
  if (event.key !== 'Escape') return
  drawerOpen.value = false
  userOpen.value = false
}
onMounted(() => {
  document.addEventListener('click', closeUserMenu)
  document.addEventListener('keydown', onKeydown)
})
onUnmounted(() => {
  document.removeEventListener('click', closeUserMenu)
  document.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <div class="flex min-h-screen bg-faint">
    <ConfirmModal
      :open="resetOpen"
      title="Reset data demo?"
      message="Semua perubahan data demo (pesanan, trip, pelanggan, project, task, karyawan) akan dikembalikan ke data awal."
      confirm-label="Reset"
      @cancel="resetOpen = false"
      @confirm="onResetDemo"
    />
    <div v-if="drawerOpen" class="fixed inset-0 z-40 bg-hof/40 lg:hidden" @click="drawerOpen = false" />

    <!-- Sidebar: drawer di mobile, kolom tetap di desktop -->
    <aside
      class="fixed inset-y-0 left-0 z-50 flex w-[280px] max-w-[85vw] flex-col bg-white transition-transform duration-200 lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:w-[248px] lg:max-w-none lg:shrink-0 lg:translate-x-0 lg:border-r lg:border-bebe"
      :class="drawerOpen ? 'translate-x-0' : '-translate-x-full'"
      aria-label="Navigasi admin"
    >
      <div class="flex items-center justify-between px-5 py-5">
        <RouterLink :to="{ name: 'admin-home' }" class="flex items-center gap-2.5" @click="drawerOpen = false">
          <span class="grid h-9 w-9 place-items-center rounded-full bg-hof text-[12px] font-semibold text-white">BT</span>
          <span class="leading-tight">
            <span class="block text-[15px] font-semibold tracking-[-0.01em] text-hof">Batam Travel</span>
            <span class="block text-[11px] font-medium uppercase tracking-[0.08em] text-foggy">Admin</span>
          </span>
        </RouterLink>
        <button
          type="button"
          class="rounded-full p-2 text-foggy hover:bg-faint hover:text-hof lg:hidden"
          aria-label="Tutup menu"
          @click="drawerOpen = false"
        >
          <X class="h-5 w-5" />
        </button>
      </div>

      <nav class="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        <p class="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-grey-500">Menu utama</p>
        <RouterLink
          v-for="link in links"
          :key="link.name"
          :to="{ name: link.name }"
          :aria-current="section === link.name ? 'page' : undefined"
          class="group flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[14px] font-medium transition-colors"
          :class="section === link.name ? 'bg-faint text-hof' : 'text-foggy hover:bg-faint hover:text-hof'"
        >
          <component
            :is="link.icon"
            class="h-4 w-4 shrink-0"
            :class="section === link.name ? 'text-accent' : 'text-grey-500 group-hover:text-hof'"
          />
          {{ link.label }}
        </RouterLink>
      </nav>

      <div class="border-t border-bebe p-3">
        <RouterLink
          :to="{ name: 'home' }"
          class="flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[14px] font-medium text-foggy transition-colors hover:bg-faint hover:text-hof"
        >
          <ExternalLink class="h-4 w-4" />
          Lihat situs publik
        </RouterLink>
      </div>
    </aside>

    <div class="flex min-w-0 flex-1 flex-col">
      <header class="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-bebe bg-white px-4 sm:px-6">
        <button
          type="button"
          class="-ml-1 rounded-full p-2 text-hof hover:bg-faint lg:hidden"
          aria-label="Buka menu"
          @click="drawerOpen = true"
        >
          <Menu class="h-5 w-5" />
        </button>

        <nav aria-label="Breadcrumb" class="min-w-0">
          <ol class="flex items-center gap-1.5 text-[14px]">
            <li>
              <RouterLink :to="{ name: 'admin-home' }" class="text-foggy hover:text-hof">Admin</RouterLink>
            </li>
            <li class="text-grey-500" aria-hidden="true">/</li>
            <li class="truncate font-medium text-hof" aria-current="page">{{ pageTitle }}</li>
          </ol>
        </nav>

        <div ref="userRoot" class="relative ml-auto">
          <button
            type="button"
            class="flex items-center gap-2 rounded-full border border-bebe py-1.5 pl-4 pr-1.5 text-[14px] font-medium text-hof transition-colors hover:border-hof"
            :aria-expanded="userOpen"
            aria-haspopup="menu"
            @click="userOpen = !userOpen"
          >
            <span class="hidden sm:inline">{{ firstName }}</span>
            <span class="grid h-8 w-8 place-items-center rounded-full bg-faint text-[13px] font-semibold text-hof">
              {{ initial }}
            </span>
            <ChevronDown class="h-4 w-4 text-foggy" :class="userOpen ? 'rotate-180' : ''" />
          </button>

          <div
            v-if="userOpen"
            role="menu"
            class="absolute right-0 top-[calc(100%+8px)] w-64 overflow-hidden rounded-[12px] border border-bebe bg-white py-2 shadow-overlay"
          >
            <p class="truncate px-4 pb-2 text-[12px] text-foggy">{{ state.user?.email }}</p>
            <RouterLink
              :to="{ name: 'home' }"
              class="flex items-center gap-2.5 px-4 py-2 text-[14px] text-hof hover:bg-faint"
              role="menuitem"
              @click="userOpen = false"
            >
              <ExternalLink class="h-4 w-4 text-foggy" />
              Ke situs publik
            </RouterLink>
            <div class="mt-1 border-t border-bebe pt-1">
              <button
                type="button"
                class="flex w-full items-center gap-2.5 px-4 py-2 text-left text-[14px] text-hof hover:bg-faint"
                role="menuitem"
                @click="userOpen = false; resetOpen = true"
              >
                <RotateCcw class="h-4 w-4 text-foggy" />
                Reset data demo
              </button>
              <button
                type="button"
                class="flex w-full items-center gap-2.5 px-4 py-2 text-left text-[14px] text-hof hover:bg-faint"
                role="menuitem"
                @click="onLogout"
              >
                <LogOut class="h-4 w-4 text-foggy" />
                Keluar
              </button>
            </div>
          </div>
        </div>
      </header>

      <main class="flex-1 p-4 sm:p-6 lg:p-8">
        <RouterView />
      </main>
    </div>
  </div>
</template>
