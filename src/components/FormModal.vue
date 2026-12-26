<script setup>
import { reactive } from 'vue'
import BaseModal from './BaseModal.vue'
const props = defineProps({ title: String, fields: Array, initial: Object, saving: Boolean })
const emit = defineEmits(['close', 'save'])
const f = reactive({ ...props.initial })
</script>
<template>
  <BaseModal :title="title" wide @close="emit('close')">
    <form class="max-h-[65vh] space-y-3 overflow-y-auto p-1 text-sm" @submit.prevent="emit('save', { ...f })">
      <label v-for="[key, label, required] in fields" :key="key" class="block">{{ label }}<input v-model="f[key]" :required="!!required" class="input mt-1" /></label>
      <button class="btn-primary" :disabled="saving">{{ saving ? 'Menyimpan…' : 'Simpan' }}</button>
    </form>
  </BaseModal>
</template>
