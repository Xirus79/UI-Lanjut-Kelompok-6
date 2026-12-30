<script setup>
defineProps({
  modelValue: { type: String, default: 'All' },
  roles: {
    type: Array,
    default: () => ['All', 'UI/UX', 'Frontend', 'Backend', 'Mobile', 'Data', 'Product', 'System Analyst']
  }
})
const emit = defineEmits(['update:modelValue'])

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
  <div class="flex flex-wrap gap-2" role="group" aria-label="Filter role anggota">
    <button
      v-for="r in roles"
      :key="r"
      type="button"
      :aria-pressed="modelValue === r"
      class="inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition"
      :class="
        modelValue === r
          ? 'border-plum-700 bg-plum-700 text-white shadow-sm dark:border-gold-400 dark:bg-gold-500 dark:text-[#16111D]'
          : 'border-[#191420]/10 bg-white text-[#4A4156] hover:border-plum-400/50 hover:text-plum-800 dark:border-white/10 dark:bg-surface-cardDark dark:text-[#C5BBCF] dark:hover:border-gold-400/40 dark:hover:text-gold-300'
      "
      @click="emit('update:modelValue', r)"
    >
      <svg
        v-if="icons[r]"
        viewBox="0 0 24 24"
        class="h-3.5 w-3.5 shrink-0"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path :d="icons[r]" />
      </svg>
      <span>{{ r === 'All' ? 'Semua Role' : r }}</span>
    </button>
  </div>
</template>
