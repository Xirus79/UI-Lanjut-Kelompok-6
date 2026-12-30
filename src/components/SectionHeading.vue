<script setup>
defineProps({
  eyebrow: String,
  title: { type: String, required: true },
  description: String,
  align: { type: String, default: 'left' } // left | center
})
</script>

<template>
  <div :class="['flex flex-col gap-3', align === 'center' ? 'items-center text-center' : 'sm:flex-row sm:items-end sm:justify-between']">
    <div :class="align === 'center' ? 'max-w-2xl' : 'max-w-2xl'">
      <p v-if="eyebrow" class="mb-2 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-plum-600 dark:text-gold-400">
        <span class="h-1.5 w-1.5 rounded-full bg-gold-500 dark:bg-gold-400" aria-hidden="true" />
        {{ eyebrow }}
      </p>
      <h2 class="font-display text-2xl font-bold tracking-tight sm:text-3xl">{{ title }}</h2>
      <p v-if="description" class="mt-2 text-sm leading-relaxed muted sm:text-[15px]">{{ description }}</p>
    </div>
    <div v-if="$slots.action" class="shrink-0">
      <slot name="action" />
    </div>
  </div>
</template>
