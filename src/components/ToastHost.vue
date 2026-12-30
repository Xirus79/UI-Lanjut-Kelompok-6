<script setup>
import { useToast } from '../composables/useToast'
const { toasts, dismiss } = useToast()
</script>

<template>
  <div class="pointer-events-none fixed bottom-5 right-5 z-[60] flex max-w-sm flex-col gap-2" aria-live="polite">
    <transition-group name="toast">
      <div
        v-for="t in toasts"
        :key="t.id"
        class="pointer-events-auto flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg backdrop-blur-md"
        :class="
          t.type === 'error'
            ? 'border-red-500/30 bg-red-600/95 text-white'
            : 'border-white/10 bg-[#1A1322]/95 text-white dark:border-gold-400/25'
        "
      >
        <span
          class="h-2 w-2 shrink-0 rounded-full"
          :class="t.type === 'error' ? 'bg-white' : 'bg-gold-400'"
          aria-hidden="true"
        />
        <span class="flex-1">{{ t.message }}</span>
        <button
          type="button"
          class="rounded p-0.5 opacity-70 transition hover:opacity-100"
          aria-label="Tutup notifikasi"
          @click="dismiss(t.id)"
        >
          <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
    </transition-group>
  </div>
</template>
