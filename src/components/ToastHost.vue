<script setup>
import { useToast } from '../composables/useToast'
const { toasts } = useToast()
</script>

<template>
  <div class="pointer-events-none fixed bottom-4 right-4 z-[60] flex flex-col gap-2" aria-live="polite">
    <transition-group name="toast">
      <div v-for="t in toasts" :key="t.id"
        class="pointer-events-auto rounded-md px-4 py-2.5 text-sm font-medium text-white shadow-lg"
        :class="t.type === 'error' ? 'bg-red-600' : 'bg-[#1D2226] dark:bg-li'">
        {{ t.message }}
      </div>
    </transition-group>
  </div>
</template>
