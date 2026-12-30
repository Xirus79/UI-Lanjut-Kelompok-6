<script setup>
import { ref, reactive, computed } from 'vue'
import BaseModal from './BaseModal.vue'
import { toList, linesToList, isValidHttpUrl } from '../logic'

const props = defineProps({
  section: { type: String, required: true },
  member: { type: Object, required: true },
  itemIndex: { type: Number, default: -1 },
  saving: Boolean
})
const emit = defineEmits(['close', 'save'])

const categories = ['UI/UX', 'Frontend', 'Backend', 'Mobile', 'Data', 'Product', 'System Analyst']
const clone = v => JSON.parse(JSON.stringify(v))
const parasToList = s => String(s || '').split(/\r?\n\s*\r?\n/).map(x => x.trim()).filter(Boolean)
const formError = ref('')

const isEditItem = computed(() => props.itemIndex >= 0)
const titles = {
  profile: 'Edit Profil & Info Ringkas',
  skills: 'Edit Keahlian',
  about: 'Edit Tentang Saya & Sorotan',
  experience: () => (isEditItem.value ? 'Edit Pengalaman' : 'Tambah Pengalaman'),
  skillGroups: 'Edit Keahlian',
  education: () => (isEditItem.value ? 'Edit Pendidikan' : 'Tambah Pendidikan'),
  certifications: () => (isEditItem.value ? 'Edit Sertifikasi' : 'Tambah Sertifikasi')
}
const modalTitle = computed(() => {
  const t = titles[props.section]
  return typeof t === 'function' ? t() : (t || 'Edit CV')
})

function buildState() {
  const m = props.member
  if (props.section === 'profile') {
    return {
      name: m.name || '',
      role: m.role || '',
      category: m.category || 'Backend',
      headline: m.headline || '',
      location: m.location || '',
      email: m.email || '',
      phone: m.phone || '',
      photo: m.photo || '',
      linkedin: m.linkedin || '',
      github: m.github || '',
      quickInfo: clone(m.quickInfo || [])
    }
  }
  if (props.section === 'skills') {
    return {
      skills: (m.skills || []).map(s => ({
        name: s.name || '',
        desc: s.desc || '',
        level: s.level !== undefined && s.level !== null && s.level !== '' && Number.isFinite(Number(s.level))
          ? Number(s.level)
          : ''
      }))
    }
  }
  if (props.section === 'about') {
    const paras = m.aboutParagraphs?.length ? m.aboutParagraphs : (m.about ? [m.about] : [])
    return {
      aboutText: paras.join('\n\n'),
      highlights: clone(m.highlights || [])
    }
  }
  if (props.section === 'experience') {
    const cur = isEditItem.value ? (m.experience || [])[props.itemIndex] || {} : {}
    return {
      title: cur.title || '',
      org: cur.org || '',
      period: cur.period || '',
      location: cur.location || '',
      type: cur.type || '',
      desc: cur.desc || '',
      pointsText: (cur.points || []).join('\n'),
      tagsText: (cur.tags || []).join(', ')
    }
  }
  if (props.section === 'skillGroups') {
    return {
      skillGroups: (m.skillGroups || []).map(g => ({
        title: g.title || '',
        desc: g.desc || '',
        items: (g.items || []).map(i => ({ name: i.name || '', tag: i.tag || '' }))
      }))
    }
  }
  if (props.section === 'education') {
    const cur = isEditItem.value ? (m.education || [])[props.itemIndex] || {} : {}
    return {
      title: cur.title || '',
      org: cur.org || '',
      period: cur.period || '',
      desc: cur.desc || ''
    }
  }
  if (props.section === 'certifications') {
    const cur = isEditItem.value ? (m.certifications || [])[props.itemIndex] || {} : {}
    return {
      title: cur.title || '',
      org: cur.org || ''
    }
  }
  return {}
}

const form = reactive(buildState())

function submit() {
  formError.value = ''
  const m = props.member
  if (props.section === 'profile') {
    if (!isValidHttpUrl(form.linkedin)) {
      formError.value = 'URL LinkedIn harus diawali dengan http:// atau https://.'
      return
    }
    if (!isValidHttpUrl(form.github)) {
      formError.value = 'URL GitHub harus diawali dengan http:// atau https://.'
      return
    }
    const quickInfo = form.quickInfo
      .map(q => ({ label: q.label.trim(), value: q.value.trim() }))
      .filter(q => q.label && q.value)
    emit('save', {
      name: form.name.trim(),
      role: form.role.trim(),
      category: form.category,
      headline: form.headline.trim(),
      location: form.location.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      photo: form.photo.trim(),
      linkedin: form.linkedin.trim(),
      github: form.github.trim(),
      quickInfo
    })
    return
  }

  if (props.section === 'skills') {
    const skills = form.skills
      .map(s => {
        const name = s.name.trim()
        const desc = s.desc.trim()
        const hasLevel = s.level !== '' && s.level !== null && s.level !== undefined && Number.isFinite(Number(s.level))
        return {
          name,
          ...(desc && { desc }),
          ...(hasLevel && { level: Math.min(100, Math.max(0, Number(s.level))) })
        }
      })
      .filter(s => s.name)
    emit('save', { skills })
    return
  }

  if (props.section === 'about') {
    const aboutParagraphs = parasToList(form.aboutText)
    const highlights = form.highlights
      .map(h => {
        const value = h.value.trim()
        const label = h.label.trim()
        const sub = (h.sub || '').trim()
        return { value, label, ...(sub && { sub }) }
      })
      .filter(h => h.value || h.label)
    emit('save', {
      about: aboutParagraphs[0] || '',
      aboutParagraphs,
      highlights
    })
    return
  }

  if (props.section === 'experience') {
    const points = linesToList(form.pointsText)
    const tags = toList(form.tagsText)
    const entry = {
      title: form.title.trim(),
      org: form.org.trim(),
      period: form.period.trim(),
      ...(form.location.trim() && { location: form.location.trim() }),
      ...(form.type.trim() && { type: form.type.trim() }),
      desc: form.desc.trim(),
      ...(points.length && { points }),
      ...(tags.length && { tags })
    }
    const list = clone(m.experience || [])
    if (isEditItem.value) list[props.itemIndex] = entry
    else list.unshift(entry)
    emit('save', { experience: list })
    return
  }

  if (props.section === 'skillGroups') {
    const skillGroups = form.skillGroups
      .map(g => ({
        title: g.title.trim(),
        ...(g.desc.trim() && { desc: g.desc.trim() }),
        items: g.items
          .map(i => {
            const name = i.name.trim()
            const tag = (i.tag || '').trim()
            return { name, ...(tag && { tag }) }
          })
          .filter(i => i.name)
      }))
      .filter(g => g.title)
    emit('save', { skillGroups })
    return
  }

  if (props.section === 'education') {
    const desc = form.desc.trim()
    const entry = {
      title: form.title.trim(),
      org: form.org.trim(),
      period: form.period.trim(),
      ...(desc && { desc })
    }
    const list = clone(m.education || [])
    if (isEditItem.value) list[props.itemIndex] = entry
    else list.unshift(entry)
    emit('save', { education: list })
    return
  }

  if (props.section === 'certifications') {
    const entry = {
      title: form.title.trim(),
      org: form.org.trim()
    }
    const list = clone(m.certifications || [])
    if (isEditItem.value) list[props.itemIndex] = entry
    else list.push(entry)
    emit('save', { certifications: list })
  }
}
</script>

<template>
  <BaseModal :title="modalTitle" wide @close="emit('close')">
    <form class="max-h-[70vh] space-y-4 overflow-y-auto pr-1 text-sm" @submit.prevent="submit">
      <template v-if="section === 'profile'">
        <div class="grid gap-3 sm:grid-cols-2">
          <label class="block">Nama lengkap *<input v-model="form.name" required class="input mt-1" /></label>
          <label class="block">Role / Jabatan *<input v-model="form.role" required class="input mt-1" /></label>
          <label class="block">Kategori filter *
            <input
              v-model="form.category"
              type="text"
              placeholder="Ketik kategori (mis. System Analyst, UI/UX)"
              required
              class="input mt-1"
            />
          </label>
          <label class="block">Email *<input v-model="form.email" type="email" required class="input mt-1" /></label>
          <label class="block">Telepon / WhatsApp<input v-model="form.phone" placeholder="+62 8xx-xxxx-xxxx" class="input mt-1" /></label>
          <label class="block">Lokasi / Domisili<input v-model="form.location" class="input mt-1" /></label>
        </div>
        <label class="block">Headline<input v-model="form.headline" class="input mt-1" /></label>
        <div class="grid gap-3 sm:grid-cols-2">
          <label class="block">Path / URL Foto (contoh: /affan/foto.png)<input v-model="form.photo" class="input mt-1" /></label>
          <label class="block">URL LinkedIn<input v-model="form.linkedin" class="input mt-1" /></label>
        </div>
        <label class="block">URL GitHub<input v-model="form.github" class="input mt-1" /></label>

        <div class="rounded-xl border divider p-3">
          <div class="flex items-center justify-between gap-2">
            <span class="font-semibold">Kotak Info Ringkas</span>
            <button type="button" class="btn-outline !px-2.5 !py-1 !text-xs" @click="form.quickInfo.push({ label: '', value: '' })">+ Tambah baris</button>
          </div>
          <p v-if="!form.quickInfo.length" class="mt-2 text-xs muted">Belum ada info ringkas (opsional).</p>
          <div v-for="(q, i) in form.quickInfo" :key="i" class="mt-2 flex flex-wrap items-center gap-2 sm:flex-nowrap">
            <input v-model="q.label" placeholder="Label (mis. Kampus)" class="input sm:w-40" />
            <input v-model="q.value" placeholder="Nilai" class="input flex-1" />
            <button type="button" class="btn-ghost !px-2 text-red-500" @click="form.quickInfo.splice(i, 1)" aria-label="Hapus baris">✕</button>
          </div>
        </div>
      </template>

      <template v-else-if="section === 'skills'">
        <div class="flex items-center justify-between gap-2">
          <p class="text-xs muted">Tambahkan nama keahlian utama dan keterangan singkat.</p>
          <button
            type="button"
            class="btn-outline !px-2.5 !py-1 !text-xs"
            @click="form.skills.push({ name: '', desc: '' })"
          >
            + Tambah keahlian
          </button>
        </div>
        <div v-for="(s, i) in form.skills" :key="i" class="space-y-2 rounded-xl border divider p-3">
          <div class="flex items-center gap-2">
            <input v-model="s.name" placeholder="Nama keahlian *" required class="input flex-1" />
            <button type="button" class="btn-ghost !px-2 text-red-500" @click="form.skills.splice(i, 1)">
              Hapus
            </button>
          </div>
          <input v-model="s.desc" placeholder="Pengalaman atau konteks penggunaan (opsional)" class="input" />
        </div>
      </template>


      <template v-else-if="section === 'about'">
        <label class="block">
          Paragraf Tentang Saya <span class="text-xs muted">(pisahkan paragraf dengan 1 baris kosong)</span>
          <textarea v-model="form.aboutText" rows="6" class="input mt-1 leading-relaxed" />
        </label>
        <div class="rounded-xl border divider p-3">
          <div class="flex items-center justify-between gap-2">
            <span class="font-semibold">Kartu Sorotan (Highlight)</span>
            <button type="button" class="btn-outline !px-2.5 !py-1 !text-xs" @click="form.highlights.push({ value: '', label: '', sub: '' })">+ Tambah kartu</button>
          </div>
          <p v-if="!form.highlights.length" class="mt-2 text-xs muted">Belum ada kartu sorotan.</p>
          <div v-for="(h, i) in form.highlights" :key="i" class="mt-2 grid gap-2 rounded-lg border divider p-2.5 sm:grid-cols-[1fr_1fr_1.4fr_auto]">
            <input v-model="h.value" placeholder="Nilai (mis. 4 Proyek)" class="input" />
            <input v-model="h.label" placeholder="Judul" class="input" />
            <input v-model="h.sub" placeholder="Keterangan (opsional)" class="input" />
            <button type="button" class="btn-ghost !px-2 text-red-500" @click="form.highlights.splice(i, 1)" aria-label="Hapus kartu">✕</button>
          </div>
        </div>
      </template>

      <template v-else-if="section === 'experience'">
        <div class="grid gap-3 sm:grid-cols-2">
          <label class="block">Jabatan / Peran *<input v-model="form.title" required class="input mt-1" /></label>
          <label class="block">Organisasi / Perusahaan<input v-model="form.org" class="input mt-1" /></label>
          <label class="block">Periode<input v-model="form.period" placeholder="Sep 2025 – Des 2026" class="input mt-1" /></label>
          <label class="block">Lokasi<input v-model="form.location" placeholder="Jakarta, Indonesia" class="input mt-1" /></label>
        </div>
        <label class="block">Jenis / Badge <span class="text-xs muted">(Akademik, Organisasi, Magang, Kerja)</span>
          <input v-model="form.type" class="input mt-1" />
        </label>
        <label class="block">Deskripsi singkat<textarea v-model="form.desc" rows="2" class="input mt-1" /></label>
        <label class="block">Poin-poin tugas <span class="text-xs muted">(1 baris = 1 poin bullet)</span>
          <textarea v-model="form.pointsText" rows="4" class="input mt-1" />
        </label>
        <label class="block">Tag <span class="text-xs muted">(pisahkan dengan koma)</span>
          <input v-model="form.tagsText" placeholder="MySQL, Database, DWBI" class="input mt-1" />
        </label>
      </template>

      <template v-else-if="section === 'skillGroups'">
        <div class="flex items-center justify-between gap-2">
          <p class="text-xs muted">Kolom label kanan bersifat opsional (mis. Native, Intermediate, Basic).</p>
          <button type="button" class="btn-outline !px-2.5 !py-1 !text-xs" @click="form.skillGroups.push({ title: '', desc: '', items: [{ name: '', tag: '' }] })">+ Tambah grup</button>
        </div>
        <div v-for="(g, gi) in form.skillGroups" :key="gi" class="space-y-2 rounded-xl border divider p-3">
          <div class="flex items-center gap-2">
            <input v-model="g.title" placeholder="Judul grup *" required class="input flex-1 font-semibold" />
            <button type="button" class="btn-ghost !px-2 text-red-500" @click="form.skillGroups.splice(gi, 1)">Hapus grup</button>
          </div>
          <input v-model="g.desc" placeholder="Deskripsi singkat grup (opsional)" class="input" />
          <div class="space-y-1.5 pt-1">
            <div v-for="(item, ii) in g.items" :key="ii" class="flex items-center gap-2">
              <input v-model="item.name" placeholder="Nama keahlian" class="input flex-1" />
              <input v-model="item.tag" placeholder="Label (opsional)" class="input w-32" />
              <button type="button" class="btn-ghost !px-2 text-red-500" @click="g.items.splice(ii, 1)" aria-label="Hapus item">✕</button>
            </div>
            <button type="button" class="btn-ghost !px-2 !py-1 !text-xs" @click="g.items.push({ name: '', tag: '' })">+ Tambah item</button>
          </div>
        </div>
      </template>

      <template v-else-if="section === 'education'">
        <label class="block">Jenjang / Nama Sekolah *<input v-model="form.title" required placeholder="S1 Sistem Informasi" class="input mt-1" /></label>
        <div class="grid gap-3 sm:grid-cols-2">
          <label class="block">Institusi / Kampus<input v-model="form.org" placeholder="Telkom University Jakarta" class="input mt-1" /></label>
          <label class="block">Periode<input v-model="form.period" placeholder="2023 – sekarang" class="input mt-1" /></label>
        </div>
        <label class="block">Deskripsi (opsional)<textarea v-model="form.desc" rows="2" class="input mt-1" /></label>
      </template>

      <template v-else-if="section === 'certifications'">
        <label class="block">Nama Sertifikasi *<input v-model="form.title" required class="input mt-1" /></label>
        <label class="block">Lembaga / Penerbit *<input v-model="form.org" required class="input mt-1" /></label>
      </template>

      <p v-if="formError" role="alert" class="rounded-xl border border-red-500/25 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-500">
        {{ formError }}
      </p>

      <div class="sticky bottom-0 flex justify-end gap-2 border-t divider bg-white pt-3 dark:bg-surface-cardDark">
        <button type="button" class="btn-ghost" @click="emit('close')">Batal</button>
        <button type="submit" class="btn-primary" :disabled="saving">{{ saving ? 'Menyimpan…' : 'Simpan perubahan' }}</button>
      </div>
    </form>
  </BaseModal>
</template>
