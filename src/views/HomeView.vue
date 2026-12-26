<script setup>
import { computed } from 'vue'
import { useMembers } from '../composables/useMembers'
import { allProjects } from '../logic'
import StateBox from '../components/StateBox.vue'
import ProjectCard from '../components/ProjectCard.vue'
const { members, loading, error, load } = useMembers()
const projects = computed(() => allProjects(members.value))
const values = [['Berpusat pada pengguna', 'Keputusan desain diuji ke pengguna.'], ['Kolaboratif', 'Tujuh peran, satu produk.'], ['Teruji', 'Fitur dicek sebelum dirilis.']]
</script>
<template>
  <section class="rounded-3xl bg-sun p-8 text-ink sm:p-14">
    <h1 class="max-w-2xl font-display text-4xl font-bold sm:text-6xl">Tim kecil yang merancang dan membangun produk digital.</h1>
    <p class="mt-4 max-w-xl">Mahasiswa Sistem Informasi: desain, frontend, backend, mobile, data, produk, dan analisis sistem.</p>
    <router-link to="/proyek" class="btn-primary mt-6">Lihat proyek</router-link>
  </section>
  <div class="my-8 grid gap-4 sm:grid-cols-3"><div v-for="[t, d] in values" :key="t" class="border-l-4 border-li pl-4"><h2 class="font-semibold">{{ t }}</h2><p class="text-sm">{{ d }}</p></div></div>
  <h2 class="mb-4 font-display text-2xl font-bold">Proyek pilihan</h2>
  <StateBox :loading="loading" :error="error" :empty="!projects.length" @retry="load">
    <div class="grid gap-4 sm:grid-cols-3"><ProjectCard v-for="p in projects.slice(0, 3)" :key="p.id" :project="p" /></div>
  </StateBox>
</template>
