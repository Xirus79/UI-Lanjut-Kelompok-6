<script setup>
defineProps({
  modelValue: { type: String, default: '' },
  placeholder: { type: String, default: 'Cari...' },
  label: { type: String, default: 'Pencarian' }
})
const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <div class="relative flex-1">
    <svg
      class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#827990] dark:text-[#7A7088]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
    <input
      :value="modelValue"
      type="search"
      :placeholder="placeholder"
      :aria-label="label"
      class="input pl-10 pr-9"
      @input="emit('update:modelValue', $event.target.value)"
    />
    <button
      v-if="modelValue"
      type="button"
      class="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-xs muted hover:bg-black/5 hover:text-[#191420] dark:hover:bg-white/10 dark:hover:text-white"
      aria-label="Bersihkan pencarian"
      @click="emit('update:modelValue', '')"
    >
      <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
        <path d="M18 6 6 18M6 6l12 12" />
      </svg>
    </button>
  </div>
</template>
