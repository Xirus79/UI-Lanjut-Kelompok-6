<script setup>
import { useMembers } from '../composables/useMembers'
import StateBox from '../components/StateBox.vue'
const { members, loading, error, load } = useMembers()
</script>
<template>
  <h1 class="mb-4 font-display text-3xl font-bold">Kontak</h1>
  <StateBox :loading="loading" :error="error" :empty="!members.length" @retry="load">
    <ul class="card divide-y divide-black/10 dark:divide-white/10">
      <li v-for="m in members" :key="m.id" class="flex flex-wrap items-center gap-3 p-4 text-sm">
        <router-link :to="`/profile/${m.id}`" class="mr-auto font-semibold hover:underline">{{ m.name }}</router-link>
        <a class="btn-outline break-all" :href="`mailto:${m.email}`">{{ m.email }}</a>
        <a v-if="m.phone" class="btn-ghost" :href="`https://wa.me/${m.phone.replace(/\D/g, '').replace(/^0/, '62')}`" target="_blank" rel="noopener">WhatsApp</a>
        <a v-if="m.github" class="btn-ghost" :href="m.github" target="_blank" rel="noopener">GitHub</a>
        <a v-if="m.linkedin" class="btn-ghost" :href="m.linkedin" target="_blank" rel="noopener">LinkedIn</a></li>
    </ul>
  </StateBox>
</template>
