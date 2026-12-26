<script setup>
import { onMounted, onUnmounted } from 'vue'
defineProps({ title: String, wide: Boolean })
const emit = defineEmits(['close'])
const onKey = e => e.key === 'Escape' && emit('close')
onMounted(() => { window.addEventListener('keydown', onKey); document.body.style.overflow = 'hidden' })
onUnmounted(() => { window.removeEventListener('keydown', onKey); document.body.style.overflow = '' })
</script>

<template>
  <Teleport to="body">
    <div class="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/50 p-4" @click.self="emit('close')">
      <div class="modal-panel card w-full" :class="wide ? 'max-w-2xl' : 'max-w-md'" role="dialog" aria-modal="true">
        <div class="flex items-center justify-between border-b border-black/10 px-5 py-3 dark:border-white/10">
          <h2 class="text-lg font-semibold">{{ title }}</h2>
          <button class="btn-ghost !px-2.5" @click="emit('close')" aria-label="Tutup">✕</button>
        </div>
        <div class="p-5"><slot /></div>
      </div>
    </div>
  </Teleport>
</template>
