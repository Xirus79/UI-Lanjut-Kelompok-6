<script setup>
import { ref, computed } from 'vue'
import { getMember, endorseSkill, updateMember } from '../services/api'
import { useAuth } from '../composables/useAuth'
import { useToast } from '../composables/useToast'
import { allProjects, applyEndorse } from '../logic'
import StateBox from '../components/StateBox.vue'
import ProjectCard from '../components/ProjectCard.vue'
import ContactModal from '../components/ContactModal.vue'
import CvSectionModal from '../components/CvSectionModal.vue'
const props = defineProps({ id: String })
const { isAdmin, logout } = useAuth()
const { push } = useToast()
const m = ref(null), loading = ref(true), error = ref(false), contact = ref(false), busy = ref(false)
const editor = ref(null), saving = ref(false)
const key = `endorse-${props.id}`
const mine = ref(JSON.parse(localStorage.getItem(key) || '[]'))
const projects = computed(() => m.value ? allProjects([m.value]) : [])
const aboutList = computed(() => {
  if (!m.value) return []
  if (m.value.aboutParagraphs?.length) return m.value.aboutParagraphs
  return m.value.about ? [m.value.about] : []
})
async function load() {
  loading.value = true; error.value = false
  try { m.value = await getMember(props.id) } catch { error.value = true }
  loading.value = false
}
load()
async function toggle(name) {
  const on = mine.value.includes(name)
  busy.value = true
  try {
    await endorseSkill(props.id, name, on ? -1 : 1)
    m.value.skills = applyEndorse(m.value.skills, name, on ? -1 : 1)
    mine.value = on ? mine.value.filter(n => n !== name) : [...mine.value, name]
    localStorage.setItem(key, JSON.stringify(mine.value))
    push(on ? `Endorse ${name} dibatalkan` : `Kamu endorse ${name}`)
  } catch { push('Gagal menyimpan endorse', 'error') }
  busy.value = false
}
const openEditor = (section, itemIndex = -1) => {
  if (!isAdmin.value) return
  editor.value = { section, itemIndex }
}
async function saveSection(patch) {
  if (!isAdmin.value || !m.value) return
  saving.value = true
  try {
    const updated = await updateMember({ ...m.value, ...patch })
    m.value = updated
    editor.value = null
    push('Perubahan CV disimpan')
  } catch { push('Gagal menyimpan perubahan ke API', 'error') }
  saving.value = false
}
async function removeItem(field, index, label) {
  if (!isAdmin.value || !m.value) return
  if (!confirm(`Hapus "${label}"?`)) return
  saving.value = true
  try {
    const list = (m.value[field] || []).filter((_, i) => i !== index)
    const updated = await updateMember({ ...m.value, [field]: list })
    m.value = updated
    push('Data dihapus')
  } catch { push('Gagal menghapus data di API', 'error') }
  saving.value = false
}
</script>
<template>
  <StateBox :loading="loading" :error="error" :empty="!m" @retry="load">
    <div v-if="m" class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <router-link to="/tim" class="btn-ghost -ml-2">← Kembali ke daftar tim</router-link>
        <div v-if="isAdmin" class="flex flex-wrap items-center gap-2 rounded-xl border border-li/25 bg-li/5 px-3 py-1.5 text-xs dark:border-sun/30 dark:bg-sun/10">
          <span class="font-semibold text-li dark:text-sun">Mode Admin</span>
          <span class="hidden opacity-75 sm:inline">· Klik Edit / Tambah di tiap kontainer</span>
          <router-link to="/admin" class="btn-outline !px-2.5 !py-0.5 !text-xs">Panel Admin</router-link>
          <button class="btn-ghost !px-2 !py-0.5 !text-xs" @click="logout">Keluar</button>
        </div>
      </div>

      <div class="grid gap-4 lg:grid-cols-[320px_1fr]">
        <aside class="min-w-0 space-y-4">
          <div class="card p-5">
            <div class="flex items-start justify-between gap-2">
              <img v-if="m.photo" :src="m.photo" :alt="`Foto ${m.name}`" class="h-24 w-24 rounded-3xl object-cover" />
              <span v-else class="grid h-24 w-24 place-items-center rounded-3xl bg-li text-4xl font-bold text-sun">{{ m.name[0] }}</span>
              <button v-if="isAdmin" class="btn-outline !px-2.5 !py-1 !text-xs" @click="openEditor('profile')">Edit</button>
            </div>
            <h1 class="mt-3 font-display text-2xl font-bold leading-snug">{{ m.name }}</h1>
            <p class="font-medium text-li dark:text-sun">{{ m.role }}</p>
            <p v-if="m.headline" class="mt-1 text-xs opacity-75">{{ m.headline }}</p>
            <p v-if="!m.aboutParagraphs?.length && m.about" class="mt-3 text-sm leading-relaxed">{{ m.about }}</p>
            <dl v-if="m.quickInfo?.length" class="mt-4 space-y-2 rounded-xl border border-black/10 bg-black/[0.02] p-3 text-xs dark:border-white/10 dark:bg-white/[0.03]">
              <div v-for="q in m.quickInfo" :key="q.label" class="border-b border-black/5 pb-2 last:border-none last:pb-0 dark:border-white/5">
                <dt class="text-[10px] font-semibold uppercase tracking-wider opacity-60">{{ q.label }}</dt>
                <dd class="mt-0.5 font-semibold">{{ q.value }}</dd>
              </div>
            </dl>
            <div v-if="m.location || m.email || m.phone" class="mt-3 space-y-1 text-xs opacity-80">
              <p v-if="m.location && !m.quickInfo?.length">{{ m.location }}</p>
              <p v-if="m.email" class="break-all">{{ m.email }}</p>
              <p v-if="m.phone">{{ m.phone }}</p>
            </div>
            <div class="mt-4 flex flex-wrap gap-2">
              <button class="btn-primary" @click="contact = true">Hubungi</button>
              <a v-if="m.linkedin" :href="m.linkedin" target="_blank" rel="noopener" class="btn-outline">LinkedIn</a>
              <a v-if="m.github" :href="m.github" target="_blank" rel="noopener" class="btn-outline">GitHub</a>
            </div>
          </div>

          <div class="card p-5">
            <div class="flex items-center justify-between gap-2">
              <h2 class="font-semibold">Skill &amp; Endorse</h2>
              <button v-if="isAdmin" class="btn-outline !px-2.5 !py-1 !text-xs" @click="openEditor('skills')">Edit</button>
            </div>
            <p class="mt-1 text-xs opacity-70">Endorse = dukungan bahwa skill ini memang dikuasai. Klik lagi untuk membatalkan.</p>
            <p v-if="!m.skills?.length" class="mt-3 text-xs opacity-60">Belum ada skill.</p>
            <div v-for="s in m.skills" :key="s.name" class="mt-3 flex items-center justify-between gap-2 text-sm">
              <span class="min-w-0">
                <span class="font-medium">{{ s.name }}</span> ({{ s.endorsements }})
                <span v-if="s.desc" class="block text-xs opacity-70">{{ s.desc }}</span>
              </span>
              <button :disabled="busy" :aria-pressed="mine.includes(s.name)" :class="mine.includes(s.name) ? 'btn-primary shrink-0' : 'btn-outline shrink-0'" @click="toggle(s.name)">
                {{ mine.includes(s.name) ? 'Batalkan' : 'Endorse' }}
              </button>
            </div>
          </div>
        </aside>

        <div class="min-w-0 space-y-4">
          <section v-if="m.aboutParagraphs?.length || m.highlights?.length || isAdmin" class="card p-5">
            <div class="flex items-center justify-between gap-2">
              <h2 class="font-display text-xl font-bold">Tentang Saya</h2>
              <button v-if="isAdmin" class="btn-outline !px-2.5 !py-1 !text-xs" @click="openEditor('about')">Edit</button>
            </div>
            <div v-if="aboutList.length" class="mt-3 space-y-3 text-sm leading-relaxed opacity-90">
              <p v-for="(para, idx) in aboutList" :key="idx">{{ para }}</p>
            </div>
            <p v-else-if="isAdmin" class="mt-2 text-xs opacity-60">Belum ada deskripsi Tentang Saya. Klik Edit untuk mengisi.</p>
            <div v-if="m.highlights?.length" class="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div v-for="h in m.highlights" :key="h.label" class="rounded-xl border border-black/10 p-3 dark:border-white/10">
                <p class="font-display text-xl font-bold text-li dark:text-sun">{{ h.value }}</p>
                <p class="mt-1 text-xs font-semibold">{{ h.label }}</p>
                <p v-if="h.sub" class="mt-0.5 text-[11px] opacity-70">{{ h.sub }}</p>
              </div>
            </div>
          </section>

          <section v-if="m.experience?.length || isAdmin" class="card p-5">
            <div class="flex items-center justify-between gap-2">
              <h2 class="font-display text-xl font-bold">Pengalaman Kerja, Akademik &amp; Organisasi</h2>
              <button v-if="isAdmin" class="btn-outline !px-2.5 !py-1 !text-xs" @click="openEditor('experience')">+ Tambah</button>
            </div>
            <p v-if="!m.experience?.length && isAdmin" class="mt-2 text-xs opacity-60">Belum ada pengalaman. Klik + Tambah untuk menambahkan.</p>
            <div v-if="m.experience?.length" class="mt-4 space-y-4">
              <article v-for="(e, idx) in m.experience" :key="`${e.title}-${idx}`" class="rounded-xl border border-black/10 p-4 text-sm dark:border-white/10">
                <div class="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 class="font-semibold text-base">{{ e.title }}</h3>
                    <p v-if="e.org" class="font-medium text-li dark:text-sun">{{ e.org }}</p>
                  </div>
                  <div class="flex flex-wrap items-center gap-1.5 text-xs">
                    <span v-if="e.period" class="rounded-full border border-black/10 px-2.5 py-0.5 dark:border-white/15">{{ e.period }}</span>
                    <span v-if="e.location" class="opacity-70">{{ e.location }}</span>
                    <span v-if="e.type" class="chip">{{ e.type }}</span>
                  </div>
                </div>
                <p v-if="e.desc" class="mt-2 leading-relaxed opacity-85">{{ e.desc }}</p>
                <ul v-if="e.points?.length" class="mt-2 list-disc space-y-1 pl-5 opacity-85">
                  <li v-for="(pt, pIdx) in e.points" :key="pIdx">{{ pt }}</li>
                </ul>
                <div v-if="e.tags?.length" class="mt-3 flex flex-wrap gap-1.5">
                  <span v-for="tag in e.tags" :key="tag" class="chip">{{ tag }}</span>
                </div>
                <div v-if="isAdmin" class="mt-3 flex justify-end gap-2 border-t border-black/5 pt-2 dark:border-white/10">
                  <button class="btn-ghost !px-2.5 !py-1 !text-xs" @click="openEditor('experience', idx)">Edit</button>
                  <button class="btn-ghost !px-2.5 !py-1 !text-xs text-red-600" :disabled="saving" @click="removeItem('experience', idx, e.title)">Hapus</button>
                </div>
              </article>
            </div>
          </section>

          <section v-if="projects.length || isAdmin" class="card p-5">
            <div class="flex items-center justify-between gap-2">
              <h2 class="font-display text-xl font-bold">Portofolio Proyek</h2>
              <button v-if="isAdmin" class="btn-outline !px-2.5 !py-1 !text-xs" @click="openEditor('projects')">+ Tambah</button>
            </div>
            <p v-if="!projects.length && isAdmin" class="mt-2 text-xs opacity-60">Belum ada proyek. Klik + Tambah untuk menambahkan.</p>
            <div v-if="projects.length" class="mt-4 grid gap-4 sm:grid-cols-2">
              <ProjectCard v-for="(p, idx) in projects" :key="p.id" :project="p">
                <template v-if="isAdmin" #admin>
                  <button class="btn-ghost ml-auto !px-2 !py-1 !text-xs" @click="openEditor('projects', idx)">Edit</button>
                  <button class="btn-ghost !px-2 !py-1 !text-xs text-red-600" :disabled="saving" @click="removeItem('projects', idx, p.title)">Hapus</button>
                </template>
              </ProjectCard>
            </div>
          </section>

          <section v-if="m.skillGroups?.length || isAdmin" class="card p-5">
            <div class="flex items-center justify-between gap-2">
              <h2 class="font-display text-xl font-bold">Keahlian &amp; Bahasa</h2>
              <button v-if="isAdmin" class="btn-outline !px-2.5 !py-1 !text-xs" @click="openEditor('skillGroups')">Edit</button>
            </div>
            <p v-if="!m.skillGroups?.length && isAdmin" class="mt-2 text-xs opacity-60">Belum ada kelompok Keahlian &amp; Bahasa. Klik Edit untuk menambahkan.</p>
            <div v-if="m.skillGroups?.length" class="mt-4 grid gap-4 md:grid-cols-3">
              <div v-for="g in m.skillGroups" :key="g.title" class="rounded-xl border border-black/10 p-4 dark:border-white/10">
                <h3 class="font-semibold">{{ g.title }}</h3>
                <p v-if="g.desc" class="mt-1 text-xs leading-relaxed opacity-75">{{ g.desc }}</p>
                <ul class="mt-3 space-y-2 text-xs">
                  <li v-for="item in g.items" :key="item.name" class="flex items-center justify-between gap-2 rounded-lg border border-black/10 px-2.5 py-2 dark:border-white/10">
                    <span class="font-medium">{{ item.name }}</span>
                    <span v-if="item.tag" class="shrink-0 font-semibold text-li dark:text-sun">{{ item.tag }}</span>
                  </li>
                </ul>
              </div>
            </div>
          </section>

          <section v-if="m.education?.length || isAdmin" class="card p-5">
            <div class="flex items-center justify-between gap-2">
              <h2 class="font-display text-xl font-bold">Pendidikan</h2>
              <button v-if="isAdmin" class="btn-outline !px-2.5 !py-1 !text-xs" @click="openEditor('education')">+ Tambah</button>
            </div>
            <p v-if="!m.education?.length && isAdmin" class="mt-2 text-xs opacity-60">Belum ada riwayat pendidikan. Klik + Tambah untuk menambahkan.</p>
            <div v-for="(e, idx) in m.education" :key="`${e.title}-${idx}`" class="mt-3 flex flex-wrap items-start justify-between gap-2 border-b border-black/5 pb-3 text-sm last:border-none last:pb-0 dark:border-white/10">
              <div class="min-w-0 flex-1">
                <b>{{ e.title }}</b>
                <p class="text-li dark:text-sun">{{ [e.org, e.period].filter(Boolean).join(' · ') }}</p>
                <p v-if="e.desc" class="mt-1 opacity-75">{{ e.desc }}</p>
              </div>
              <div v-if="isAdmin" class="flex shrink-0 gap-1">
                <button class="btn-ghost !px-2 !py-1 !text-xs" @click="openEditor('education', idx)">Edit</button>
                <button class="btn-ghost !px-2 !py-1 !text-xs text-red-600" :disabled="saving" @click="removeItem('education', idx, e.title)">Hapus</button>
              </div>
            </div>
          </section>

          <section v-if="m.certifications?.length || isAdmin" class="card p-5">
            <div class="flex items-center justify-between gap-2">
              <h2 class="font-display text-xl font-bold">Sertifikasi</h2>
              <button v-if="isAdmin" class="btn-outline !px-2.5 !py-1 !text-xs" @click="openEditor('certifications')">+ Tambah</button>
            </div>
            <p v-if="!m.certifications?.length && isAdmin" class="mt-2 text-xs opacity-60">Belum ada sertifikasi. Klik + Tambah untuk menambahkan.</p>
            <div v-for="(c, idx) in m.certifications" :key="`${c.title}-${idx}`" class="mt-3 flex flex-wrap items-start justify-between gap-2 border-b border-black/5 pb-3 text-sm last:border-none last:pb-0 dark:border-white/10">
              <div class="min-w-0 flex-1">
                <b>{{ c.title }}</b>
                <p class="opacity-80">{{ c.org }}</p>
              </div>
              <div v-if="isAdmin" class="flex shrink-0 gap-1">
                <button class="btn-ghost !px-2 !py-1 !text-xs" @click="openEditor('certifications', idx)">Edit</button>
                <button class="btn-ghost !px-2 !py-1 !text-xs text-red-600" :disabled="saving" @click="removeItem('certifications', idx, c.title)">Hapus</button>
              </div>
            </div>
          </section>
        </div>
      </div>
      <ContactModal v-if="contact" :member="m" @close="contact = false" />
      <CvSectionModal
        v-if="editor && isAdmin"
        :key="`${editor.section}-${editor.itemIndex}`"
        :section="editor.section"
        :item-index="editor.itemIndex"
        :member="m"
        :saving="saving"
        @close="editor = null"
        @save="saveSection"
      />
    </div>
  </StateBox>
</template>
