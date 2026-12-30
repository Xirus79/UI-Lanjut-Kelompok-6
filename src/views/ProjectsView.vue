<script setup>
import { computed } from 'vue'
import { usePortfolio } from '../composables/usePortfolio'
import { useFilters } from '../composables/useFilters'
import { useAuth } from '../composables/useAuth'
import { filterProjects } from '../logic'
import SectionHeading from '../components/SectionHeading.vue'
import SearchInput from '../components/SearchInput.vue'
import FilterDropdown from '../components/FilterDropdown.vue'
import ProjectCard from '../components/ProjectCard.vue'
import StateBox from '../components/StateBox.vue'

const { members, projects, projectMembers, categories, loading, error, errorMessage, load } = usePortfolio()
const { isAdmin } = useAuth()
const {
  projectSearch,
  projectCategory,
  projectMember,
  projectType,
  resetProjectFilters
} = useFilters()

const categoryOptions = computed(() => [
  { value: 'All', label: 'Semua Kategori' },
  ...categories.value.map(c => ({ value: c, label: c }))
])

const memberOptions = computed(() => [
  { value: 'All', label: 'Semua Anggota' },
  ...members.value.map(m => ({ value: String(m.id), label: m.name }))
])

const typeTabs = [
  { value: 'All', label: 'Semua Jenis' },
  { value: 'individual', label: 'Individual' },
  { value: 'collaborative', label: 'Collaborative' }
]

const shown = computed(() =>
  filterProjects(
    projects.value,
    {
      query: projectSearch.value,
      category: projectCategory.value,
      memberId: projectMember.value,
      projectType: projectType.value
    },
    projectMembers.value
  )
)

const hasActiveFilter = computed(
  () =>
    Boolean(projectSearch.value.trim()) ||
    projectCategory.value !== 'All' ||
    projectMember.value !== 'All' ||
    projectType.value !== 'All'
)
</script>

<template>
  <div class="space-y-8">
    <SectionHeading
      eyebrow="Showcase Portofolio"
      title="Semua Proyek"
      description="Telusuri proyek individual maupun kolaboratif yang pernah dikerjakan anggota PortoLink, lengkap dengan teknologi dan daftar kontributornya."
    >
      <template #action>
        <p v-if="!loading && !error" class="text-xs font-medium muted">
          Menampilkan <b class="text-plum-700 dark:text-gold-400">{{ shown.length }}</b> dari {{ projects.length }} proyek
        </p>
      </template>
    </SectionHeading>

    <!-- Search & Multi Filter Controls -->
    <div class="card space-y-4 p-4 sm:p-5">
      <div class="grid gap-3 md:grid-cols-[1.5fr_1fr_1fr]">
        <div class="flex flex-col gap-1.5">
          <span class="pl-0.5 text-xs font-medium muted">Pencarian</span>
          <SearchInput
            v-model="projectSearch"
            placeholder="Cari judul, deskripsi, teknologi, atau kontributor..."
            label="Cari proyek"
          />
        </div>

        <FilterDropdown
          v-model="projectCategory"
          label="Kategori Proyek"
          :options="categoryOptions"
        />

        <FilterDropdown
          v-model="projectMember"
          label="Filter Anggota"
          :options="memberOptions"
        />
      </div>

      <div class="flex flex-wrap items-center justify-between gap-3 border-t divider pt-4">
        <div class="flex flex-wrap items-center gap-2" role="group" aria-label="Filter jenis proyek">
          <span class="mr-1 text-xs font-medium muted">Jenis:</span>
          <button
            v-for="tab in typeTabs"
            :key="tab.value"
            type="button"
            :aria-pressed="projectType === tab.value"
            class="rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition"
            :class="
              projectType === tab.value
                ? 'border-plum-700 bg-plum-700 text-white dark:border-gold-400 dark:bg-gold-500 dark:text-[#16111D]'
                : 'border-[#191420]/10 bg-transparent muted hover:border-plum-400/50 hover:text-plum-800 dark:border-white/10 dark:hover:border-gold-400/40 dark:hover:text-gold-300'
            "
            @click="projectType = tab.value"
          >
            {{ tab.label }}
          </button>
        </div>

        <button
          v-if="hasActiveFilter"
          type="button"
          class="btn-ghost !px-3 !py-1.5 !text-xs text-plum-700 dark:text-gold-400"
          @click="resetProjectFilters"
        >
          ✕ Clear Filter
        </button>
      </div>
    </div>

    <StateBox
      :loading="loading"
      :error="error"
      :error-message="errorMessage"
      :empty="!shown.length"
      loading-variant="project"
      :loading-count="6"
      empty-title="Proyek tidak ditemukan"
      empty-message="Tidak ada proyek yang cocok dengan kombinasi pencarian dan filter yang aktif."
      :empty-action-label="hasActiveFilter ? 'Clear Filter' : ''"
      @retry="load"
      @empty-action="resetProjectFilters"
    >
      <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <ProjectCard v-for="p in shown" :key="p.id" :project="p">
          <template v-if="isAdmin" #corner>
            <router-link
              :to="`/proyek/${p.id}`"
              class="inline-flex items-center rounded-xl border border-[#191420]/15 bg-white/90 px-2.5 py-1 text-xs font-semibold text-[#191420] shadow-sm backdrop-blur-sm transition hover:border-plum-400 hover:text-plum-800 dark:border-white/20 dark:bg-[#191321]/85 dark:text-[#F4EFF8] dark:hover:border-gold-400/50 dark:hover:text-gold-300"
            >
              Edit
            </router-link>
          </template>
        </ProjectCard>
      </div>
    </StateBox>
  </div>
</template>
