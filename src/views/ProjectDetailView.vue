<script setup>
import { computed } from 'vue'
import { useMembers } from '../composables/useMembers'
import { allProjects } from '../logic'
import StateBox from '../components/StateBox.vue'
const props = defineProps({ memberId: String, pid: String })
const { members, loading, error, load } = useMembers()
const p = computed(() => allProjects(members.value).find(x => String(x.memberId) === props.memberId && x.id === props.pid))
</script>
<template>
  <router-link to="/proyek" class="btn-ghost mb-3">Kembali ke proyek</router-link>
  <StateBox :loading="loading" :error="error" :empty="!p" @retry="load">
    <article v-if="p" class="card mx-auto max-w-3xl space-y-4 p-6">
      <h1 class="font-display text-3xl font-bold">{{ p.title }}</h1>
      <div v-if="p.images?.length" class="space-y-4">
        <figure v-for="i in p.images" :key="i.src"><a :href="i.src" target="_blank" rel="noopener"><img :src="i.src" :alt="i.caption" loading="lazy" class="w-full rounded-xl border border-black/10 bg-white" /></a>
          <figcaption class="mt-1 text-xs opacity-70">{{ i.caption }} (klik untuk memperbesar)</figcaption></figure>
      </div>
      <img v-else-if="p.image" :src="p.image" :alt="`Dokumentasi ${p.title}`" class="w-full rounded-xl" />
      <div v-else class="grid h-48 place-items-center rounded-xl text-white" :style="{ background: p.color }">Dokumentasi visual belum diunggah</div>
      <section v-for="[t, x] in [['Latar belakang', p.background || p.desc], ['Tujuan', p.goal], ['Fitur', p.features.join(', ')], ['Teknologi', p.stack.join(', ')], ['Kontribusi anggota', p.contribution]].filter(s => s[1])" :key="t">
        <h2 class="font-semibold">{{ t }}</h2><p class="text-sm">{{ x }}</p></section>
      <div class="flex flex-wrap gap-2"><a v-if="p.demo" :href="p.demo" target="_blank" rel="noopener" class="btn-primary">Buka demo</a><a v-if="p.github" :href="p.github" target="_blank" rel="noopener" class="btn-outline">GitHub</a>
        <router-link :to="`/profile/${p.memberId}`" class="btn-ghost">Profil {{ p.owner }}</router-link></div>
    </article>
  </StateBox>
</template>
