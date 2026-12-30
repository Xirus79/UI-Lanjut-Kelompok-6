<script setup>
import { ref, reactive, computed } from 'vue'
import BaseModal from './BaseModal.vue'
import { toList, linesToList, isValidHttpUrl } from '../logic'

const props = defineProps({
  section: { type: String, required: true },
  project: { type: Object, required: true },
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

const clone = v => JSON.parse(JSON.stringify(v))
const formError = ref('')

const titles = {
  header: 'Edit Informasi Proyek',
  gallery: 'Edit Dokumentasi Proyek',
  overview: 'Edit Ringkasan Proyek',
  features: 'Edit Fitur Utama',
  technologies: 'Edit Technology Stack'
}
const modalTitle = computed(() => titles[props.section] || 'Edit Proyek')
const modalSize = computed(() => (props.section === 'header' || props.section === 'gallery' ? 'xl' : 'lg'))

function buildState() {
  const p = props.project
  if (props.section === 'header') {
    return {
      title: p.title || '',
      category: p.category || '',
      projectType: p.projectType === 'collaborative' ? 'collaborative' : 'individual',
      status: p.status || '',
      createdAt: p.createdAt || '',
      meta: p.meta || '',
      description: p.description || '',
      demoUrl: p.demoUrl || '',
      repositoryUrl: p.repositoryUrl || '',
      documentationUrl: p.documentationUrl || '',
      color: p.color || '#3B1F4A'
    }
  }
  if (props.section === 'gallery') {
    return {
      coverImage: p.coverImage || '',
      gallery: clone(p.gallery || [])
    }
  }
  if (props.section === 'overview') {
    return {
      background: p.background || '',
      goal: p.goal || '',
      description: p.description || ''
    }
  }
  if (props.section === 'features') {
    return {
      featuresText: (p.features || []).join('\n')
    }
  }
  if (props.section === 'technologies') {
    return {
      technologiesText: (p.technologies || []).join(', ')
    }
  }
  return {}
}

const form = reactive(buildState())

function submit() {
  formError.value = ''

  if (props.section === 'header') {
    if (!form.title.trim()) {
      formError.value = 'Judul proyek wajib diisi.'
      return
    }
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
    emit('save', {
      title: form.title.trim(),
      category: form.category.trim() || 'Web App',
      projectType: form.projectType === 'collaborative' ? 'collaborative' : 'individual',
      status: form.status.trim(),
      createdAt: form.createdAt.trim(),
      meta: form.meta.trim(),
      description: form.description.trim(),
      demoUrl: form.demoUrl.trim(),
      repositoryUrl: form.repositoryUrl.trim(),
      documentationUrl: form.documentationUrl.trim(),
      color: form.color || '#3B1F4A'
    })
    return
  }

  if (props.section === 'gallery') {
    emit('save', {
      coverImage: form.coverImage.trim(),
      gallery: form.gallery
        .map(img => ({ src: img.src.trim(), caption: img.caption.trim() }))
        .filter(img => img.src)
    })
    return
  }

  if (props.section === 'overview') {
    emit('save', {
      background: form.background.trim(),
      goal: form.goal.trim(),
      description: form.description.trim()
    })
    return
  }

  if (props.section === 'features') {
    emit('save', {
      features: linesToList(form.featuresText)
    })
    return
  }

  if (props.section === 'technologies') {
    emit('save', {
      technologies: toList(form.technologiesText)
    })
  }
}
</script>

<template>
  <BaseModal :title="modalTitle" :size="modalSize" @close="emit('close')">
    <form class="max-h-[72vh] space-y-4 overflow-y-auto pr-1 text-sm" @submit.prevent="submit">
      <!-- Header / Informasi Utama -->
      <template v-if="section === 'header'">
        <div class="grid gap-3 sm:grid-cols-2">
          <label class="block sm:col-span-2">
            Judul Proyek *
            <input v-model="form.title" required placeholder="Contoh: Sistem Informasi Arsip Digital" class="input mt-1" />
          </label>

          <label class="block">
            Kategori *
            <input
              v-model="form.category"
              list="project-section-categories"
              placeholder="Pilih atau ketik kategori..."
              required
              class="input mt-1"
            />
            <datalist id="project-section-categories">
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
          Deskripsi Singkat *
          <textarea v-model="form.description" required rows="3" class="input mt-1" placeholder="Deskripsi singkat yang tampil pada kartu dan header proyek" />
        </label>

        <div class="grid gap-3 sm:grid-cols-2">
          <label class="block sm:col-span-2">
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
      </template>

      <!-- Dokumentasi / Galeri -->
      <template v-else-if="section === 'gallery'">
        <label class="block">
          Path / URL Cover Image
          <input v-model="form.coverImage" placeholder="/affan/fruvit.png" class="input mt-1" />
        </label>

        <div class="rounded-xl border divider p-3.5">
          <div class="flex items-center justify-between gap-2">
            <span class="font-semibold">Galeri Dokumentasi</span>
            <button
              type="button"
              class="btn-outline !px-2.5 !py-1 !text-xs"
              @click="form.gallery.push({ src: '', caption: '' })"
            >
              + Tambah Gambar
            </button>
          </div>
          <p v-if="!form.gallery.length" class="mt-2 text-xs muted">
            Tambahkan screenshot atau diagram dokumentasi beserta keterangannya.
          </p>
          <div v-for="(img, i) in form.gallery" :key="i" class="mt-2 flex flex-wrap items-center gap-2 sm:flex-nowrap">
            <input v-model="img.src" placeholder="/reza/class-diagram.png" class="input sm:w-52" />
            <input v-model="img.caption" placeholder="Caption gambar" class="input flex-1" />
            <button type="button" class="btn-ghost !px-2 text-red-500" aria-label="Hapus gambar" @click="form.gallery.splice(i, 1)">✕</button>
          </div>
        </div>
      </template>

      <!-- Ringkasan Proyek -->
      <template v-else-if="section === 'overview'">
        <label class="block">
          Latar Belakang &amp; Permasalahan
          <textarea v-model="form.background" rows="4" class="input mt-1" placeholder="Jelaskan latar belakang dan permasalahan proyek..." />
        </label>
        <label class="block">
          Tujuan Proyek
          <textarea v-model="form.goal" rows="3" class="input mt-1" placeholder="Jelaskan tujuan yang ingin dicapai..." />
        </label>
        <label v-if="!form.background.trim() && !form.goal.trim()" class="block">
          Ringkasan Umum (tampil jika latar belakang &amp; tujuan kosong)
          <textarea v-model="form.description" rows="3" class="input mt-1" />
        </label>
      </template>

      <!-- Fitur Utama -->
      <template v-else-if="section === 'features'">
        <label class="block">
          Daftar Fitur Utama <span class="text-xs muted">(1 baris = 1 fitur)</span>
          <textarea
            v-model="form.featuresText"
            rows="6"
            class="input mt-1"
            placeholder="Autentikasi SSO&#10;Dashboard monitoring&#10;Export laporan"
          />
        </label>
      </template>

      <!-- Technology Stack -->
      <template v-else-if="section === 'technologies'">
        <label class="block">
          Teknologi / Stack <span class="text-xs muted">(pisahkan dengan koma)</span>
          <textarea
            v-model="form.technologiesText"
            rows="3"
            class="input mt-1"
            placeholder="Vue 3, Tailwind CSS, Laravel, MySQL"
          />
        </label>
      </template>

      <p v-if="formError" role="alert" class="rounded-xl border border-red-500/25 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-500">
        {{ formError }}
      </p>

      <div class="sticky bottom-0 flex justify-end gap-2 border-t divider bg-white pt-3 dark:bg-surface-cardDark">
        <button type="button" class="btn-ghost" @click="emit('close')">Batal</button>
        <button type="submit" class="btn-primary" :disabled="saving">
          {{ saving ? 'Menyimpan…' : 'Simpan Perubahan' }}
        </button>
      </div>
    </form>
  </BaseModal>
</template>
