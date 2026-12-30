<script setup>
import { ref, reactive, computed } from 'vue'
import BaseModal from './BaseModal.vue'
import { toList, linesToList, slugify, isValidHttpUrl } from '../logic'

const props = defineProps({
  project: { type: Object, default: null },
  categories: {
    type: Array,
    default: () => [
      'UI/UX Design',
      'Frontend',
      'Backend',
      'Mobile Development',
      'Data Analytics',
      'System Analysis',
      'Product Management',
      'Web App',
      'Sistem Informasi',
      'E-Commerce / Web'
    ]
  },
  saving: Boolean
})
const emit = defineEmits(['close', 'save'])

const isEdit = computed(() => Boolean(props.project?.id))
const clone = v => JSON.parse(JSON.stringify(v))
const formError = ref('')

const form = reactive({
  id: props.project?.id || '',
  title: props.project?.title || '',
  category: props.project?.category || '',
  meta: props.project?.meta || '',
  projectType: props.project?.projectType || 'individual',
  status: props.project?.status || '',
  createdAt: props.project?.createdAt || '',
  description: props.project?.description || '',
  background: props.project?.background || '',
  goal: props.project?.goal || '',
  featuresText: (props.project?.features || []).join('\n'),
  technologiesText: (props.project?.technologies || []).join(', '),
  coverImage: props.project?.coverImage || '',
  demoUrl: props.project?.demoUrl || '',
  repositoryUrl: props.project?.repositoryUrl || '',
  documentationUrl: props.project?.documentationUrl || '',
  color: props.project?.color || '#3B1F4A',
  gallery: clone(props.project?.gallery || [])
})

function submit() {
  formError.value = ''
  const urlChecks = [
    ['URL Demo Website', form.demoUrl],
    ['URL Repository GitHub', form.repositoryUrl],
    ['URL Dokumentasi Eksternal', form.documentationUrl]
  ]
  for (const [label, value] of urlChecks) {
    if (!isValidHttpUrl(value)) {
      formError.value = `${label} harus diawali dengan http:// atau https://.`
      return
    }
  }
  const generatedId = form.id.trim() || `${slugify(form.title) || 'proyek'}-${Date.now().toString().slice(-4)}`
  const payload = {
    id: generatedId,
    title: form.title.trim(),
    category: form.category.trim() || 'Web App',
    meta: form.meta.trim(),
    projectType: form.projectType === 'collaborative' ? 'collaborative' : 'individual',
    status: form.status.trim(),
    createdAt: form.createdAt.trim(),
    description: form.description.trim(),
    background: form.background.trim(),
    goal: form.goal.trim(),
    features: linesToList(form.featuresText),
    technologies: toList(form.technologiesText),
    coverImage: form.coverImage.trim(),
    demoUrl: form.demoUrl.trim(),
    repositoryUrl: form.repositoryUrl.trim(),
    documentationUrl: form.documentationUrl.trim(),
    color: form.color || '#3B1F4A',
    gallery: form.gallery
      .map(img => ({ src: img.src.trim(), caption: img.caption.trim() }))
      .filter(img => img.src)
  }
  emit('save', payload, isEdit.value)
}
</script>

<template>
  <BaseModal :title="isEdit ? 'Edit Proyek' : 'Tambah Proyek Baru'" size="xl" @close="emit('close')">
    <form class="max-h-[72vh] space-y-4 overflow-y-auto pr-1 text-sm" @submit.prevent="submit">
      <div class="grid gap-3 sm:grid-cols-2">
        <label class="block sm:col-span-2">
          Judul Proyek *
          <input v-model="form.title" required placeholder="Contoh: Sistem Informasi Arsip Digital" class="input mt-1" />
        </label>

        <label class="block">
          Kategori *
          <input
            v-model="form.category"
            list="project-categories"
            placeholder="Pilih atau ketik kategori..."
            required
            class="input mt-1"/>
          <datalist id="project-categories">
            <option v-for="c in categories" :key="c" :value="c" />
          </datalist>
        </label>

        <label class="block">
          Jenis Proyek *
          <select v-model="form.projectType" class="input mt-1">
            <option value="individual">Individual (Pribadi)</option>
            <option value="collaborative">Collaborative (Tim / Lintas Tim)</option>
          </select>
        </label>

        <label class="block">
          Status Proyek
          <input v-model="form.status" placeholder="Opsional (mis. Selesai, Berjalan)" class="input mt-1" />
        </label>

        <label class="block">
          Tahun / Periode
          <input v-model="form.createdAt" placeholder="Opsional (mis. 2026)" class="input mt-1" />
        </label>

        <label class="block">
          Meta / Label Tambahan
          <input v-model="form.meta" placeholder="Opsional (mis. 2026 · F.Psi UI)" class="input mt-1" />
        </label>

        <label class="block">
          Warna Banner Cadangan
          <div class="mt-1 flex items-center gap-2">
            <input v-model="form.color" type="color" class="h-10 w-12 cursor-pointer rounded-lg border divider bg-transparent p-0.5" />
            <input v-model="form.color" class="input flex-1 font-mono" />
          </div>
        </label>
      </div>

      <label class="block">
        Ringkasan Proyek *
        <textarea v-model="form.description" required rows="2" class="input mt-1" placeholder="Deskripsi singkat yang tampil pada kartu proyek" />
      </label>

      <div class="grid gap-3 sm:grid-cols-2">
        <label class="block">
          Latar Belakang &amp; Permasalahan
          <textarea v-model="form.background" rows="3" class="input mt-1" />
        </label>
        <label class="block">
          Tujuan Proyek
          <textarea v-model="form.goal" rows="3" class="input mt-1" />
        </label>
      </div>

      <label class="block">
        Fitur Utama <span class="text-xs muted">(1 baris = 1 fitur)</span>
        <textarea v-model="form.featuresText" rows="3" class="input mt-1" placeholder="Autentikasi SSO&#10;Dashboard monitoring&#10;Export laporan" />
      </label>

      <label class="block">
        Teknologi / Stack <span class="text-xs muted">(pisahkan dengan koma)</span>
        <input v-model="form.technologiesText" placeholder="Vue 3, Tailwind CSS, Laravel, MySQL" class="input mt-1" />
      </label>

      <div class="grid gap-3 sm:grid-cols-2">
        <label class="block">
          Path / URL Cover Image
          <input v-model="form.coverImage" placeholder="/affan/fruvit.png" class="input mt-1" />
        </label>
        <label class="block">
          URL Demo Website
          <input v-model="form.demoUrl" placeholder="https://..." class="input mt-1" />
        </label>
        <label class="block">
          URL Repository GitHub
          <input v-model="form.repositoryUrl" placeholder="https://github.com/..." class="input mt-1" />
        </label>
        <label class="block">
          URL Dokumentasi Eksternal
          <input v-model="form.documentationUrl" placeholder="Opsional" class="input mt-1" />
        </label>
      </div>

      <div class="rounded-xl border divider p-3.5">
        <div class="flex items-center justify-between gap-2">
          <span class="font-semibold">Galeri Dokumentasi (opsional)</span>
          <button
            type="button"
            class="btn-outline !px-2.5 !py-1 !text-xs"
            @click="form.gallery.push({ src: '', caption: '' })"
          >
            + Tambah Gambar
          </button>
        </div>
        <p v-if="!form.gallery.length" class="mt-2 text-xs muted">Tambahkan screenshot atau diagram dokumentasi beserta keterangannya.</p>
        <div v-for="(img, i) in form.gallery" :key="i" class="mt-2 flex flex-wrap items-center gap-2 sm:flex-nowrap">
          <input v-model="img.src" placeholder="/reza/class-diagram.png" class="input sm:w-52" />
          <input v-model="img.caption" placeholder="Caption gambar" class="input flex-1" />
          <button type="button" class="btn-ghost !px-2 text-red-500" aria-label="Hapus gambar" @click="form.gallery.splice(i, 1)">✕</button>
        </div>
      </div>

      <p v-if="formError" role="alert" class="rounded-xl border border-red-500/25 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-500">
        {{ formError }}
      </p>

      <div class="sticky bottom-0 flex justify-end gap-2 border-t divider bg-white pt-3 dark:bg-surface-cardDark">
        <button type="button" class="btn-ghost" @click="emit('close')">Batal</button>
        <button type="submit" class="btn-primary" :disabled="saving">
          {{ saving ? 'Menyimpan…' : isEdit ? 'Simpan Perubahan' : 'Buat Proyek' }}
        </button>
      </div>
    </form>
  </BaseModal>
</template>
