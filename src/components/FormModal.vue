<script setup>
import { ref, reactive } from 'vue'
import BaseModal from './BaseModal.vue'
import { isValidHttpUrl } from '../logic'

const props = defineProps({
  title: String,
  fields: Array, // [key, label, required, placeholder?, type?]
  initial: Object,
  saving: Boolean
})
const emit = defineEmits(['close', 'save'])
const f = reactive({ ...props.initial })
const formError = ref('')

function submit() {
  formError.value = ''
  for (const [key, label, required, , type] of props.fields || []) {
    const val = String(f[key] ?? '').trim()
    if (required && !val) {
      formError.value = `${label} wajib diisi.`
      return
    }
    if (type === 'url' && val && !isValidHttpUrl(val)) {
      formError.value = `${label} harus diawali dengan http:// atau https://.`
      return
    }
  }
  emit('save', { ...f })
}
</script>

<template>
  <BaseModal :title="title" wide @close="emit('close')">
    <form class="max-h-[70vh] space-y-3.5 overflow-y-auto pr-1 text-sm" @submit.prevent="submit">
      <label v-for="[key, label, required, placeholder, type] in fields" :key="key" class="block">
        <span class="text-xs font-semibold muted">{{ label }} {{ required ? '*' : '' }}</span>
        <input
          v-model="f[key]"
          :type="type || 'text'"
          :required="!!required"
          :placeholder="placeholder || ''"
          class="input mt-1"
        />
      </label>

      <p v-if="formError" role="alert" class="rounded-xl border border-red-500/25 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-500">
        {{ formError }}
      </p>

      <div class="sticky bottom-0 flex justify-end gap-2 border-t divider bg-white pt-3 dark:bg-surface-cardDark">
        <button type="button" class="btn-ghost" @click="emit('close')">Batal</button>
        <button type="submit" class="btn-primary" :disabled="saving">
          {{ saving ? 'Menyimpan…' : 'Simpan' }}
        </button>
      </div>
    </form>
  </BaseModal>
</template>
