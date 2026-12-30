<script setup>
import { computed } from 'vue'
import { usePortfolio } from '../composables/usePortfolio'
import { useFilters } from '../composables/useFilters'
import { filterMembers, isExternalRelation } from '../logic'
import SectionHeading from '../components/SectionHeading.vue'
import SearchInput from '../components/SearchInput.vue'
import RoleFilter from '../components/RoleFilter.vue'
import ProfileCard from '../components/ProfileCard.vue'
import StateBox from '../components/StateBox.vue'

const { members, projects, projectMembers, loading, error, errorMessage, load } = usePortfolio()
const { search, role, resetMemberFilters } = useFilters()

const availableRoles = computed(() => {
  const fromData = [...new Set(members.value.map(m => m.category).filter(Boolean))]
  return ['All', ...fromData]
})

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

const shown = computed(() => filterMembers(members.value, search.value, role.value))
const hasActiveFilter = computed(() => Boolean(search.value.trim()) || role.value !== 'All')
</script>

<template>
  <div class="space-y-8">
    <SectionHeading
      eyebrow="Anggota PortoLink"
      title="Tim kami"
      description="Jelajahi profil individual setiap anggota, keahlian utama, serta proyek yang pernah melibatkan mereka."
    >
      <template #action>
        <p v-if="!loading && !error" class="text-xs font-medium muted">
          Menampilkan <b class="text-plum-700 dark:text-gold-400">{{ shown.length }}</b> dari {{ members.length }} anggota
        </p>
      </template>
    </SectionHeading>

    <!-- Search & Filter Bar -->
    <div class="card space-y-4 p-4 sm:p-5">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput
          v-model="search"
          placeholder="Cari nama anggota, role, atau skill..."
          label="Cari anggota tim"
        />
        <button
          v-if="hasActiveFilter"
          type="button"
          class="btn-ghost shrink-0 !text-xs"
          @click="resetMemberFilters"
        >
          Reset filter
        </button>
      </div>
      <RoleFilter v-model="role" :roles="availableRoles" />
    </div>

    <StateBox
      :loading="loading"
      :error="error"
      :error-message="errorMessage"
      :empty="!shown.length"
      loading-variant="member"
      :loading-count="6"
      empty-title="Anggota tidak ditemukan"
      empty-message="Tidak ada anggota yang sesuai dengan pencarian atau filter role saat ini."
      :empty-action-label="hasActiveFilter ? 'Reset filter anggota' : ''"
      @retry="load"
      @empty-action="resetMemberFilters"
    >
      <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <ProfileCard
          v-for="m in shown"
          :key="m.id"
          :member="m"
          :project-count="projectCountByMember.get(String(m.id)) || 0"
        />
      </div>
    </StateBox>
  </div>
</template>
