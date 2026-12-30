<script setup>
import { ref, computed, watch } from 'vue'
import {
  getMember,
  getProjects,
  getProjectMembers,
  getMembers,
  patchMember
} from '../services/api'
import { useAuth } from '../composables/useAuth'
import { useToast } from '../composables/useToast'
import { getInitials, enrichProjects, getProjectsForMember } from '../logic'
import StateBox from '../components/StateBox.vue'
import ProjectCard from '../components/ProjectCard.vue'
import CategoryBadge from '../components/CategoryBadge.vue'
import TechnologyBadge from '../components/TechnologyBadge.vue'
import ContactModal from '../components/ContactModal.vue'
import CvSectionModal from '../components/CvSectionModal.vue'

const props = defineProps({ id: String })
const { isAdmin, logout } = useAuth()
const { push } = useToast()

const member = ref(null)
const allMembers = ref([])
const allProjects = ref([])
const allRelations = ref([])
const loading = ref(true)
const error = ref(false)
const errorMessage = ref('')
const contactOpen = ref(false)
const editor = ref(null)
const saving = ref(false)
const showAllSkills = ref(false)

const visibleSkills = computed(() => {
  const list = member.value?.skills || []
  return showAllSkills.value ? list : list.slice(0, 5)
})

const skillLevelLabel = level => {
  const n = Number(level) || 0
  if (n >= 85) return 'Mahir'
  if (n >= 65) return 'Menengah'
  return 'Dasar'
}

const memberProjects = computed(() => {
  if (!member.value) return []
  const related = getProjectsForMember(member.value.id, allProjects.value, allRelations.value)
  return enrichProjects(related, allRelations.value, allMembers.value)
})

const aboutList = computed(() => {
  if (!member.value) return []
  if (member.value.aboutParagraphs?.length) return member.value.aboutParagraphs
  return member.value.about ? [member.value.about] : []
})

let loadSeq = 0

async function load(targetId = props.id) {
  const seq = ++loadSeq
  loading.value = true
  error.value = false
  errorMessage.value = ''
  member.value = null
  allProjects.value = []
  allRelations.value = []
  allMembers.value = []
  contactOpen.value = false
  editor.value = null
  showAllSkills.value = false

  if (!targetId) {
    error.value = true
    errorMessage.value = 'ID anggota tidak valid.'
    loading.value = false
    return
  }

  try {
    const [m, projects, relations, members] = await Promise.all([
      getMember(targetId),
      getProjects(),
      getProjectMembers(),
      getMembers()
    ])
    if (seq !== loadSeq) return
    member.value = m
    allProjects.value = Array.isArray(projects) ? projects : []
    allRelations.value = Array.isArray(relations) ? relations : []
    allMembers.value = Array.isArray(members) ? members : []
    if (m?.name) document.title = `${m.name} — PortoLink`
  } catch (err) {
    if (seq !== loadSeq) return
    error.value = true
    errorMessage.value = err?.response?.status === 404
      ? 'Profil anggota tidak ditemukan.'
      : 'Gagal memuat profil dari JSON Server. Pastikan API berjalan di http://localhost:3001.'
  } finally {
    if (seq === loadSeq) loading.value = false
  }
}

watch(() => props.id, newId => {
  load(newId)
}, { immediate: true })

const openEditor = (section, itemIndex = -1) => {
  if (!isAdmin.value) return
  editor.value = { section, itemIndex }
}

async function saveSection(patch) {
  if (!isAdmin.value || !member.value) return
  saving.value = true
  try {
    const updated = await patchMember(member.value.id, patch)
    member.value = updated
    editor.value = null
    push('Perubahan profil disimpan')
  } catch {
    push('Gagal menyimpan perubahan ke API', 'error')
  } finally {
    saving.value = false
  }
}

async function removeItem(field, index, label) {
  if (!isAdmin.value || !member.value) return
  if (!confirm(`Hapus "${label}"?`)) return
  saving.value = true
  try {
    const list = (member.value[field] || []).filter((_, i) => i !== index)
    const updated = await patchMember(member.value.id, { [field]: list })
    member.value = updated
    push('Data dihapus')
  } catch {
    push('Gagal menghapus data di API', 'error')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <StateBox
    :loading="loading"
    :error="error"
    :error-message="errorMessage"
    :empty="!member"
    loading-variant="text"
    empty-title="Anggota tidak ditemukan"
    @retry="load"
  >
    <div v-if="member" class="space-y-6">
      <!-- Top Bar -->
      <div class="flex flex-wrap items-center justify-between gap-3">
        <router-link to="/tim" class="btn-ghost -ml-2 !text-xs">← Kembali ke daftar tim</router-link>
        <div
          v-if="isAdmin"
          class="flex flex-wrap items-center gap-2 rounded-xl border border-gold-500/30 bg-gold-500/10 px-3.5 py-1.5 text-xs"
        >
          <span class="font-semibold text-gold-600 dark:text-gold-300">Mode Admin</span>
          <span class="hidden muted sm:inline">· Klik Edit / + Tambah di tiap bagian</span>
          <router-link to="/admin" class="btn-outline !px-2.5 !py-1 !text-xs">Panel Admin</router-link>
          <button type="button" class="btn-ghost !px-2 !py-1 !text-xs" @click="logout">Keluar</button>
        </div>
      </div>

      <!-- Profile Header Card -->
      <section class="card overflow-hidden">
        <div
          class="h-24 bg-gradient-to-r from-plum-800/80 via-plum-700/60 to-gold-500/15 sm:h-28 dark:from-plum-800/90 dark:via-plum-700/40 dark:to-gold-400/10"
          aria-hidden="true"
        />
        <div class="px-6 pb-6 sm:px-8 sm:pb-8">
          <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <img
              v-if="member.photo"
              :src="member.photo"
              :alt="`Foto ${member.name}`"
              class="-mt-12 h-24 w-24 shrink-0 rounded-3xl border-4 border-white object-cover object-top shadow-md sm:-mt-14 sm:h-28 sm:w-28 dark:border-surface-cardDark"
            />
            <span
              v-else
              class="-mt-12 grid h-24 w-24 shrink-0 place-items-center rounded-3xl border-4 border-white bg-gradient-to-br from-plum-700 to-plum-900 font-display text-3xl font-bold text-gold-300 shadow-md sm:-mt-14 sm:h-28 sm:w-28 dark:border-surface-cardDark"
            >
              {{ getInitials(member.name) }}
            </span>

            <div class="flex flex-wrap gap-2">
              <button type="button" class="btn-primary" @click="contactOpen = true">Hubungi</button>
              <a
                v-if="member.github"
                :href="member.github"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-outline"
              >
                GitHub ↗
              </a>
              <a
                v-if="member.linkedin"
                :href="member.linkedin"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-outline"
              >
                LinkedIn ↗
              </a>
              <button
                v-if="isAdmin"
                type="button"
                class="btn-ghost border divider !text-xs"
                @click="openEditor('profile')"
              >
                Edit Profil
              </button>
            </div>
          </div>

          <div class="mt-4 min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <CategoryBadge :label="member.category || member.role" accent="gold" />
              <span v-if="member.location" class="text-xs muted">· {{ member.location }}</span>
            </div>
            <h1 class="mt-2 font-display text-2xl font-bold leading-tight sm:text-3xl">
              {{ member.name }}
            </h1>
            <p class="mt-1 text-sm font-medium text-plum-700 sm:text-base dark:text-gold-300">
              {{ member.role }}
            </p>
            <p v-if="member.headline" class="mt-1 text-xs muted sm:text-sm">{{ member.headline }}</p>
          </div>
        </div>
      </section>

      <!-- Main Grid -->
      <div class="grid gap-6 lg:grid-cols-[320px_1fr]">
        <!-- Sidebar -->
        <aside class="min-w-0 space-y-5">
          <!-- Contact & Quick Info -->
          <div class="card space-y-4 p-5">
            <h2 class="font-display text-base font-bold">Informasi Ringkas</h2>
            <dl v-if="member.quickInfo?.length" class="space-y-2.5 text-xs">
              <div
                v-for="q in member.quickInfo"
                :key="q.label"
                class="border-b divider pb-2 last:border-none last:pb-0"
              >
                <dt class="text-[10px] font-semibold uppercase tracking-wider muted">{{ q.label }}</dt>
                <dd class="mt-0.5 font-semibold">{{ q.value }}</dd>
              </div>
            </dl>

            <div class="space-y-2 text-xs">
              <div v-if="member.email" class="flex flex-col">
                <span class="text-[10px] font-semibold uppercase tracking-wider muted">Email</span>
                <a :href="`mailto:${member.email}`" class="mt-0.5 break-all font-medium hover:text-plum-700 hover:underline dark:hover:text-gold-300">
                  {{ member.email }}
                </a>
              </div>
              <div v-if="member.phone" class="flex flex-col">
                <span class="text-[10px] font-semibold uppercase tracking-wider muted">Telepon</span>
                <span class="mt-0.5 font-medium">{{ member.phone }}</span>
              </div>
              <div v-if="member.location && !member.quickInfo?.length" class="flex flex-col">
                <span class="text-[10px] font-semibold uppercase tracking-wider muted">Lokasi</span>
                <span class="mt-0.5 font-medium">{{ member.location }}</span>
              </div>
              <div class="flex flex-col pt-1">
                <span class="text-[10px] font-semibold uppercase tracking-wider muted">Proyek Terkait</span>
                <span class="mt-0.5 font-semibold text-plum-700 dark:text-gold-400">
                  {{ memberProjects.length }} proyek terhubung
                </span>
              </div>
            </div>
          </div>

        </aside>

        <!-- Main Content -->
        <div class="min-w-0 space-y-6">
          <!-- About -->
          <section v-if="aboutList.length || member.highlights?.length || isAdmin" class="card p-6">
            <div class="flex items-center justify-between gap-2">
              <h2 class="font-display text-xl font-bold">Tentang</h2>
              <button
                v-if="isAdmin"
                type="button"
                class="btn-outline !px-2.5 !py-1 !text-xs"
                @click="openEditor('about')"
              >
                Edit
              </button>
            </div>
            <div v-if="aboutList.length" class="mt-3 space-y-3 text-sm leading-relaxed muted">
              <p v-for="(para, idx) in aboutList" :key="idx">{{ para }}</p>
            </div>
            <p v-else-if="isAdmin" class="mt-2 text-xs muted">Belum ada deskripsi. Klik Edit untuk mengisi.</p>

            <div v-if="member.highlights?.length" class="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div
                v-for="h in member.highlights"
                :key="h.label"
                class="rounded-xl border divider bg-black/[0.015] p-3.5 dark:bg-white/[0.02]"
              >
                <p class="font-display text-xl font-bold text-plum-700 dark:text-gold-400">{{ h.value }}</p>
                <p class="mt-1 text-xs font-semibold">{{ h.label }}</p>
                <p v-if="h.sub" class="mt-0.5 text-[11px] muted">{{ h.sub }}</p>
              </div>
            </div>
          </section>

          <!-- Portfolio Projects (from projectMembers relation API) -->
          <section class="card p-6">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 class="font-display text-xl font-bold">Portofolio Proyek</h2>
                <p class="mt-0.5 text-xs muted">
                  Seluruh proyek yang memiliki relasi dengan {{ member.name }} (individual &amp; kolaboratif).
                </p>
              </div>
              <div class="flex items-center gap-2">
                <CategoryBadge :label="`${memberProjects.length} Proyek`" accent="gold" />
                <router-link v-if="isAdmin" to="/admin?tab=projects" class="btn-outline !px-2.5 !py-1 !text-xs">
                  Kelola Proyek
                </router-link>
              </div>
            </div>

            <div v-if="memberProjects.length" class="mt-5 grid gap-4 sm:grid-cols-2">
              <div v-for="p in memberProjects" :key="p.id" class="flex flex-col gap-2">
                <ProjectCard :project="p">
                  <template v-if="isAdmin" #corner>
                    <router-link
                      :to="`/proyek/${p.id}`"
                      class="inline-flex items-center rounded-xl border border-[#191420]/15 bg-white/90 px-2.5 py-1 text-xs font-semibold text-[#191420] shadow-sm backdrop-blur-sm transition hover:border-plum-400 hover:text-plum-800 dark:border-white/20 dark:bg-[#191321]/85 dark:text-[#F4EFF8] dark:hover:border-gold-400/50 dark:hover:text-gold-300"
                    >
                      Edit
                    </router-link>
                  </template>
                </ProjectCard>
                <p v-if="p.memberRelation?.contributionRole" class="px-1 text-[11px] muted">
                  Peran: <b class="text-plum-700 dark:text-gold-300">{{ p.memberRelation.contributionRole }}</b>
                </p>
              </div>
            </div>
            <p v-else class="mt-4 rounded-xl border border-dashed divider p-6 text-center text-sm muted">
              Belum ada proyek yang terhubung dengan anggota ini.
            </p>
          </section>

          <!-- Individual Skills -->
          <section v-if="member.skills?.length || isAdmin" class="card p-6">
            <div class="flex items-center justify-between gap-2">
              <h2 class="font-display text-xl font-bold">Keahlian Utama</h2>
              <button
                v-if="isAdmin"
                type="button"
                class="btn-outline !px-2.5 !py-1 !text-xs"
                @click="openEditor('skills')"
              >
                Edit
              </button>
            </div>
            <p v-if="!member.skills?.length && isAdmin" class="mt-2 text-xs muted">
              Belum ada keahlian utama. Klik Edit untuk menambahkan.
            </p>
            <div v-if="member.skills?.length" class="mt-4 grid gap-3 sm:grid-cols-2">
              <article
                v-for="(skill, sIdx) in visibleSkills"
                :key="`${typeof skill === 'string' ? skill : skill.name}-${sIdx}`"
                class="rounded-xl border divider p-3.5"
              >
                <div class="flex items-start justify-between gap-2">
                  <h3 class="text-sm font-semibold">
                    {{ typeof skill === 'string' ? skill : skill.name }}
                  </h3>
                  <span
                    v-if="typeof skill === 'object' && skill.level !== undefined && skill.level !== null && skill.level !== ''"
                    class="shrink-0 rounded-full bg-plum-700/[0.08] px-2 py-0.5 text-[11px] font-semibold text-plum-700 dark:bg-gold-400/10 dark:text-gold-300"
                  >
                    {{ skillLevelLabel(skill.level) }}
                  </span>
                </div>
                <p v-if="typeof skill === 'object' && skill.desc" class="mt-1 text-xs leading-relaxed muted">
                  {{ skill.desc }}
                </p>
              </article>
            </div>
            <button
              v-if="member.skills?.length > 5"
              type="button"
              class="btn-ghost mt-3 !px-3 !py-1.5 !text-xs text-plum-700 dark:text-gold-400"
              @click="showAllSkills = !showAllSkills"
            >
              {{ showAllSkills ? 'Tampilkan lebih sedikit' : `Lihat semua keahlian (${member.skills.length})` }}
            </button>
          </section>

          <!-- Skill Groups -->
          <section v-if="member.skillGroups?.length || isAdmin" class="card p-6">
            <div class="flex items-center justify-between gap-2">
              <h2 class="font-display text-xl font-bold">Keahlian &amp; Bahasa</h2>
              <button
                v-if="isAdmin"
                type="button"
                class="btn-outline !px-2.5 !py-1 !text-xs"
                @click="openEditor('skillGroups')"
              >
                Edit
              </button>
            </div>
            <p v-if="!member.skillGroups?.length && isAdmin" class="mt-2 text-xs muted">
              Belum ada kategori keahlian. Klik Edit untuk menambahkan.
            </p>
            <div v-if="member.skillGroups?.length" class="mt-4 grid gap-4 md:grid-cols-3">
              <div v-for="g in member.skillGroups" :key="g.title" class="rounded-xl border divider p-4">
                <h3 class="font-display text-sm font-bold">{{ g.title }}</h3>
                <p v-if="g.desc" class="mt-1 text-xs leading-relaxed muted">{{ g.desc }}</p>
                <ul class="mt-3 space-y-2 text-xs">
                  <li
                    v-for="item in g.items"
                    :key="item.name"
                    class="flex items-center justify-between gap-2 rounded-lg border divider px-2.5 py-2"
                  >
                    <span class="font-medium">{{ item.name }}</span>
                    <span v-if="item.tag" class="shrink-0 font-semibold text-plum-700 dark:text-gold-400">
                      {{ item.tag }}
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </section>

          <!-- Experience -->
          <section v-if="member.experience?.length || isAdmin" class="card p-6">
            <div class="flex items-center justify-between gap-2">
              <h2 class="font-display text-xl font-bold">Pengalaman</h2>
              <button
                v-if="isAdmin"
                type="button"
                class="btn-outline !px-2.5 !py-1 !text-xs"
                @click="openEditor('experience')"
              >
                + Tambah
              </button>
            </div>
            <p v-if="!member.experience?.length && isAdmin" class="mt-2 text-xs muted">
              Belum ada pengalaman. Klik + Tambah untuk menambahkan.
            </p>
            <div v-if="member.experience?.length" class="mt-4 space-y-4">
              <article
                v-for="(e, idx) in member.experience"
                :key="`${e.title}-${idx}`"
                class="rounded-xl border divider p-4 text-sm"
              >
                <div class="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 class="font-display text-base font-bold">{{ e.title }}</h3>
                    <p v-if="e.org" class="text-xs font-medium text-plum-700 dark:text-gold-300">{{ e.org }}</p>
                  </div>
                  <div class="flex flex-wrap items-center gap-1.5 text-xs">
                    <span v-if="e.period" class="rounded-full border divider px-2.5 py-0.5 muted">{{ e.period }}</span>
                    <CategoryBadge v-if="e.type" :label="e.type" accent="plum" />
                  </div>
                </div>
                <p v-if="e.location" class="mt-1 text-xs muted">{{ e.location }}</p>
                <p v-if="e.desc" class="mt-2 leading-relaxed muted">{{ e.desc }}</p>
                <ul v-if="e.points?.length" class="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed muted">
                  <li v-for="(pt, pIdx) in e.points" :key="pIdx">{{ pt }}</li>
                </ul>
                <div v-if="e.tags?.length" class="mt-3 flex flex-wrap gap-1.5">
                  <TechnologyBadge v-for="tag in e.tags" :key="tag" :label="tag" />
                </div>
                <div v-if="isAdmin" class="mt-3 flex justify-end gap-2 border-t divider pt-2">
                  <button type="button" class="btn-ghost !px-2.5 !py-1 !text-xs" @click="openEditor('experience', idx)">Edit</button>
                  <button
                    type="button"
                    class="btn-ghost !px-2.5 !py-1 !text-xs text-red-500"
                    :disabled="saving"
                    @click="removeItem('experience', idx, e.title)"
                  >
                    Hapus
                  </button>
                </div>
              </article>
            </div>
          </section>

          <!-- Education & Certifications Grid -->
          <div class="grid gap-6 md:grid-cols-2">
            <section v-if="member.education?.length || isAdmin" class="card p-6">
              <div class="flex items-center justify-between gap-2">
                <h2 class="font-display text-xl font-bold">Pendidikan</h2>
                <button
                  v-if="isAdmin"
                  type="button"
                  class="btn-outline !px-2.5 !py-1 !text-xs"
                  @click="openEditor('education')"
                >
                  + Tambah
                </button>
              </div>
              <p v-if="!member.education?.length && isAdmin" class="mt-2 text-xs muted">Belum ada data pendidikan.</p>
              <div
                v-for="(e, idx) in member.education"
                :key="`${e.title}-${idx}`"
                class="mt-4 border-b divider pb-3 text-sm last:border-none last:pb-0"
              >
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <p class="font-semibold">{{ e.title }}</p>
                    <p class="text-xs text-plum-700 dark:text-gold-300">
                      {{ [e.org, e.period].filter(Boolean).join(' · ') }}
                    </p>
                    <p v-if="e.desc" class="mt-1 text-xs muted">{{ e.desc }}</p>
                  </div>
                  <div v-if="isAdmin" class="flex shrink-0 gap-1">
                    <button type="button" class="btn-ghost !px-2 !py-1 !text-xs" @click="openEditor('education', idx)">Edit</button>
                    <button
                      type="button"
                      class="btn-ghost !px-2 !py-1 !text-xs text-red-500"
                      :disabled="saving"
                      @click="removeItem('education', idx, e.title)"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              </div>
            </section>

            <section v-if="member.certifications?.length || isAdmin" class="card p-6">
              <div class="flex items-center justify-between gap-2">
                <h2 class="font-display text-xl font-bold">Sertifikasi</h2>
                <button
                  v-if="isAdmin"
                  type="button"
                  class="btn-outline !px-2.5 !py-1 !text-xs"
                  @click="openEditor('certifications')"
                >
                  + Tambah
                </button>
              </div>
              <p v-if="!member.certifications?.length" class="mt-3 text-xs muted">
                Belum ada sertifikasi yang ditambahkan.
              </p>
              <div
                v-for="(c, idx) in member.certifications"
                :key="`${c.title}-${idx}`"
                class="mt-4 flex items-start justify-between gap-2 border-b divider pb-3 text-sm last:border-none last:pb-0"
              >
                <div>
                  <p class="font-semibold">{{ c.title }}</p>
                  <p class="text-xs muted">{{ c.org }}</p>
                </div>
                <div v-if="isAdmin" class="flex shrink-0 gap-1">
                  <button type="button" class="btn-ghost !px-2 !py-1 !text-xs" @click="openEditor('certifications', idx)">Edit</button>
                  <button
                    type="button"
                    class="btn-ghost !px-2 !py-1 !text-xs text-red-500"
                    :disabled="saving"
                    @click="removeItem('certifications', idx, c.title)"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>

      <ContactModal v-if="contactOpen" :member="member" @close="contactOpen = false" />
      <CvSectionModal
        v-if="editor && isAdmin"
        :key="`${editor.section}-${editor.itemIndex}`"
        :section="editor.section"
        :item-index="editor.itemIndex"
        :member="member"
        :saving="saving"
        @close="editor = null"
        @save="saveSection"
      />
    </div>
  </StateBox>
</template>
