<script setup lang="ts">
import AppHeader from '../components/AppHeader.vue'
</script>

<template>
  <div class="flex min-h-screen flex-col bg-faint">
    <AppHeader />

    <main class="flex-1">
      <RouterView />
    </main>

    <footer id="bantuan" class="border-t border-bebe bg-faint">
      <div class="container-page grid gap-8 py-12 text-[14px] sm:grid-cols-3">
        <div>
          <p class="font-semibold text-hof">Dukungan</p>
          <div class="mt-3 flex flex-col gap-3 text-foggy">
            <RouterLink :to="{ name: 'home', hash: '#bantuan' }" class="hover:text-hof">Pusat bantuan</RouterLink>
            <RouterLink :to="{ name: 'account-profile' }" class="hover:text-hof">Syarat &amp; ketentuan</RouterLink>
            <RouterLink :to="{ name: 'account-profile' }" class="hover:text-hof">Kebijakan privasi</RouterLink>
          </div>
        </div>
        <div>
          <p class="font-semibold text-hof">Batam Travel</p>
          <div class="mt-3 flex flex-col gap-3 text-foggy">
            <RouterLink :to="{ name: 'home' }" class="hover:text-hof">Tentang kami</RouterLink>
            <RouterLink :to="{ name: 'search', query: { type: 'tiket' } }" class="hover:text-hof">Tiket feri</RouterLink>
            <RouterLink :to="{ name: 'search', query: { type: 'paket' } }" class="hover:text-hof">Paket wisata</RouterLink>
          </div>
        </div>
        <div>
          <p class="font-semibold text-hof">Kontak</p>
          <div class="mt-3 flex flex-col gap-3 text-foggy">
            <span>hello@batamtravel.test</span>
            <span>+62 778 000 000</span>
          </div>
        </div>
      </div>
      <div class="container-page flex flex-wrap items-center justify-between gap-3 border-t border-bebe py-4 text-[14px] text-foggy">
        <span>© 2026 Batam Travel · Prototipe UI</span>
        <div class="flex items-center gap-4">
          <span class="flex items-center gap-1.5 font-medium text-hof">
            <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h18M12 3c3 3 3 15 0 18-3-3-3-15 0-18Z" />
            </svg>
            Bahasa Indonesia (ID)
          </span>
          <span class="font-medium text-hof">Rp IDR</span>
        </div>
      </div>
    </footer>
  </div>
</template>
