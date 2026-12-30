<script setup>
defineProps({
  modelValue: { type: [String, Number], default: 'All' },
  label: { type: String, required: true },
  options: { type: Array, required: true } // [{ value, label }] or string[]
})
const emit = defineEmits(['update:modelValue'])

const normalize = opt => (typeof opt === 'object' && opt !== null ? opt : { value: opt, label: opt })
</script>

<template>
  <label class="flex flex-col gap-1.5 text-xs font-medium muted">
    <span v-if="label" class="pl-0.5">{{ label }}</span>
    <div class="relative">
      <select
        :value="modelValue"
        :aria-label="label"
        class="input appearance-none pr-9"
        @change="emit('update:modelValue', $event.target.value)"
      >
        <option v-for="opt in options" :key="normalize(opt).value" :value="normalize(opt).value">
          {{ normalize(opt).label }}
        </option>
      </select>
      <svg
        class="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 muted"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </div>
  </label>
</template>
