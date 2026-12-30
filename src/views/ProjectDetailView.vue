<script setup>
import { ref, computed } from 'vue'
import {
  getProject,
  getProjectMembersByProject,
  getMembers,
  createProjectMember,
  deleteProjectMember
} from '../services/api'
import { useAuth } from '../composables/useAuth'
import { useToast } from '../composables/useToast'
import { getProjectContributors, resolveProjectType } from '../logic'
import StateBox from '../components/StateBox.vue'
import CategoryBadge from '../components/CategoryBadge.vue'
import TechnologyBadge from '../components/TechnologyBadge.vue'
import ContributorCard from '../components/ContributorCard.vue'
import ContributorModal from '../components/ContributorModal.vue'
import BaseModal from '../components/BaseModal.vue'

const props = defineProps({ id: String })
const { isAdmin } = useAuth()
const { push } = useToast()

const project = ref(null)
const relations = ref([])
const members = ref([])
const loading = ref(true)
const error = ref(false)
const errorMessage = ref('')
const lightbox = ref(null)
const contributorModalOpen = ref(false)
const saving = ref(false)

const contributorGroup = computed(() =>
  project.value
    ? getProjectContributors(project.value.id, relations.value, members.value)
    : { internal: [], external: [], all: [] }
)

const resolvedType = computed(() =>
  project.value ? resolveProjectType(project.value, contributorGroup.value.all) : 'individual'
)

const galleryItems = computed(() => {
  if (!project.value) return []
  if (Array.isArray(project.value.gallery) && project.value.gallery.length) {
    return project.value.gallery
  }
  if (project.value.coverImage) {
    return [{ src: project.value.coverImage, caption: `Tampilan utama ${project.value.title}` }]
  }
  return []
})

const hasLinks = computed(() =>
  Boolean(project.value?.demoUrl || project.value?.repositoryUrl || project.value?.documentationUrl)
)

async function load() {
  loading.value = true
  error.value = false
  errorMessage.value = ''
  try {
    const [p, rels, mems] = await Promise.all([
      getProject(props.id),
      getProjectMembersByProject(props.id),
      getMembers()
    ])
    project.value = p
    relations.value = rels
    members.value = mems
    document.title = `${p.title} — PortoLink`
  } catch (err) {
    error.value = true
    errorMessage.value = err?.response?.status === 404
      ? 'Proyek tidak ditemukan.'
      : 'Gagal memuat detail proyek dari JSON Server. Pastikan API berjalan di http://localhost:3001.'
  } finally {
    loading.value = false
  }
}
load()

async function addContributor(payload) {
  saving.value = true
  try {
    await createProjectMember(payload)
    relations.value = await getProjectMembersByProject(props.id)
    push('Kontributor berhasil ditambahkan')
  } catch {
    push('Gagal menambahkan kontributor', 'error')
  } finally {
    saving.value = false
  }
}

async function removeContributor(c) {
  if (!confirm(`Hapus ${c.displayName} dari proyek ini?`)) return
  saving.value = true
  try {
    await deleteProjectMember(c.id)
    relations.value = await getProjectMembersByProject(props.id)
    push('Kontributor dihapus dari proyek')
  } catch {
    push('Gagal menghapus kontributor', 'error')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <router-link to="/proyek" class="btn-ghost -ml-2 !text-xs">← Kembali ke semua proyek</router-link>
      <button
        v-if="isAdmin && project"
        type="button"
        class="btn-outline !px-3 !py-1.5 !text-xs"
        @click="contributorModalOpen = true"
      >
        Kelola Kontributor
      </button>
    </div>

    <StateBox
      :loading="loading"
      :error="error"
      :error-message="errorMessage"
      :empty="!project"
      loading-variant="text"
      empty-title="Proyek tidak ditemukan"
      @retry="load"
    >
      <article v-if="project" class="space-y-8">
        <!-- 1. Project Header -->
        <header class="card p-6 sm:p-8">
          <div class="flex flex-wrap items-center gap-2">
            <CategoryBadge :label="project.category" accent="plum" />
            <CategoryBadge
              :label="resolvedType === 'collaborative' ? 'Collaborative' : 'Individual'"
              :accent="resolvedType === 'collaborative' ? 'gold' : 'muted'"
            />
            <CategoryBadge v-if="project.status" :label="project.status" accent="muted" />
            <span v-if="project.meta || project.createdAt" class="text-xs muted">
              · {{ project.meta || project.createdAt }}
            </span>
          </div>

          <h1 class="mt-4 font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
            {{ project.title }}
          </h1>

          <p v-if="project.description" class="mt-3 max-w-3xl text-sm leading-relaxed muted sm:text-base">
            {{ project.description }}
          </p>

          <div v-if="project.technologies?.length" class="mt-5 flex flex-wrap gap-2">
            <TechnologyBadge v-for="tech in project.technologies" :key="tech" :label="tech" />
          </div>

          <div v-if="hasLinks" class="mt-6 flex flex-wrap gap-2.5 border-t divider pt-5">
            <a
              v-if="project.demoUrl"
              :href="project.demoUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-primary"
            >
              Buka Demo Website ↗
            </a>
            <a
              v-if="project.repositoryUrl"
              :href="project.repositoryUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-outline"
            >
              GitHub Repository ↗
            </a>
            <a
              v-if="project.documentationUrl"
              :href="project.documentationUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-outline"
            >
              Dokumentasi ↗
            </a>
          </div>
        </header>

        <!-- 2. Project Documentation / Gallery -->
        <section class="space-y-4">
          <h2 class="font-display text-2xl font-bold">Dokumentasi Proyek</h2>

          <div v-if="galleryItems.length" class="space-y-4">
            <!-- Primary image -->
            <figure
              class="card cursor-zoom-in overflow-hidden"
              @click="lightbox = galleryItems[0]"
            >
              <img
                :src="galleryItems[0].src"
                :alt="galleryItems[0].caption || project.title"
                class="max-h-[520px] w-full bg-white object-contain dark:bg-surface-elevatedDark"
              />
              <figcaption
                v-if="galleryItems[0].caption"
                class="flex items-center justify-between gap-2 border-t divider px-5 py-3 text-xs muted"
              >
                <span>{{ galleryItems[0].caption }}</span>
                <span class="shrink-0 font-semibold text-plum-700 dark:text-gold-400">Klik untuk perbesar</span>
              </figcaption>
            </figure>

            <!-- Additional gallery items -->
            <div v-if="galleryItems.length > 1" class="grid gap-4 sm:grid-cols-2">
              <figure
                v-for="img in galleryItems.slice(1)"
                :key="img.src"
                class="card card-hover cursor-zoom-in overflow-hidden"
                @click="lightbox = img"
              >
                <img
                  :src="img.src"
                  :alt="img.caption || project.title"
                  loading="lazy"
                  class="h-56 w-full bg-white object-cover object-top dark:bg-surface-elevatedDark"
                />
                <figcaption v-if="img.caption" class="border-t divider px-4 py-2.5 text-xs muted">
                  {{ img.caption }}
                </figcaption>
              </figure>
            </div>
          </div>

          <div
            v-else
            class="relative flex h-56 flex-col items-center justify-center overflow-hidden rounded-2xl border divider p-8 text-center text-white"
            :style="{ background: `linear-gradient(135deg, ${project.color || '#3B1F4A'} 0%, #140F1C 100%)` }"
          >
            <div class="subtle-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
            <p class="relative font-display text-lg font-bold">Dokumentasi visual belum tersedia</p>
            <p class="relative mt-1 text-xs text-white/75">
              Screenshot atau diagram dapat ditambahkan melalui panel admin.
            </p>
          </div>
        </section>

        <!-- 3, 4, 5. Overview, Features, Stack -->
        <div class="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <section class="card space-y-5 p-6">
            <h2 class="font-display text-xl font-bold">Ringkasan Proyek</h2>

            <div v-if="project.background">
              <h3 class="text-xs font-semibold uppercase tracking-wider text-plum-700 dark:text-gold-400">
                Latar Belakang &amp; Permasalahan
              </h3>
              <p class="mt-1.5 text-sm leading-relaxed muted">{{ project.background }}</p>
            </div>

            <div v-if="project.goal">
              <h3 class="text-xs font-semibold uppercase tracking-wider text-plum-700 dark:text-gold-400">
                Tujuan Proyek
              </h3>
              <p class="mt-1.5 text-sm leading-relaxed muted">{{ project.goal }}</p>
            </div>

            <div v-if="!project.background && !project.goal">
              <p class="text-sm leading-relaxed muted">{{ project.description }}</p>
            </div>
          </section>

          <div class="space-y-6">
            <section v-if="project.features?.length" class="card p-6">
              <h2 class="font-display text-xl font-bold">Fitur Utama</h2>
              <ul class="mt-4 space-y-2.5 text-sm">
                <li v-for="(feat, i) in project.features" :key="i" class="flex items-start gap-2.5">
                  <span class="mt-1 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-gold-500/20 text-[10px] font-bold text-gold-600 dark:text-gold-300">
                    ✓
                  </span>
                  <span class="muted">{{ feat }}</span>
                </li>
              </ul>
            </section>

            <section v-if="project.technologies?.length" class="card p-6">
              <h2 class="font-display text-xl font-bold">Technology Stack</h2>
              <div class="mt-4 flex flex-wrap gap-2">
                <TechnologyBadge v-for="tech in project.technologies" :key="tech" :label="tech" />
              </div>
            </section>
          </div>
        </div>

        <!-- 6. Project Contributors (Internal vs External separated clearly) -->
        <section class="card space-y-6 p-6 sm:p-8">
          <div class="flex flex-wrap items-end justify-between gap-3 border-b divider pb-5">
            <div>
              <p class="mb-1 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-plum-700 dark:text-gold-400">
                <span class="h-1.5 w-1.5 rounded-full bg-gold-500" aria-hidden="true" />
                Project Contributors
              </p>
              <h2 class="font-display text-2xl font-bold">Siapa yang terlibat?</h2>
              <p class="mt-1 text-sm muted">
                Kontributor dipisahkan secara jelas antara anggota resmi PortoLink dan kolaborator eksternal.
              </p>
            </div>
            <button
              v-if="isAdmin"
              type="button"
              class="btn-primary !text-xs"
              @click="contributorModalOpen = true"
            >
              + Tambah / Kelola Kontributor
            </button>
          </div>

          <!-- A. Internal Contributors -->
          <div>
            <div class="mb-3 flex items-center gap-2">
              <h3 class="font-display text-lg font-bold">A. Internal Contributors</h3>
              <CategoryBadge :label="`${contributorGroup.internal.length} Anggota`" accent="plum" />
            </div>
            <div v-if="contributorGroup.internal.length" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <ContributorCard
                v-for="c in contributorGroup.internal"
                :key="c.id"
                :contributor="c"
              />
            </div>
            <p v-else class="rounded-xl border border-dashed divider p-5 text-sm muted">
              Belum ada anggota internal PortoLink yang ditautkan ke proyek ini.
            </p>
          </div>

          <!-- B. External Collaborators -->
          <div>
            <div class="mb-3 flex items-center gap-2">
              <h3 class="font-display text-lg font-bold">B. External Collaborators</h3>
              <CategoryBadge :label="`${contributorGroup.external.length} Eksternal`" accent="muted" />
            </div>
            <div v-if="contributorGroup.external.length" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <ContributorCard
                v-for="c in contributorGroup.external"
                :key="c.id"
                :contributor="c"
              />
            </div>
            <p v-else class="rounded-xl border border-dashed divider p-5 text-sm muted">
              <template v-if="resolvedType === 'collaborative'">
                Proyek ini ditandai sebagai proyek kolaboratif, namun kolaborator eksternal atau anggota tambahan belum tercatat.
                <span v-if="!isAdmin"> Admin dapat menambahkannya melalui Panel Admin.</span>
              </template>
              <template v-else>
                Tidak ada kolaborator eksternal tercatat pada proyek ini.
              </template>
            </p>
          </div>
        </section>
      </article>
    </StateBox>

    <!-- Lightbox Modal -->
    <BaseModal
      v-if="lightbox"
      :title="lightbox.caption || project?.title || 'Dokumentasi'"
      size="xl"
      @close="lightbox = null"
    >
      <img :src="lightbox.src" :alt="lightbox.caption || 'Dokumentasi'" class="w-full rounded-xl bg-white object-contain" />
      <div class="mt-3 flex items-center justify-between gap-2 text-xs muted">
        <span>{{ lightbox.caption }}</span>
        <a :href="lightbox.src" target="_blank" rel="noopener noreferrer" class="font-semibold text-plum-700 hover:underline dark:text-gold-400">
          Buka gambar penuh ↗
        </a>
      </div>
    </BaseModal>

    <!-- Contributor Management Modal (Admin only) -->
    <ContributorModal
      v-if="contributorModalOpen && isAdmin && project"
      :project="project"
      :members="members"
      :contributors="contributorGroup.all"
      :saving="saving"
      @close="contributorModalOpen = false"
      @add="addContributor"
      @remove="removeContributor"
    />
  </div>
</template>
