<script setup>
import { reactive, computed } from 'vue'
import BaseModal from './BaseModal.vue'
import { toList } from '../logic'

const props = defineProps({
  section: { type: String, required: true },
  member: { type: Object, required: true },
  itemIndex: { type: Number, default: -1 },
  saving: Boolean
})
const emit = defineEmits(['close', 'save'])

const categories = ['UI/UX', 'Frontend', 'Backend', 'Mobile', 'Data', 'Product', 'System Analyst']
const clone = v => JSON.parse(JSON.stringify(v))
const linesToList = s => String(s || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean)
const parasToList = s => String(s || '').split(/\r?\n\s*\r?\n/).map(x => x.trim()).filter(Boolean)

const isEditItem = computed(() => props.itemIndex >= 0)
const titles = {
  profile: 'Edit Profil & Info Ringkas',
  skills: 'Edit Skill & Endorse',
  about: 'Edit Tentang Saya & Sorotan',
  experience: () => (isEditItem.value ? 'Edit Pengalaman' : 'Tambah Pengalaman'),
  projects: () => (isEditItem.value ? 'Edit Proyek' : 'Tambah Proyek'),
  skillGroups: 'Edit Keahlian & Bahasa',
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
        level: Number.isFinite(Number(s.level)) ? Number(s.level) : 80,
        endorsements: Number(s.endorsements) || 0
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
  if (props.section === 'projects') {
    const cur = isEditItem.value ? (m.projects || [])[props.itemIndex] || {} : {}
    return {
      id: cur.id || '',
      title: cur.title || '',
      category: cur.category || 'Web App',
      meta: cur.meta || '',
      desc: cur.desc || '',
      background: cur.background || '',
      goal: cur.goal || '',
      contribution: cur.contribution || '',
      featuresText: (cur.features || []).join('\n'),
      stackText: (cur.stack || []).join(', '),
      demo: cur.demo || '',
      github: cur.github || '',
      image: cur.image || '',
      color: cur.color || '#0F766E',
      images: clone(cur.images || [])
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
  const m = props.member
  if (props.section === 'profile') {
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
        return {
          name,
          ...(desc && { desc }),
          level: Math.min(100, Math.max(0, Number(s.level) || 50)),
          endorsements: Math.max(0, Number(s.endorsements) || 0)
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

  if (props.section === 'projects') {
    const images = form.images
      .map(img => ({ src: img.src.trim(), caption: img.caption.trim() }))
      .filter(img => img.src)
    const entry = {
      id: form.id || `p-${Date.now()}`,
      title: form.title.trim(),
      category: form.category.trim(),
      ...(form.meta.trim() && { meta: form.meta.trim() }),
      desc: form.desc.trim(),
      background: form.background.trim(),
      goal: form.goal.trim(),
      contribution: form.contribution.trim(),
      features: linesToList(form.featuresText),
      stack: toList(form.stackText),
      color: form.color || '#0F766E',
      image: form.image.trim(),
      demo: form.demo.trim(),
      github: form.github.trim(),
      ...(images.length && { images })
    }
    const list = clone(m.projects || [])
    if (isEditItem.value) list[props.itemIndex] = entry
    else list.push(entry)
    emit('save', { projects: list })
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
      <!-- 1. Profil & Info Ringkas -->
      <template v-if="section === 'profile'">
        <div class="grid gap-3 sm:grid-cols-2">
          <label class="block">Nama lengkap *<input v-model="form.name" required class="input mt-1" /></label>
          <label class="block">Role / Jabatan *<input v-model="form.role" required class="input mt-1" /></label>
          <label class="block">Kategori filter *
            <select v-model="form.category" class="input mt-1">
              <option v-for="c in categories" :key="c" :value="c">{{ c }}</option>
            </select>
          </label>
          <label class="block">Email *<input v-model="form.email" type="email" required class="input mt-1" /></label>
          <label class="block">Telepon / WhatsApp<input v-model="form.phone" placeholder="+62 8xx-xxxx-xxxx" class="input mt-1" /></label>
          <label class="block">Lokasi / Domisili<input v-model="form.location" class="input mt-1" /></label>
        </div>
        <label class="block">Headline<input v-model="form.headline" class="input mt-1" /></label>
        <div class="grid gap-3 sm:grid-cols-2">
          <label class="block">URL Foto (contoh: /affan/foto.png)<input v-model="form.photo" class="input mt-1" /></label>
          <label class="block">URL LinkedIn<input v-model="form.linkedin" class="input mt-1" /></label>
        </div>
        <label class="block">URL GitHub<input v-model="form.github" class="input mt-1" /></label>

        <div class="rounded-xl border border-black/10 p-3 dark:border-white/10">
          <div class="flex items-center justify-between gap-2">
            <span class="font-semibold">Kotak Info Ringkas</span>
            <button type="button" class="btn-outline !px-2.5 !py-1 !text-xs" @click="form.quickInfo.push({ label: '', value: '' })">+ Tambah baris</button>
          </div>
          <p v-if="!form.quickInfo.length" class="mt-2 text-xs opacity-60">Belum ada info ringkas (opsional, misal Domisili, Kampus, Fokus Utama, Bahasa).</p>
          <div v-for="(q, i) in form.quickInfo" :key="i" class="mt-2 flex flex-wrap items-center gap-2 sm:flex-nowrap">
            <input v-model="q.label" placeholder="Label (mis. Kampus)" class="input sm:w-40" />
            <input v-model="q.value" placeholder="Nilai (mis. Telkom University Jakarta)" class="input flex-1" />
            <button type="button" class="btn-ghost !px-2 text-red-600" @click="form.quickInfo.splice(i, 1)" aria-label="Hapus baris">✕</button>
          </div>
        </div>
      </template>

      <!-- 2. Skill & Endorse -->
      <template v-else-if="section === 'skills'">
        <div class="flex items-center justify-between gap-2">
          <p class="text-xs opacity-70">Jumlah endorse yang sudah ada akan tetap dipertahankan.</p>
          <button type="button" class="btn-outline !px-2.5 !py-1 !text-xs" @click="form.skills.push({ name: '', desc: '', level: 80, endorsements: 0 })">+ Tambah skill</button>
        </div>
        <div v-for="(s, i) in form.skills" :key="i" class="space-y-2 rounded-xl border border-black/10 p-3 dark:border-white/10">
          <div class="flex flex-wrap items-center gap-2">
            <input v-model="s.name" placeholder="Nama skill *" required class="input flex-1" />
            <input v-model.number="s.level" type="number" min="0" max="100" title="Level (0-100)" class="input w-20" />
            <span class="chip">Endorse: {{ s.endorsements }}</span>
            <button type="button" class="btn-ghost !px-2 text-red-600" @click="form.skills.splice(i, 1)">Hapus</button>
          </div>
          <input v-model="s.desc" placeholder="Deskripsi singkat (opsional)" class="input" />
        </div>
      </template>

      <!-- 3. Tentang Saya & Sorotan -->
      <template v-else-if="section === 'about'">
        <label class="block">
          Paragraf Tentang Saya <span class="text-xs opacity-60">(pisahkan paragraf dengan 1 baris kosong)</span>
          <textarea v-model="form.aboutText" rows="6" class="input mt-1 leading-relaxed" />
        </label>
        <div class="rounded-xl border border-black/10 p-3 dark:border-white/10">
          <div class="flex items-center justify-between gap-2">
            <span class="font-semibold">Kartu Sorotan (Highlight)</span>
            <button type="button" class="btn-outline !px-2.5 !py-1 !text-xs" @click="form.highlights.push({ value: '', label: '', sub: '' })">+ Tambah kartu</button>
          </div>
          <p v-if="!form.highlights.length" class="mt-2 text-xs opacity-60">Belum ada kartu sorotan (misal IPK, jumlah proyek, framework utama).</p>
          <div v-for="(h, i) in form.highlights" :key="i" class="mt-2 grid gap-2 rounded-lg border border-black/10 p-2.5 sm:grid-cols-[1fr_1fr_1.4fr_auto] dark:border-white/10">
            <input v-model="h.value" placeholder="Nilai (mis. 4 Proyek)" class="input" />
            <input v-model="h.label" placeholder="Judul (mis. Proyek Web)" class="input" />
            <input v-model="h.sub" placeholder="Keterangan (opsional)" class="input" />
            <button type="button" class="btn-ghost !px-2 text-red-600" @click="form.highlights.splice(i, 1)" aria-label="Hapus kartu">✕</button>
          </div>
        </div>
      </template>

      <!-- 4. Pengalaman -->
      <template v-else-if="section === 'experience'">
        <div class="grid gap-3 sm:grid-cols-2">
          <label class="block">Jabatan / Peran *<input v-model="form.title" required class="input mt-1" /></label>
          <label class="block">Organisasi / Perusahaan<input v-model="form.org" class="input mt-1" /></label>
          <label class="block">Periode<input v-model="form.period" placeholder="Sep 2025 – Des 2026" class="input mt-1" /></label>
          <label class="block">Lokasi<input v-model="form.location" placeholder="Jakarta, Indonesia" class="input mt-1" /></label>
        </div>
        <label class="block">Jenis / Badge <span class="text-xs opacity-60">(contoh: Akademik, Organisasi, Magang, Kerja)</span>
          <input v-model="form.type" class="input mt-1" />
        </label>
        <label class="block">Deskripsi singkat<textarea v-model="form.desc" rows="2" class="input mt-1" /></label>
        <label class="block">Poin-poin tugas <span class="text-xs opacity-60">(1 baris = 1 poin bullet)</span>
          <textarea v-model="form.pointsText" rows="4" class="input mt-1" />
        </label>
        <label class="block">Tag <span class="text-xs opacity-60">(pisahkan dengan koma)</span>
          <input v-model="form.tagsText" placeholder="MySQL, Database, DWBI" class="input mt-1" />
        </label>
      </template>

      <!-- 5. Proyek -->
      <template v-else-if="section === 'projects'">
        <div class="grid gap-3 sm:grid-cols-2">
          <label class="block">Judul proyek *<input v-model="form.title" required class="input mt-1" /></label>
          <label class="block">Kategori *<input v-model="form.category" required placeholder="Web App / Sistem Informasi" class="input mt-1" /></label>
          <label class="block">Meta / Tahun<input v-model="form.meta" placeholder="2026 · F.Psi UI" class="input mt-1" /></label>
          <label class="block">Warna banner cadangan
            <div class="mt-1 flex items-center gap-2">
              <input v-model="form.color" type="color" class="h-9 w-12 cursor-pointer rounded border border-gray-300 bg-transparent p-0.5 dark:border-gray-600" />
              <input v-model="form.color" class="input flex-1 font-mono" />
            </div>
          </label>
        </div>
        <label class="block">Deskripsi singkat *<textarea v-model="form.desc" required rows="2" class="input mt-1" /></label>
        <label class="block">Latar belakang<textarea v-model="form.background" rows="2" class="input mt-1" /></label>
        <label class="block">Tujuan<textarea v-model="form.goal" rows="2" class="input mt-1" /></label>
        <label class="block">Kontribusi anggota<textarea v-model="form.contribution" rows="2" class="input mt-1" /></label>
        <label class="block">Fitur <span class="text-xs opacity-60">(1 baris = 1 fitur)</span>
          <textarea v-model="form.featuresText" rows="3" class="input mt-1" />
        </label>
        <label class="block">Tech Stack <span class="text-xs opacity-60">(pisahkan dengan koma)</span>
          <input v-model="form.stackText" placeholder="Laravel, MySQL, Blade" class="input mt-1" />
        </label>
        <div class="grid gap-3 sm:grid-cols-2">
          <label class="block">URL Website / Demo<input v-model="form.demo" placeholder="https://..." class="input mt-1" /></label>
          <label class="block">URL GitHub<input v-model="form.github" placeholder="https://github.com/..." class="input mt-1" /></label>
        </div>
        <label class="block">URL Cover Gambar<input v-model="form.image" placeholder="/affan/fruvit.png" class="input mt-1" /></label>

        <div class="rounded-xl border border-black/10 p-3 dark:border-white/10">
          <div class="flex items-center justify-between gap-2">
            <span class="font-semibold">Galeri Gambar Detail (opsional)</span>
            <button type="button" class="btn-outline !px-2.5 !py-1 !text-xs" @click="form.images.push({ src: '', caption: '' })">+ Tambah gambar</button>
          </div>
          <div v-for="(img, i) in form.images" :key="i" class="mt-2 flex flex-wrap items-center gap-2 sm:flex-nowrap">
            <input v-model="img.src" placeholder="/affan/gambar.jpg" class="input sm:w-48" />
            <input v-model="img.caption" placeholder="Keterangan gambar" class="input flex-1" />
            <button type="button" class="btn-ghost !px-2 text-red-600" @click="form.images.splice(i, 1)" aria-label="Hapus gambar">✕</button>
          </div>
        </div>
      </template>

      <!-- 6. Keahlian & Bahasa -->
      <template v-else-if="section === 'skillGroups'">
        <div class="flex items-center justify-between gap-2">
          <p class="text-xs opacity-70">Kolom label di kanan bersifat opsional (misal untuk level bahasa: Native, Intermediate, Basic).</p>
          <button type="button" class="btn-outline !px-2.5 !py-1 !text-xs" @click="form.skillGroups.push({ title: '', desc: '', items: [{ name: '', tag: '' }] })">+ Tambah grup</button>
        </div>
        <div v-for="(g, gi) in form.skillGroups" :key="gi" class="space-y-2 rounded-xl border border-black/10 p-3 dark:border-white/10">
          <div class="flex items-center gap-2">
            <input v-model="g.title" placeholder="Judul grup (mis. Pengembangan Web) *" required class="input flex-1 font-semibold" />
            <button type="button" class="btn-ghost !px-2 text-red-600" @click="form.skillGroups.splice(gi, 1)">Hapus grup</button>
          </div>
          <input v-model="g.desc" placeholder="Deskripsi singkat grup (opsional)" class="input" />
          <div class="space-y-1.5 pt-1">
            <div v-for="(item, ii) in g.items" :key="ii" class="flex items-center gap-2">
              <input v-model="item.name" placeholder="Nama keahlian / bahasa" class="input flex-1" />
              <input v-model="item.tag" placeholder="Label (opsional)" class="input w-32" />
              <button type="button" class="btn-ghost !px-2 text-red-600" @click="g.items.splice(ii, 1)" aria-label="Hapus item">✕</button>
            </div>
            <button type="button" class="btn-ghost !px-2 !py-1 !text-xs" @click="g.items.push({ name: '', tag: '' })">+ Tambah item</button>
          </div>
        </div>
      </template>

      <!-- 7. Pendidikan -->
      <template v-else-if="section === 'education'">
        <label class="block">Jenjang / Nama Sekolah *<input v-model="form.title" required placeholder="S1 Sistem Informasi (Semester 7)" class="input mt-1" /></label>
        <div class="grid gap-3 sm:grid-cols-2">
          <label class="block">Institusi / Kampus<input v-model="form.org" placeholder="Telkom University Jakarta" class="input mt-1" /></label>
          <label class="block">Periode / IPK<input v-model="form.period" placeholder="2023 – sekarang · IPK 3.75 / 4.00" class="input mt-1" /></label>
        </div>
        <label class="block">Deskripsi (opsional)<textarea v-model="form.desc" rows="2" class="input mt-1" /></label>
      </template>

      <!-- 8. Sertifikasi -->
      <template v-else-if="section === 'certifications'">
        <label class="block">Nama Sertifikasi *<input v-model="form.title" required class="input mt-1" /></label>
        <label class="block">Lembaga / Penerbit *<input v-model="form.org" required class="input mt-1" /></label>
      </template>

      <div class="sticky bottom-0 flex justify-end gap-2 border-t border-black/10 bg-white pt-3 dark:border-white/10 dark:bg-[#1E1626]">
        <button type="button" class="btn-ghost" @click="emit('close')">Batal</button>
        <button type="submit" class="btn-primary" :disabled="saving">{{ saving ? 'Menyimpan…' : 'Simpan perubahan' }}</button>
      </div>
    </form>
  </BaseModal>
</template>
