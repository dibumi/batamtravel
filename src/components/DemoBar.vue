<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStore } from '../lib/store'

const router = useRouter()
const route = useRoute()
const { state, login } = useStore()

const area = computed<'publik' | 'akun' | 'admin'>(() => {
  if (route.path.startsWith('/admin')) return 'admin'
  if (route.path.startsWith('/account')) return 'akun'
  return 'publik'
})

const go = (option: 'publik' | 'akun' | 'admin') => {
  if (option === 'publik') return router.push({ name: 'home' })
  if (option === 'akun') {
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
          :aria-current="area === option ? 'page' : undefined"
          @click="go(option)"
        >
          {{ option }}
        </button>
      </div>
    </div>
  </div>
</template>
