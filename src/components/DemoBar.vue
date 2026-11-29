<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from '../lib/store'

const router = useRouter()
const { state, login } = useStore()
const area = ref<'publik' | 'akun' | 'admin'>('publik')
const isLoggedIn = computed(() => Boolean(state.user))

const go = () => {
  if (area.value === 'publik') return router.push({ name: 'home' })
  if (area.value === 'akun') {
    if (!state.user) login('user')
    return router.push({ name: 'account-home' })
  }
  login('admin')
  router.push({ name: 'admin-home' })
}
</script>

<template>
  <div class="bg-hof text-white">
    <div class="container-page flex flex-wrap items-center gap-3 py-2">
      <span class="text-[12px] font-medium text-grey-500">Demo UI</span>
      <div class="flex flex-1 gap-1">
        <button
          v-for="option in (['publik', 'akun', 'admin'] as const)"
          :key="option"
          type="button"
          class="rounded-full px-3 py-1 text-[12px] font-medium capitalize transition-colors"
          :class="area === option ? 'bg-white text-hof' : 'text-grey-500 hover:text-white'"
          @click="area = option"
        >
          {{ option }}
        </button>
      </div>
      <button class="rounded-full bg-rausch px-3 py-1 text-[12px] font-semibold text-white hover:bg-rausch-600" type="button" @click="go">
        {{ area === 'publik' ? 'Buka' : area === 'akun' ? (isLoggedIn ? 'Buka akun' : 'Masuk & buka') : 'Buka admin demo' }}
      </button>
    </div>
  </div>
</template>
