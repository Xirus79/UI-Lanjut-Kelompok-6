<script setup>
defineProps({
  title: { type: String, default: 'Gagal memuat data' },
  message: {
    type: String,
    default: 'Tidak dapat terhubung ke JSON Server. Pastikan terminal API berjalan dengan perintah npm run api di http://localhost:3001.'
  }
})
const emit = defineEmits(['retry'])
</script>

<template>
  <div role="alert" class="card flex flex-col items-center justify-center px-6 py-12 text-center">
    <div class="mb-4 grid h-12 w-12 place-items-center rounded-2xl border border-red-500/20 bg-red-500/10 text-red-500">
      <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 9v4M12 17h.01" />
        <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
      </svg>
    </div>
    <h3 class="font-display text-lg font-bold">{{ title }}</h3>
    <p class="mt-2 max-w-md text-sm muted">{{ message }}</p>
    <button type="button" class="btn-primary mt-5" @click="emit('retry')">
      <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
        <path d="M21 3v5h-5" />
        <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
        <path d="M8 16H3v5" />
      </svg>
      Coba lagi
    </button>
  </div>
</template>
