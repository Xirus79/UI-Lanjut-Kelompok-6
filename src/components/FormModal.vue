<script setup>
import { reactive } from 'vue'
import BaseModal from './BaseModal.vue'

const props = defineProps({
  title: String,
  fields: Array, // [key, label, required, placeholder?]
  initial: Object,
  saving: Boolean
})
const emit = defineEmits(['close', 'save'])
const f = reactive({ ...props.initial })
</script>

<template>
  <BaseModal :title="title" wide @close="emit('close')">
    <form class="max-h-[70vh] space-y-3.5 overflow-y-auto pr-1 text-sm" @submit.prevent="emit('save', { ...f })">
      <label v-for="[key, label, required, placeholder] in fields" :key="key" class="block">
        <span class="text-xs font-semibold muted">{{ label }} {{ required ? '*' : '' }}</span>
        <input
          v-model="f[key]"
          :required="!!required"
          :placeholder="placeholder || ''"
          class="input mt-1"
        />
      </label>

      <div class="sticky bottom-0 flex justify-end gap-2 border-t divider bg-white pt-3 dark:bg-surface-cardDark">
        <button type="button" class="btn-ghost" @click="emit('close')">Batal</button>
        <button type="submit" class="btn-primary" :disabled="saving">
          {{ saving ? 'Menyimpan…' : 'Simpan' }}
        </button>
      </div>
    </form>
  </BaseModal>
</template>
