<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ChevronDown, ClipboardList, LayoutDashboard, LogOut, Menu, Ticket, UserRound, Users, Home } from 'lucide-vue-next'
import { useStore } from '../lib/store'

const props = withDefaults(defineProps<{ admin?: boolean }>(), { admin: false })

const { state, logout } = useStore()
const router = useRouter()
const open = ref(false)
const root = ref<HTMLElement | null>(null)

const isAdmin = computed(() => state.user?.role === 'admin')

const links = computed(() =>
  props.admin
    ? [
        { to: { name: 'admin-home' }, label: 'Ringkasan' },
        { to: { name: 'admin-orders' }, label: 'Pesanan' },
        { to: { name: 'admin-trips' }, label: 'Tiket & jadwal' },
        { to: { name: 'admin-customers' }, label: 'Pelanggan' },
      ]
    : [
        { to: { name: 'home' }, label: 'Beranda' },
        { to: { name: 'search', query: { type: 'tiket' } }, label: 'Tiket' },
        { to: { name: 'search', query: { type: 'paket' } }, label: 'Paket wisata' },
      ],
)

const accountLinks = computed(() => [
  { to: { name: 'account-home' }, label: 'Ringkasan', icon: Home },
  { to: { name: 'account-orders' }, label: 'Pesanan saya', icon: ClipboardList },
  { to: { name: 'account-passengers' }, label: 'Penumpang tersimpan', icon: Users },
  { to: { name: 'account-profile' }, label: 'Profil', icon: UserRound },
])

const onLogout = () => {
  open.value = false
  logout()
  router.push({ name: 'home' })
}

const close = (event: MouseEvent) => {
  if (root.value && !root.value.contains(event.target as Node)) open.value = false
}
onMounted(() => document.addEventListener('click', close))
onUnmounted(() => document.removeEventListener('click', close))
</script>

<template>
  <header class="sticky top-0 z-30 bg-white">
    <div class="container-page flex h-[80px] items-center justify-between gap-4 border-b border-bebe">
      <RouterLink :to="{ name: 'home' }" class="flex shrink-0 items-center gap-2">
        <template v-if="props.admin">
          <span class="grid h-8 w-8 place-items-center rounded-full bg-hof text-[12px] font-semibold text-white">BT</span>
          <span class="text-[16px] font-medium text-hof">Batam Travel <span class="text-foggy">· Admin</span></span>
        </template>
        <template v-else>
          <svg viewBox="0 0 24 24" class="h-7 w-7 text-rausch" fill="currentColor" aria-hidden="true">
            <path d="M12 2.2c-1.6 0-2.7 1-3.5 2.8L2.6 17.4A4.6 4.6 0 0 0 6.8 24c1.6 0 3-.8 4.1-2.2.6-.7 1-1.4 1.1-1.6.1.2.5.9 1.1 1.6 1.1 1.4 2.5 2.2 4.1 2.2a4.6 4.6 0 0 0 4.2-6.6L15.5 5C14.7 3.2 13.6 2.2 12 2.2Zm0 13.1c-.8-1.1-2.3-3.4-2.3-4.9a2.3 2.3 0 1 1 4.6 0c0 1.5-1.5 3.8-2.3 4.9Z" />
          </svg>
          <span class="text-[22px]/[1.18] font-semibold tracking-[-0.02em] text-hof">Batam Travel</span>
        </template>
      </RouterLink>

      <nav class="hidden items-center gap-6 lg:flex">
        <RouterLink
          v-for="link in links"
          :key="link.label"
          :to="link.to"
          class="text-[14px] font-medium text-foggy hover:text-hof"
          active-class="!text-hof"
        >
          {{ link.label }}
        </RouterLink>
        <RouterLink
          :to="props.admin ? { name: 'home' } : { name: 'admin-home' }"
          class="text-[14px] font-medium text-foggy hover:text-hof"
        >
          {{ props.admin ? 'Lihat situs' : 'Admin' }}
        </RouterLink>
      </nav>

      <div ref="root" class="relative flex items-center gap-2">
        <template v-if="state.user">
          <button
            type="button"
            class="flex items-center gap-2 rounded-full border border-bebe py-1.5 pl-4 pr-1.5 text-[14px] font-medium text-hof transition-colors hover:border-hof"
            :aria-expanded="open"
            aria-haspopup="menu"
            @click="open = !open"
          >
            <span class="hidden sm:inline">{{ state.user.name.split(' ')[0] }}</span>
            <span class="grid h-8 w-8 place-items-center rounded-full bg-faint text-[13px] font-semibold text-hof">
              {{ state.user.name.charAt(0) }}
            </span>
            <ChevronDown class="h-4 w-4 text-foggy" :class="open ? 'rotate-180' : ''" />
          </button>

          <div
            v-if="open"
            role="menu"
            class="absolute right-0 top-[calc(100%+8px)] w-64 overflow-hidden rounded-[12px] border border-bebe bg-white py-2 shadow-overlay"
          >
            <p class="truncate px-4 pb-2 text-[12px] text-foggy">{{ state.user.email }}</p>
            <RouterLink
              v-for="link in (props.admin ? [] : accountLinks)"
              :key="link.label"
              :to="link.to"
              class="flex items-center gap-2.5 px-4 py-2 text-[14px] text-hof hover:bg-faint"
              role="menuitem"
              @click="open = false"
            >
              <component :is="link.icon" class="h-4 w-4 text-foggy" />
              {{ link.label }}
            </RouterLink>
            <RouterLink
              v-if="isAdmin"
              :to="props.admin ? { name: 'home' } : { name: 'admin-home' }"
              class="flex items-center gap-2.5 border-t border-bebe px-4 py-2 text-[14px] font-medium text-hof hover:bg-faint"
              role="menuitem"
              @click="open = false"
            >
              <LayoutDashboard class="h-4 w-4 text-foggy" />
              {{ props.admin ? 'Ke situs publik' : 'Dashboard admin' }}
            </RouterLink>
            <RouterLink
              v-if="props.admin"
              v-for="link in [
                { to: { name: 'admin-orders' }, label: 'Pesanan', icon: ClipboardList },
                { to: { name: 'admin-trips' }, label: 'Tiket & jadwal', icon: Ticket },
                { to: { name: 'admin-customers' }, label: 'Pelanggan', icon: Users },
              ]"
              :key="link.label"
              :to="link.to"
              class="flex items-center gap-2.5 px-4 py-2 text-[14px] text-hof hover:bg-faint"
              role="menuitem"
              @click="open = false"
            >
              <component :is="link.icon" class="h-4 w-4 text-foggy" />
              {{ link.label }}
            </RouterLink>
            <div class="mt-1 border-t border-bebe pt-1">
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
        </template>
        <template v-else>
          <RouterLink :to="{ name: 'login' }" class="text-[14px] font-medium text-hof">Masuk</RouterLink>
          <RouterLink
            :to="{ name: 'login' }"
            class="grid h-10 w-10 place-items-center rounded-full bg-faint text-hof hover:bg-bebe"
            aria-label="Menu"
          >
            <Menu class="h-4 w-4" />
          </RouterLink>
        </template>
      </div>
    </div>
  </header>
</template>
