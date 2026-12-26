<script setup>
import BaseModal from './BaseModal.vue'
import { useToast } from '../composables/useToast'
const props = defineProps({ member: Object })
const emit = defineEmits(['close'])
const { push } = useToast()

async function copy() {
  try { await navigator.clipboard.writeText(props.member.email); push('Email berhasil disalin') }
  catch { push('Gagal menyalin email', 'error') }
}
</script>

<template>
  <BaseModal :title="`Hubungi ${member.name}`" @close="emit('close')">
    <p class="text-sm text-gray-600 dark:text-gray-400">Kirim email atau salin alamatnya untuk berkolaborasi.</p>
    <p class="mt-3 break-all rounded-md bg-black/5 px-3 py-2 font-mono text-sm dark:bg-white/10">{{ member.email }}</p>
    <p v-if="member.phone" class="mt-2 rounded-md bg-black/5 px-3 py-2 font-mono text-sm dark:bg-white/10">{{ member.phone }}</p>
    <div class="mt-4 flex flex-wrap gap-2">
      <button class="btn-primary" @click="copy">Salin email</button>
      <a class="btn-outline" :href="`mailto:${member.email}`">Kirim email</a>
      <a v-if="member.phone" class="btn-outline" :href="`https://wa.me/${member.phone.replace(/\D/g, '').replace(/^0/, '62')}`" target="_blank" rel="noopener">WhatsApp</a>
      <a v-if="member.linkedin" class="btn-outline" :href="member.linkedin" target="_blank" rel="noopener">LinkedIn</a>
    </div>
  </BaseModal>
</template>
