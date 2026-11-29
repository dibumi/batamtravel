<template>
  <div class="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
    <p class="mt-2 text-[22px]/[1.18] font-medium tracking-[-0.02em] text-hof">404</p>
    <h1 class="mt-2 text-[22px]/[1.18] font-medium tracking-[-0.02em] text-hof">Halaman tidak ditemukan</h1>
    <p class="mt-1 text-[14px] text-foggy">Tautan yang Anda buka tidak tersedia.</p>
    <RouterLink :to="{ name: 'home' }" class="btn btn-primary mt-5">Kembali ke beranda</RouterLink>
  </div>
</template>
