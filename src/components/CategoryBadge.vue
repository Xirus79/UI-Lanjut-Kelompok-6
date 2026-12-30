<script setup>
defineProps({
  label: { type: String, required: true },
  accent: { type: String, default: 'plum' } // plum | gold | muted
})
</script>

<template>
  <span
    :class="[
      accent === 'gold' && 'chip-gold',
      accent === 'plum' && 'inline-flex items-center rounded-full border border-plum-700/15 bg-plum-700/[0.08] px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-plum-700 dark:border-plum-400/25 dark:bg-plum-700/35 dark:text-plum-200',
      accent === 'muted' && 'inline-flex items-center rounded-full border border-[#191420]/10 bg-black/[0.03] px-2.5 py-0.5 text-[11px] font-medium text-[#5A5266] dark:border-white/10 dark:bg-white/[0.04] dark:text-[#A89EB6]'
    ]"
  >
    {{ label }}
  </span>
</template>
