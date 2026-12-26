<script setup>
defineProps({ modelValue: String })
defineEmits(['update:modelValue'])
const icons = {
  All: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  'UI/UX': 'M4 20l4-1L20 7l-3-3L5 16zM14 7l3 3',
  Frontend: 'M8 7l-5 5 5 5M16 7l5 5-5 5',
  Backend: 'M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01',
  Mobile: 'M7 3h10v18H7zM11 18h2',
  Data: 'M5 20V11M12 20V4M19 20v-6',
  Product: 'M12 3l8 4v10l-8 4-8-4V7zM4 7l8 4 8-4M12 11v10',
  'System Analyst': 'M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4M6 16v-4h12v4'
}
</script>
<template>
  <div class="flex flex-wrap gap-2" role="group" aria-label="Filter role">
    <button v-for="(d, r) in icons" :key="r" :aria-pressed="modelValue === r" :title="r" @click="$emit('update:modelValue', r)"
      class="card flex w-20 flex-col items-center gap-1 p-2 text-xs" :class="modelValue === r && '!bg-li text-sun'">
      <svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path :d="d" /></svg>{{ r }}
    </button>
  </div>
</template>
