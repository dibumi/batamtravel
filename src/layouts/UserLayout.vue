<script setup lang="ts">
import AppHeader from '../components/AppHeader.vue'
import { ClipboardList, LayoutDashboard, UserRound, Users } from 'lucide-vue-next'

const links = [
  { name: 'account-home', label: 'Ringkasan', icon: LayoutDashboard },
  { name: 'account-orders', label: 'Pesanan saya', icon: ClipboardList },
  { name: 'account-passengers', label: 'Penumpang tersimpan', icon: Users },
  { name: 'account-profile', label: 'Profil', icon: UserRound },
]
</script>

<template>
  <div class="min-h-screen bg-faint">
    <AppHeader />

    <div class="container-page grid gap-8 py-10 lg:grid-cols-[220px_1fr]">
      <aside>
        <nav class="flex gap-1 overflow-x-auto rounded-[12px] bg-white p-2 lg:flex-col">
          <RouterLink
            v-for="link in links"
            :key="link.name"
            :to="{ name: link.name }"
            class="nav-link flex flex-1 items-center gap-2 whitespace-nowrap lg:flex-none"
            active-class="nav-link-active"
          >
            <component :is="link.icon" class="h-4 w-4 shrink-0" />
            {{ link.label }}
          </RouterLink>
        </nav>
      </aside>
      <RouterView />
    </div>
  </div>
</template>
