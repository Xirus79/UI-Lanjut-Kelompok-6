<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { usePortfolio } from '../composables/usePortfolio'
import { useAuth } from '../composables/useAuth'
import { useToast } from '../composables/useToast'
import { useTheme } from '../composables/useTheme'

import {
  createMember,
  updateMember,
  deleteMember,
  createProject,
  updateProject,
  deleteProject,
  createProjectMember,
  updateProjectMember,
  deleteProjectMember
} from '../services/api'
import { parseSkills, getInitials, isExternalRelation } from '../logic'
import StateBox from '../components/StateBox.vue'
import CategoryBadge from '../components/CategoryBadge.vue'
import FormModal from '../components/FormModal.vue'
import ProjectFormModal from '../components/ProjectFormModal.vue'
import ContributorModal from '../components/ContributorModal.vue'

const {
  members,
  projects,
  projectMembers,
  categories,
  stats,
  loading,
  error,
  errorMessage,
  getContributors,
  load
} = usePortfolio()

const { push } = useToast()
const { logout } = useAuth()
const { dark, toggle } = useTheme()
const router = useRouter()
const route = useRoute()

const validTabs = ['overview', 'members', 'projects']
const activeTab = ref(validTabs.includes(route.query.tab) ? route.query.tab : 'overview') // overview | members | projects
watch(
  () => route.query.tab,
  tab => {
    if (validTabs.includes(tab)) activeTab.value = tab
  }
)
const memberForm = ref(null)
const projectModal = ref(null) // null | { project }
const contributorProjectId = ref(null)
const saving = ref(false)

const contributorProject = computed(() =>
  contributorProjectId.value
    ? projects.value.find(p => String(p.id) === String(contributorProjectId.value)) || null
    : null
)

const contributorListForModal = computed(() =>
  contributorProject.value ? getContributors(contributorProject.value.id).all : []
)

const projectCountByMember = computed(() => {
  const validProjectIds = new Set(projects.value.map(p => String(p.id)))
  const map = new Map()
  for (const pm of projectMembers.value) {
    if (isExternalRelation(pm) || !validProjectIds.has(String(pm.projectId))) continue
    const k = String(pm.memberId)
    map.set(k, (map.get(k) || 0) + 1)
  }
  return map
})

const MF = [
  ['name', 'Nama Lengkap', 1, 'Contoh: Budi Santoso'],
  ['role', 'Role / Jabatan', 1, 'Contoh: Frontend Developer'],
  ['category', 'Kategori (UI/UX, Frontend, Backend, Mobile, Data, Product, System Analyst)', 1, 'Frontend'],
  ['headline', 'Headline Profil', 0, 'Contoh: S1 Sistem Informasi | Vue & Tailwind'],
  ['location', 'Lokasi / Domisili', 0, 'Contoh: Jakarta, Indonesia'],
  ['email', 'Email', 1, 'budi@example.com', 'email'],
  ['phone', 'No. Telepon / WhatsApp', 0, '08xx-xxxx-xxxx', 'tel'],
  ['photo', 'Path / URL Foto (opsional)', 0, '/reza/foto.png'],
  ['about', 'Ringkasan Tentang Saya', 0, 'Ceritakan minat dan keahlian utama'],
  ['github', 'URL GitHub', 0, 'https://github.com/...', 'url'],
  ['linkedin', 'URL LinkedIn', 0, 'https://linkedin.com/in/...', 'url'],
  ['skillText', 'Skill (format Nama:level, pisahkan koma)', 0, 'Vue.js:90, Tailwind CSS:85']
]

function openMemberForm(m = null) {
  memberForm.value = {
    title: m ? `Edit Anggota — ${m.name}` : 'Tambah Anggota Baru',
    fields: MF,
    initial: m
      ? {
          ...m,
          skillText: (m.skills || []).map(s => `${s.name}:${s.level ?? 80}`).join(', ')
        }
      : {
          name: '',
          role: '',
          category: 'Frontend',
          headline: '',
          location: '',
          email: '',
          phone: '',
          photo: '',
          about: '',
          github: '',
          linkedin: '',
          skillText: ''
        }
  }
}

async function run(job, message) {
  saving.value = true
  try {
    const result = await job()
    if (message) push(message)
    await load()
    return result
  } catch {
    push('Gagal menyimpan perubahan ke JSON Server', 'error')
    return null
  } finally {
    saving.value = false
  }
}

async function saveMember(f) {
  const { skillText, ...rest } = f
  const payload = {
    ...rest,
    skills: parseSkills(skillText, rest.skills || [])
  }
  const ok = await run(
    () =>
      payload.id
        ? updateMember(payload)
        : createMember({
            ...payload,
            experience: [],
            education: [],
            certifications: [],
            color: ['#3B1F4A', '#E5B427'],
            openToCollab: true
          }),
    payload.id ? 'Data anggota diperbarui' : 'Anggota baru ditambahkan'
  )
  if (ok) memberForm.value = null
}

async function removeMember(m) {
  if (!confirm(`Hapus anggota "${m.name}" beserta relasi proyeknya?`)) return
  await run(async () => {
    const rels = projectMembers.value.filter(
      pm => !isExternalRelation(pm) && String(pm.memberId) === String(m.id)
    )
    await Promise.all(rels.map(r => deleteProjectMember(r.id)))
    await deleteMember(m.id)
  }, 'Anggota dihapus')
}

async function saveProject(payload, isEdit) {
  const res = await run(
    () => (isEdit ? updateProject(payload) : createProject(payload)),
    isEdit ? 'Proyek diperbarui' : 'Proyek baru dibuat — silakan tambahkan kontributor'
  )
  if (res) {
    projectModal.value = null
    if (!isEdit) {
      contributorProjectId.value = res.id
    }
  }
}

async function removeProject(p) {
  if (!confirm(`Hapus proyek "${p.title}" beserta seluruh relasi kontributornya?`)) return
  await run(async () => {
    const rels = projectMembers.value.filter(pm => String(pm.projectId) === String(p.id))
    await Promise.all(rels.map(r => deleteProjectMember(r.id)))
    await deleteProject(p.id)
  }, 'Proyek dihapus')
}

async function addContributor(payload) {
  await run(() => createProjectMember(payload), 'Kontributor ditambahkan')
}

async function updateContributor(payload) {
  await run(() => updateProjectMember(payload), 'Data kontributor diperbarui')
}

async function removeContributor(c) {
  if (!confirm(`Hapus kontributor "${c.displayName}" dari proyek ini?`)) return
  await run(() => deleteProjectMember(c.id), 'Kontributor dihapus')
}

function handleLogout() {
  logout()
  router.push('/')
}
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[240px_1fr]">
    <!-- Sidebar -->
    <aside class="card flex h-fit flex-col gap-5 p-5 lg:sticky lg:top-6">
      <div>
        <router-link to="/" class="inline-flex items-center gap-2">
          <img
            src="/logo-portolink.png"
            alt="Logo PortoLink"
            class="h-8 w-8 rounded-lg object-contain"
          />
          <span class="font-display text-lg font-bold">
            Porto<span class="text-gold-600 dark:text-gold-400">Link</span>
          </span>
        </router-link>
        <p class="mt-1 text-xs muted">Panel Admin</p>
      </div>


      <nav class="flex flex-wrap gap-1.5 lg:flex-col" aria-label="Menu admin">
        <button
          v-for="[key, label] in [
            ['overview', 'Ringkasan'],
            ['members', `Anggota (${stats.members})`],
            ['projects', `Proyek (${stats.projects})`]
          ]"
          :key="key"
          type="button"
          class="rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition"
          :class="
            activeTab === key
              ? 'bg-plum-700 text-white dark:bg-gold-500 dark:text-[#16111D]'
              : 'muted hover:bg-black/5 hover:text-[#191420] dark:hover:bg-white/[0.06] dark:hover:text-white'
          "
          @click="activeTab = key"
        >
          {{ label }}
        </button>
      </nav>

      <div class="flex flex-wrap gap-2 border-t divider pt-4 lg:flex-col">
        <button
          type="button"
          class="btn-outline flex w-full items-center justify-center gap-2 !py-2 !text-xs"
          :aria-label="dark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'"
          @click="toggle"
        >
          <svg v-if="dark" class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l1.41 1.41M19.07 4.93l1.41 1.41" />
          </svg>
          <svg v-else class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
          </svg>
          {{ dark ? 'Mode Terang' : 'Mode Gelap' }}
        </button>
        <router-link to="/" class="btn-outline w-full !py-2 !text-xs">Lihat Situs ↗</router-link>
        <button type="button" class="btn-ghost w-full !py-2 !text-xs text-red-500" @click="handleLogout">
          Keluar Admin
        </button>
      </div>
    </aside>

    <!-- Main Panel -->
    <div class="min-w-0 space-y-6">
      <StateBox
        :loading="loading"
        :error="error"
        :error-message="errorMessage"
        loading-variant="text"
        @retry="load"
      >
        <!-- Overview Tab -->
        <section v-if="activeTab === 'overview'" class="space-y-6">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 class="font-display text-2xl font-bold sm:text-3xl">Ringkasan Data</h1>
              <p class="text-sm muted">Kelola anggota, proyek, serta relasi internal &amp; eksternal dari satu tempat.</p>
            </div>
            <div class="flex flex-wrap gap-2">
              <button type="button" class="btn-outline !text-xs" @click="openMemberForm()">+ Tambah Anggota</button>
              <button type="button" class="btn-primary !text-xs" @click="projectModal = { project: null }">+ Tambah Proyek</button>
            </div>
          </div>

          <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div class="card p-5">
              <p class="text-xs font-semibold uppercase tracking-wider muted">Members</p>
              <p class="mt-2 font-display text-3xl font-bold text-plum-700 dark:text-gold-400">{{ stats.members }}</p>
            </div>
            <div class="card p-5">
              <p class="text-xs font-semibold uppercase tracking-wider muted">Projects</p>
              <p class="mt-2 font-display text-3xl font-bold text-plum-700 dark:text-gold-400">{{ stats.projects }}</p>
            </div>
            <div class="card p-5">
              <p class="text-xs font-semibold uppercase tracking-wider muted">Relasi Kontributor</p>
              <p class="mt-2 font-display text-3xl font-bold text-plum-700 dark:text-gold-400">{{ projectMembers.length }}</p>
            </div>
            <div class="card p-5">
              <p class="text-xs font-semibold uppercase tracking-wider muted">Kolaborator Luar</p>
              <p class="mt-2 font-display text-3xl font-bold text-plum-700 dark:text-gold-400">{{ stats.externalCollaborators }}</p>
            </div>
          </div>

          <div class="grid gap-4 md:grid-cols-2">
            <div class="card p-5">
              <div class="flex items-center justify-between gap-2">
                <h2 class="font-display text-lg font-bold">Anggota Terbaru</h2>
                <button type="button" class="text-xs font-semibold text-plum-700 hover:underline dark:text-gold-400" @click="activeTab = 'members'">
                  Kelola semua →
                </button>
              </div>
              <ul class="mt-4 divide-y divider text-sm">
                <li v-for="m in members.slice(0, 5)" :key="m.id" class="flex items-center justify-between gap-2 py-2.5">
                  <span class="truncate font-medium">{{ m.name }}</span>
                  <span class="shrink-0 text-xs muted">{{ projectCountByMember.get(String(m.id)) || 0 }} proyek</span>
                </li>
              </ul>
            </div>

            <div class="card p-5">
              <div class="flex items-center justify-between gap-2">
                <h2 class="font-display text-lg font-bold">Proyek</h2>
                <button type="button" class="text-xs font-semibold text-plum-700 hover:underline dark:text-gold-400" @click="activeTab = 'projects'">
                  Kelola semua →
                </button>
              </div>
              <ul class="mt-4 divide-y divider text-sm">
                <li v-for="p in projects.slice(0, 5)" :key="p.id" class="flex items-center justify-between gap-2 py-2.5">
                  <span class="truncate font-medium">{{ p.title }}</span>
                  <CategoryBadge :label="p.resolvedType" :accent="p.resolvedType === 'collaborative' ? 'gold' : 'muted'" />
                </li>
              </ul>
            </div>
          </div>
        </section>

        <!-- Members Tab -->
        <section v-else-if="activeTab === 'members'" class="space-y-5">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 class="font-display text-2xl font-bold sm:text-3xl">Kelola Anggota</h1>
              <p class="text-sm muted">Tambah, ubah, atau hapus profil anggota PortoLink.</p>
            </div>
            <button type="button" class="btn-primary" @click="openMemberForm()">+ Tambah Anggota</button>
          </div>

          <div class="space-y-3">
            <article
              v-for="m in members"
              :key="m.id"
              class="card flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5"
            >
              <div class="flex min-w-0 items-center gap-3.5">
                <img
                  v-if="m.photo"
                  :src="m.photo"
                  :alt="m.name"
                  class="h-12 w-12 shrink-0 rounded-xl border divider object-cover object-top"
                />
                <span
                  v-else
                  class="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-plum-700 text-sm font-bold text-gold-300"
                >
                  {{ getInitials(m.name) }}
                </span>
                <div class="min-w-0">
                  <h2 class="truncate font-display text-base font-bold">{{ m.name }}</h2>
                  <p class="truncate text-xs muted">{{ m.role }} · {{ m.email }}</p>
                  <div class="mt-1 flex flex-wrap items-center gap-2">
                    <CategoryBadge :label="m.category || m.role" accent="plum" />
                    <span class="text-[11px] muted">{{ projectCountByMember.get(String(m.id)) || 0 }} proyek terkait</span>
                  </div>
                </div>
              </div>

              <div class="flex flex-wrap items-center gap-2">
                <router-link :to="`/profile/${m.id}`" class="btn-outline !px-3 !py-1.5 !text-xs">Edit CV</router-link>
                <button type="button" class="btn-outline !px-3 !py-1.5 !text-xs" @click="openMemberForm(m)">Edit Info</button>
                <button type="button" class="btn-danger !px-3 !py-1.5 !text-xs" :disabled="saving" @click="removeMember(m)">Hapus</button>
              </div>
            </article>
          </div>
        </section>

        <!-- Projects Tab -->
        <section v-else-if="activeTab === 'projects'" class="space-y-5">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 class="font-display text-2xl font-bold sm:text-3xl">Kelola Proyek &amp; Kontributor</h1>
              <p class="text-sm muted">Atur detail proyek dan tambahkan kontributor internal maupun eksternal.</p>
            </div>
            <button type="button" class="btn-primary" @click="projectModal = { project: null }">+ Tambah Proyek</button>
          </div>

          <div class="space-y-3">
            <article
              v-for="p in projects"
              :key="p.id"
              class="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
            >
              <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-center gap-2">
                  <CategoryBadge :label="p.category" accent="plum" />
                  <CategoryBadge
                    :label="p.resolvedType === 'collaborative' ? 'Collaborative' : 'Individual'"
                    :accent="p.resolvedType === 'collaborative' ? 'gold' : 'muted'"
                  />
                  <span class="text-[11px] muted">
                    {{ p.internalContributors.length }} internal · {{ p.externalContributors.length }} eksternal
                  </span>
                </div>
                <router-link :to="`/proyek/${p.id}`" class="mt-2 block font-display text-base font-bold hover:text-plum-700 hover:underline dark:hover:text-gold-300">
                  {{ p.title }}
                </router-link>
                <p class="mt-0.5 line-clamp-1 text-xs muted">{{ p.description }}</p>
              </div>

              <div class="flex shrink-0 flex-wrap items-center gap-2">
                <button
                  type="button"
                  class="btn-primary !px-3 !py-1.5 !text-xs"
                  @click="contributorProjectId = p.id"
                >
                  Kontributor ({{ p.contributors.length }})
                </button>
                <router-link
                  :to="`/proyek/${p.id}`"
                  class="btn-outline !px-3 !py-1.5 !text-xs"
                >
                  Edit
                </router-link>
                <button
                  type="button"
                  class="btn-danger !px-3 !py-1.5 !text-xs"
                  :disabled="saving"
                  @click="removeProject(p)"
                >
                  Hapus
                </button>
              </div>
            </article>
          </div>
        </section>
      </StateBox>
    </div>

    <!-- Modals -->
    <FormModal
      v-if="memberForm"
      v-bind="memberForm"
      :saving="saving"
      @close="memberForm = null"
      @save="saveMember"
    />

    <ProjectFormModal
      v-if="projectModal"
      :project="projectModal.project"
      :categories="categories"
      :saving="saving"
      @close="projectModal = null"
      @save="saveProject"
    />

    <ContributorModal
      v-if="contributorProject"
      :project="contributorProject"
      :members="members"
      :contributors="contributorListForModal"
      :saving="saving"
      @close="contributorProjectId = null"
      @add="addContributor"
      @update="updateContributor"
      @remove="removeContributor"
    />
  </div>
</template>
