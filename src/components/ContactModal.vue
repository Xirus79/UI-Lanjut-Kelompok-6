<script setup>
import BaseModal from './BaseModal.vue'
import { useToast } from '../composables/useToast'
import { formatWhatsAppUrl } from '../logic'

const props = defineProps({ member: { type: Object, required: true } })
const emit = defineEmits(['close'])
const { push } = useToast()

async function copy(text, label) {
  try {
    await navigator.clipboard.writeText(text)
    push(`${label} berhasil disalin`)
  } catch {
    push(`Gagal menyalin ${label.toLowerCase()}`, 'error')
  }
}
</script>

<template>
  <BaseModal :title="`Hubungi ${member.name}`" @close="emit('close')">
    <p class="text-sm muted">Gunakan kontak berikut untuk berdiskusi atau berkolaborasi pada proyek digital.</p>
    <div class="mt-4 space-y-2.5 text-sm">
      <div v-if="member.email" class="flex items-center justify-between gap-2 rounded-xl border divider bg-black/[0.02] px-3.5 py-2.5 dark:bg-white/[0.03]">
        <span class="truncate font-mono text-xs sm:text-sm">{{ member.email }}</span>
        <button type="button" class="btn-ghost shrink-0 !px-2.5 !py-1 !text-xs" @click="copy(member.email, 'Email')">Salin</button>
      </div>
      <div v-if="member.phone" class="flex items-center justify-between gap-2 rounded-xl border divider bg-black/[0.02] px-3.5 py-2.5 dark:bg-white/[0.03]">
        <span class="font-mono text-xs sm:text-sm">{{ member.phone }}</span>
        <button type="button" class="btn-ghost shrink-0 !px-2.5 !py-1 !text-xs" @click="copy(member.phone, 'Nomor')">Salin</button>
      </div>
    </div>
    <div class="mt-5 flex flex-wrap gap-2">
      <a v-if="member.email" class="btn-primary" :href="`mailto:${member.email}`">Kirim Email</a>
      <a v-if="member.phone" class="btn-outline" :href="formatWhatsAppUrl(member.phone)" target="_blank" rel="noopener noreferrer">WhatsApp</a>
      <a v-if="member.linkedin" class="btn-outline" :href="member.linkedin" target="_blank" rel="noopener noreferrer">LinkedIn</a>
      <a v-if="member.github" class="btn-outline" :href="member.github" target="_blank" rel="noopener noreferrer">GitHub</a>
    </div>
  </BaseModal>
</template>
