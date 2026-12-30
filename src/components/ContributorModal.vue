<script setup>
import { ref, reactive, computed } from 'vue'
import BaseModal from './BaseModal.vue'
import CategoryBadge from './CategoryBadge.vue'
import { getInitials } from '../logic'

const props = defineProps({
  project: { type: Object, required: true },
  members: { type: Array, required: true },
  contributors: { type: Array, default: () => [] },
  saving: Boolean
})
const emit = defineEmits(['close', 'add', 'update', 'remove'])

const editingId = ref(null)
const formError = ref('')

const form = reactive({
  affiliation: 'internal',
  memberId: props.members[0]?.id ?? '',
  externalName: '',
  contributionRole: '',
  contributionDescription: '',
  isLead: false
})

const internalList = computed(() => props.contributors.filter(c => !c.isExternal))
const externalList = computed(() => props.contributors.filter(c => c.isExternal))
const isEditing = computed(() => editingId.value !== null)

function resetForm() {
  editingId.value = null
  formError.value = ''
  form.affiliation = 'internal'
  form.memberId = props.members[0]?.id ?? ''
  form.externalName = ''
  form.contributionRole = ''
  form.contributionDescription = ''
  form.isLead = false
}

function startEdit(c) {
  editingId.value = c.id
  formError.value = ''
  form.affiliation = c.isExternal ? 'external' : 'internal'
  form.memberId = c.isExternal ? (props.members[0]?.id ?? '') : (c.memberId ?? '')
  form.externalName = c.isExternal ? (c.externalName || c.displayName || '') : ''
  form.contributionRole = c.contributionRole || ''
  form.contributionDescription = c.contributionDescription || ''
  form.isLead = Boolean(c.isLead)
}

function submit() {
  formError.value = ''
  const isExternal = form.affiliation === 'external'

  if (!isExternal && (form.memberId === '' || form.memberId === null || form.memberId === undefined)) {
    formError.value = 'Silakan pilih anggota PortoLink terlebih dahulu.'
    return
  }
  if (isExternal && !form.externalName.trim()) {
    formError.value = 'Nama kolaborator eksternal wajib diisi.'
    return
  }
  if (!form.contributionRole.trim()) {
    formError.value = 'Role dalam proyek wajib diisi.'
    return
  }

  // Prevent duplicate internal member on the same project
  if (!isExternal) {
    const duplicate = props.contributors.find(
      c =>
        !c.isExternal &&
        String(c.id) !== String(editingId.value) &&
        String(c.memberId) === String(form.memberId)
    )
    if (duplicate) {
      formError.value = `${duplicate.displayName} sudah terdaftar sebagai kontributor proyek ini.`
      return
    }
  }

  const parsedMemberId = isExternal
    ? null
    : (Number.isFinite(Number(form.memberId)) && String(form.memberId).trim() !== ''
        ? Number(form.memberId)
        : form.memberId)

  const payload = {
    id: isEditing.value ? editingId.value : `pm-${Date.now()}`,
    projectId: props.project.id,
    memberId: parsedMemberId,
    externalName: isExternal ? form.externalName.trim() : '',
    affiliation: isExternal ? 'external' : 'internal',
    contributionRole: form.contributionRole.trim(),
    contributionDescription: form.contributionDescription.trim(),
    isLead: Boolean(form.isLead)
  }

  if (isEditing.value) {
    emit('update', payload)
  } else {
    emit('add', payload)
  }
  resetForm()
}
</script>

<template>
  <BaseModal :title="`Kelola Kontributor — ${project.title}`" size="xl" @close="emit('close')">
    <div class="max-h-[72vh] space-y-6 overflow-y-auto pr-1 text-sm">
      <!-- Existing Contributors -->
      <div class="space-y-4">
        <div>
          <h3 class="mb-2 text-xs font-semibold uppercase tracking-wider text-plum-700 dark:text-gold-400">
            Internal Contributors ({{ internalList.length }})
          </h3>
          <p v-if="!internalList.length" class="rounded-xl border border-dashed divider p-3 text-xs muted">
            Belum ada anggota PortoLink yang terhubung ke proyek ini.
          </p>
          <ul v-else class="space-y-2">
            <li
              v-for="c in internalList"
              :key="c.id"
              class="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 transition"
              :class="editingId === c.id ? 'border-gold-500/50 bg-gold-500/5' : 'divider'"
            >
              <div class="flex min-w-0 items-center gap-3">
                <img v-if="c.photo" :src="c.photo" :alt="c.displayName" class="h-9 w-9 rounded-lg object-cover object-top" />
                <span v-else class="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-plum-700 text-xs font-bold text-gold-300">
                  {{ getInitials(c.displayName) }}
                </span>
                <div class="min-w-0">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="font-semibold">{{ c.displayName }}</span>
                    <CategoryBadge v-if="c.isLead" label="Lead" accent="gold" />
                  </div>
                  <p class="text-xs muted">{{ c.contributionRole }}</p>
                  <p v-if="c.contributionDescription" class="mt-0.5 text-xs opacity-75">{{ c.contributionDescription }}</p>
                </div>
              </div>
              <div class="flex shrink-0 items-center gap-1.5">
                <button type="button" class="btn-outline !px-2.5 !py-1 !text-xs" :disabled="saving" @click="startEdit(c)">
                  Edit
                </button>
                <button type="button" class="btn-danger !px-2.5 !py-1 !text-xs" :disabled="saving" @click="emit('remove', c)">
                  Hapus
                </button>
              </div>
            </li>
          </ul>
        </div>

        <div>
          <h3 class="mb-2 text-xs font-semibold uppercase tracking-wider text-plum-700 dark:text-gold-400">
            External Collaborators ({{ externalList.length }})
          </h3>
          <p v-if="!externalList.length" class="rounded-xl border border-dashed divider p-3 text-xs muted">
            Belum ada kolaborator eksternal pada proyek ini.
          </p>
          <ul v-else class="space-y-2">
            <li
              v-for="c in externalList"
              :key="c.id"
              class="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 transition"
              :class="editingId === c.id ? 'border-gold-500/50 bg-gold-500/5' : 'divider'"
            >
              <div class="flex min-w-0 items-center gap-3">
                <span class="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-gold-500/30 bg-gold-500/10 text-xs font-bold text-gold-600 dark:text-gold-300">
                  {{ getInitials(c.displayName) }}
                </span>
                <div class="min-w-0">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="font-semibold">{{ c.displayName }}</span>
                    <CategoryBadge label="Eksternal" accent="muted" />
                    <CategoryBadge v-if="c.isLead" label="Lead" accent="gold" />
                  </div>
                  <p class="text-xs muted">{{ c.contributionRole }}</p>
                  <p v-if="c.contributionDescription" class="mt-0.5 text-xs opacity-75">{{ c.contributionDescription }}</p>
                </div>
              </div>
              <div class="flex shrink-0 items-center gap-1.5">
                <button type="button" class="btn-outline !px-2.5 !py-1 !text-xs" :disabled="saving" @click="startEdit(c)">
                  Edit
                </button>
                <button type="button" class="btn-danger !px-2.5 !py-1 !text-xs" :disabled="saving" @click="emit('remove', c)">
                  Hapus
                </button>
              </div>
            </li>
          </ul>
        </div>
      </div>

      <!-- Add / Edit Contributor Form -->
      <form class="space-y-3 rounded-xl border divider bg-black/[0.02] p-4 dark:bg-white/[0.03]" @submit.prevent="submit">
        <div class="flex items-center justify-between gap-2">
          <h3 class="font-display text-base font-bold">
            {{ isEditing ? 'Edit Kontributor' : 'Tambah Kontributor' }}
          </h3>
          <button v-if="isEditing" type="button" class="btn-ghost !px-2 !py-1 !text-xs" @click="resetForm">
            Batal edit
          </button>
        </div>

        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            class="rounded-xl border px-3.5 py-2 text-xs font-semibold transition"
            :class="form.affiliation === 'internal' ? 'border-plum-700 bg-plum-700 text-white dark:border-gold-400 dark:bg-gold-500 dark:text-[#16111D]' : 'border divider muted'"
            @click="form.affiliation = 'internal'; formError = ''"
          >
            Anggota PortoLink (Internal)
          </button>
          <button
            type="button"
            class="rounded-xl border px-3.5 py-2 text-xs font-semibold transition"
            :class="form.affiliation === 'external' ? 'border-plum-700 bg-plum-700 text-white dark:border-gold-400 dark:bg-gold-500 dark:text-[#16111D]' : 'border divider muted'"
            @click="form.affiliation = 'external'; formError = ''"
          >
            Kolaborator Eksternal
          </button>
        </div>

        <div class="grid gap-3 sm:grid-cols-2">
          <label v-if="form.affiliation === 'internal'" class="block">
            Pilih Anggota *
            <select v-model="form.memberId" required class="input mt-1">
              <option v-for="m in members" :key="m.id" :value="m.id">{{ m.name }} — {{ m.role }}</option>
            </select>
          </label>
          <label v-else class="block">
            Nama Kolaborator Eksternal *
            <input v-model="form.externalName" required placeholder="Contoh: Rudi Hartono" class="input mt-1" />
          </label>

          <label class="block">
            Role dalam Proyek *
            <input v-model="form.contributionRole" required placeholder="Contoh: Backend Developer" class="input mt-1" />
          </label>
        </div>

        <label class="block">
          Deskripsi Kontribusi
          <textarea v-model="form.contributionDescription" rows="2" placeholder="Jelaskan bagian yang dikerjakan kontributor ini..." class="input mt-1" />
        </label>

        <label class="inline-flex cursor-pointer items-center gap-2 text-xs font-medium">
          <input v-model="form.isLead" type="checkbox" class="h-4 w-4 rounded accent-plum-700 dark:accent-gold-500" />
          Tandai sebagai Lead / Kontributor Utama
        </label>

        <p v-if="formError" role="alert" class="rounded-xl border border-red-500/25 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-500">
          {{ formError }}
        </p>

        <div class="flex justify-end gap-2 pt-1">
          <button type="button" class="btn-ghost" @click="emit('close')">Selesai</button>
          <button type="submit" class="btn-primary" :disabled="saving">
            <template v-if="saving">Menyimpan…</template>
            <template v-else-if="isEditing">Simpan Perubahan</template>
            <template v-else>+ Tambah Kontributor</template>
          </button>
        </div>
      </form>
    </div>
  </BaseModal>
</template>
