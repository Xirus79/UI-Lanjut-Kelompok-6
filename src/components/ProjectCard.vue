<script setup>
defineProps({ project: Object })
</script>
<template>
  <article class="card flex flex-col overflow-hidden transition hover:border-li">
    <router-link :to="`/proyek/${project.memberId}/${project.id}`" class="flex flex-1 flex-col">
      <div v-if="project.image" class="relative">
        <img :src="project.image" :alt="project.title" class="h-44 w-full border-b border-black/5 bg-white object-cover object-top dark:border-white/10" />
        <span v-if="project.images?.length > 1" class="absolute bottom-2 right-2 rounded-full bg-black/70 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm">
          {{ project.images.length }} gambar
        </span>
      </div>
      <div v-else class="flex h-20 items-end justify-between gap-2 p-4 text-xs font-medium text-white" :style="{ background: project.color }">
        <span>{{ project.category }}</span>
        <span v-if="project.meta" class="opacity-90">{{ project.meta }}</span>
      </div>
      <div class="flex flex-1 flex-col p-4 pb-3">
        <div v-if="project.image" class="mb-2 flex items-center justify-between gap-2">
          <span class="chip">{{ project.category }}</span>
          <span v-if="project.meta" class="text-xs opacity-70">{{ project.meta }}</span>
        </div>
        <h3 class="font-semibold leading-snug hover:underline">{{ project.title }}</h3>
        <p v-if="project.desc" class="mt-1.5 text-xs leading-relaxed opacity-80">{{ project.desc }}</p>
        <div class="mt-3 flex flex-wrap gap-1">
          <span v-for="s in project.stack" :key="s" class="chip">{{ s }}</span>
        </div>
      </div>
    </router-link>
    <div class="mt-auto border-t border-black/5 px-4 py-3 dark:border-white/10">
      <p class="text-xs opacity-60">{{ project.owner }}</p>
      <div class="mt-2 flex flex-wrap items-center gap-2">
        <a v-if="project.demo" :href="project.demo" target="_blank" rel="noopener" class="btn-primary !px-3 !py-1 !text-xs">Website ↗</a>
        <a v-if="project.github" :href="project.github" target="_blank" rel="noopener" class="btn-outline !px-3 !py-1 !text-xs">GitHub</a>
        <router-link :to="`/proyek/${project.memberId}/${project.id}`" class="btn-ghost !px-2.5 !py-1 !text-xs">Detail</router-link>
        <slot name="admin" />
      </div>
    </div>
  </article>
</template>
