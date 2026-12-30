<script setup>
import SkeletonCard from './SkeletonCard.vue'

defineProps({
  count: { type: Number, default: 3 },
  variant: { type: String, default: 'project' }, // project | member | text
  message: { type: String, default: 'Memuat data dari server...' }
})
</script>

<template>
  <div role="status" aria-live="polite">
    <span class="sr-only">{{ message }}</span>
    <div v-if="variant === 'text'" class="card flex flex-col items-center justify-center gap-3 p-12 text-center">
      <span class="h-7 w-7 animate-spin rounded-full border-2 border-plum-500/30 border-t-plum-700 dark:border-white/20 dark:border-t-gold-400" />
      <p class="text-sm muted">{{ message }}</p>
    </div>
    <div v-else class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <SkeletonCard v-for="n in count" :key="n" :variant="variant" />
    </div>
  </div>
</template>
