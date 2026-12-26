<script setup>
defineProps({ member: { type: Object, required: true } })
</script>
<template>
  <router-link :to="`/profile/${member.id}`" class="card flex gap-4 p-4 hover:border-li">
    <img v-if="member.photo" :src="member.photo" :alt="`Foto ${member.name}`" class="h-16 w-16 shrink-0 rounded-2xl object-cover" />
    <span v-else class="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-li text-2xl font-bold text-sun">{{ member.name[0] }}</span>
    <div class="min-w-0"><h3 class="font-semibold leading-snug">{{ member.name }}</h3><p class="text-sm opacity-70">{{ member.role }}</p>
      <div class="mt-2 flex flex-wrap gap-1"><span v-for="s in member.skills.slice(0, 3)" :key="s.name" class="chip">{{ s.name }}</span></div></div>
  </router-link>
</template>
