<script setup lang="ts">
import AppHeader from '../components/AppHeader.vue'
import { ClipboardList, CreditCard, LayoutDashboard, Ticket, Users } from 'lucide-vue-next'

const links = [
  { name: 'admin-home', label: 'Ringkasan', icon: LayoutDashboard },
  { name: 'admin-orders', label: 'Pesanan', icon: ClipboardList },
  { name: 'admin-trips', label: 'Tiket & jadwal', icon: Ticket },
  { name: 'admin-customers', label: 'Pelanggan', icon: Users },
  { name: 'admin-payments', label: 'Payment gateway', icon: CreditCard },
]
</script>

<template>
  <div class="min-h-screen bg-faint">
    <AppHeader admin />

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
