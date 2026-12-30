<script setup>
import { onMounted, onUnmounted } from 'vue'
defineProps({ title: String, wide: Boolean, size: { type: String, default: '' } })
const emit = defineEmits(['close'])
const onKey = e => e.key === 'Escape' && emit('close')
onMounted(() => {
  window.addEventListener('keydown', onKey)
  document.body.style.overflow = 'hidden'
})
onUnmounted(() => {
  window.removeEventListener('keydown', onKey)
  document.body.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <transition name="modal">
      <div
        class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/65 p-4 backdrop-blur-sm"
        @click.self="emit('close')"
      >
        <div
          class="modal-panel card my-auto w-full overflow-hidden shadow-2xl"
          :class="size === 'xl' ? 'max-w-3xl' : wide ? 'max-w-2xl' : 'max-w-md'"
          role="dialog"
          aria-modal="true"
          :aria-label="title"
        >
          <div class="flex items-center justify-between border-b divider px-5 py-4">
            <h2 class="font-display text-lg font-bold">{{ title }}</h2>
            <button
              type="button"
              class="btn-ghost !rounded-lg !p-1.5"
              aria-label="Tutup modal"
              @click="emit('close')"
            >
              <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div class="p-5"><slot /></div>
        </div>
      </div>
    </transition>
  </Teleport>
</template>
