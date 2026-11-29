<script setup lang="ts">
import { useStore } from '../../lib/store'
import { Mail, Phone, ShieldCheck, UserRound } from 'lucide-vue-next'

const { state } = useStore()
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-[28px]/[1.43] font-bold text-hof">Profil</h1>
      <p class="mt-1 text-[14px] text-foggy">Informasi akun yang terhubung dengan Google.</p>
    </div>

    <section class="max-w-lg rounded-[12px] bg-white p-5">
      <div class="flex items-center gap-3">
        <span class="grid h-12 w-12 place-items-center rounded-full bg-faint text-[18px] font-semibold text-hof">
          {{ state.user?.name.charAt(0) ?? 'U' }}
        </span>
        <div>
          <p class="text-[16px] font-medium text-hof">{{ state.user?.name ?? 'Pelanggan' }}</p>
          <p class="text-[14px] text-foggy">{{ state.user?.email ?? 'Belum masuk' }}</p>
        </div>
      </div>

      <div class="mt-6 space-y-4">
        <div>
          <label class="label" for="pn">Nama</label>
          <div class="relative"><UserRound class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input id="pn" class="input !pl-10" :value="state.user?.name" readonly /></div>
        </div>
        <div>
          <label class="label" for="pe">Email</label>
          <div class="relative"><Mail class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input id="pe" class="input !pl-10" :value="state.user?.email" readonly /></div>
        </div>
        <div>
          <label class="label" for="pp">Nomor HP</label>
          <div class="relative"><Phone class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foggy" /><input id="pp" class="input !pl-10" :value="state.user?.phone" readonly /></div>
        </div>
        <p class="flex items-center gap-1.5 text-[12px] text-foggy"><ShieldCheck class="h-3.5 w-3.5" />Data profil dikelola oleh penyedia login Google.</p>
      </div>
    </section>
  </div>
</template>
