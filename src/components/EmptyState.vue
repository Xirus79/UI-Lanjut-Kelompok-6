<script setup>
defineProps({
  title: { type: String, default: 'Belum ada data' },
  message: { type: String, default: 'Data yang kamu cari belum tersedia atau tidak sesuai filter yang aktif.' },
  actionLabel: { type: String, default: '' }
})
const emit = defineEmits(['action'])
</script>

<template>
  <div class="card flex flex-col items-center justify-center px-6 py-12 text-center">
    <div class="mb-4 grid h-12 w-12 place-items-center rounded-2xl border divider bg-plum-700/[0.06] text-plum-600 dark:bg-white/[0.04] dark:text-gold-400">
      <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="11" cy="11" r="7" />
        <path d="m21 21-4.35-4.35" />
        <path d="M8.5 11h5" />
      </svg>
    </div>
    <h3 class="font-display text-lg font-bold">{{ title }}</h3>
    <p class="mt-1.5 max-w-md text-sm muted">{{ message }}</p>
    <slot name="action">
      <button v-if="actionLabel" type="button" class="btn-outline mt-5" @click="emit('action')">
        {{ actionLabel }}
      </button>
    </slot>
  </div>
</template>
