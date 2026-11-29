<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { useStore } from '../../lib/store'
import { ArrowLeft, ShieldCheck } from 'lucide-vue-next'

const router = useRouter()
const route = useRoute()
const { login } = useStore()

const onGoogleLogin = () => {
  login()
  // Kembali ke halaman yang tadi diminta (mis. checkout), bukan selalu ke ringkasan.
  const redirect = String(route.query.redirect ?? '')
  const safe = redirect.startsWith('/') && !redirect.startsWith('//')
  router.push(safe ? redirect : { name: 'account-home' })
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-faint px-4 py-10">
    <div class="w-full max-w-[440px]">
      <RouterLink :to="{ name: 'home' }" class="mb-6 flex items-center justify-center gap-2">
        <svg viewBox="0 0 24 24" class="h-7 w-7 text-rausch" fill="currentColor" aria-hidden="true">
          <path d="M12 2.2c-1.6 0-2.7 1-3.5 2.8L2.6 17.4A4.6 4.6 0 0 0 6.8 24c1.6 0 3-.8 4.1-2.2.6-.7 1-1.4 1.1-1.6.1.2.5.9 1.1 1.6 1.1 1.4 2.5 2.2 4.1 2.2a4.6 4.6 0 0 0 4.2-6.6L15.5 5C14.7 3.2 13.6 2.2 12 2.2Zm0 13.1c-.8-1.1-2.3-3.4-2.3-4.9a2.3 2.3 0 1 1 4.6 0c0 1.5-1.5 3.8-2.3 4.9Z" />
        </svg>
        <span class="text-[22px]/[1.18] font-semibold tracking-[-0.02em] text-hof">Batam Travel</span>
      </RouterLink>

      <div class="rounded-[12px] bg-white p-6 text-center shadow-subtle">
        <h1 class="text-[22px]/[1.18] font-medium tracking-[-0.02em] text-hof">Masuk atau daftar</h1>
        <p class="mt-2 text-[14px] text-foggy">Kelola perjalanan dan penumpang Anda dalam satu akun.</p>

        <button class="btn btn-secondary btn-lg btn-block mt-6" type="button" @click="onGoogleLogin">
          <svg viewBox="0 0 24 24" class="h-5 w-5" aria-hidden="true">
            <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.7v3h3.9c2.3-2.1 3.5-5.2 3.5-8.9Z" />
            <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.9-3a7.2 7.2 0 0 1-10.7-3.8H1.3v3.1A12 12 0 0 0 12 24Z" />
            <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8l4-3.1Z" />
            <path fill="#EA4335" d="M12 4.8c1.8 0 3.4.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1A7.2 7.2 0 0 1 12 4.8Z" />
          </svg>
          Lanjutkan dengan Google
        </button>

        <p class="mt-5 flex items-center justify-center gap-1.5 text-[12px] text-foggy">
          <ShieldCheck class="h-3.5 w-3.5" />
          Dengan masuk, Anda menyetujui syarat layanan dan kebijakan privasi.
        </p>
      </div>

      <RouterLink :to="{ name: 'home' }" class="mt-6 inline-flex w-full items-center justify-center gap-1.5 text-[14px] font-medium text-hof underline underline-offset-2">
        <ArrowLeft class="h-4 w-4" /> Kembali ke beranda
      </RouterLink>
    </div>
  </div>
</template>
