<script setup>
defineProps({ project: Object })
</script>
<template>
  <router-link :to="`/proyek/${project.memberId}/${project.id}`" class="card block overflow-hidden hover:border-li">
    <img v-if="project.image" :src="project.image" :alt="project.title" class="h-36 w-full bg-white object-cover object-top" />
    <div v-else class="h-36" :style="{ background: project.color }" />
    <div class="p-4"><span class="chip">{{ project.category }}</span>
      <h3 class="mt-2 font-semibold">{{ project.title }}</h3>
      <p class="text-sm opacity-70">{{ project.owner }} · {{ project.stack.join(', ') }}</p></div>
  </router-link>
</template>
