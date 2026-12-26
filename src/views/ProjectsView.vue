<script setup>
import { computed, ref } from 'vue'
import { useMembers } from '../composables/useMembers'
import { allProjects } from '../logic'
import StateBox from '../components/StateBox.vue'
import ProjectCard from '../components/ProjectCard.vue'
const { members, loading, error, load } = useMembers()
const cat = ref('All')
const all = computed(() => allProjects(members.value))
const cats = computed(() => ['All', ...new Set(all.value.map(p => p.category))])
const shown = computed(() => all.value.filter(p => cat.value === 'All' || p.category === cat.value))
</script>
<template>
  <h1 class="mb-4 font-display text-3xl font-bold">Proyek</h1>
  <div class="mb-5 flex flex-wrap gap-2"><button v-for="c in cats" :key="c" :class="c === cat ? 'btn-primary' : 'btn-outline'" @click="cat = c">{{ c }}</button></div>
  <StateBox :loading="loading" :error="error" :empty="!shown.length" @retry="load">
    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"><ProjectCard v-for="p in shown" :key="p.id" :project="p" /></div>
  </StateBox>
</template>
