<script setup>
import { computed } from 'vue'
import { useMembers } from '../composables/useMembers'
import { useFilters } from '../composables/useFilters'
import { filterMembers } from '../logic'
import StateBox from '../components/StateBox.vue'
import RoleFilter from '../components/RoleFilter.vue'
import ProfileCard from '../components/ProfileCard.vue'
const { members, loading, error, load } = useMembers()
const { search, role } = useFilters()
const shown = computed(() => filterMembers(members.value, search.value, role.value))
</script>
<template>
  <h1 class="mb-4 font-display text-3xl font-bold">Tim kami</h1>
  <input v-model="search" type="search" class="input mb-3" placeholder="Cari nama, role, atau skill" aria-label="Cari anggota" />
  <RoleFilter v-model="role" class="mb-5" />
  <StateBox :loading="loading" :error="error" :empty="!shown.length" @retry="load">
    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"><ProfileCard v-for="m in shown" :key="m.id" :member="m" /></div>
  </StateBox>
</template>
