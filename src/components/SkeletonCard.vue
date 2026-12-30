<script setup>
defineProps({
  variant: { type: String, default: 'project' } // project | member
})
</script>

<template>
  <div v-if="variant === 'member'" class="card animate-pulse p-5">
    <div class="flex items-center gap-4">
      <div class="h-14 w-14 shrink-0 rounded-2xl bg-black/10 dark:bg-white/10" />
      <div class="flex-1 space-y-2">
        <div class="h-4 w-3/4 rounded bg-black/10 dark:bg-white/10" />
        <div class="h-3 w-1/2 rounded bg-black/10 dark:bg-white/10" />
      </div>
    </div>
    <div class="mt-4 space-y-2">
      <div class="h-3 w-full rounded bg-black/10 dark:bg-white/10" />
      <div class="h-3 w-4/5 rounded bg-black/10 dark:bg-white/10" />
    </div>
    <div class="mt-4 flex gap-2">
      <div v-for="n in 3" :key="n" class="h-5 w-14 rounded-full bg-black/10 dark:bg-white/10" />
    </div>
    <div class="mt-5 h-9 w-full rounded-xl bg-black/10 dark:bg-white/10" />
  </div>

  <div v-else class="card animate-pulse overflow-hidden">
    <div class="h-44 w-full bg-black/10 dark:bg-white/10" />
    <div class="space-y-3 p-5">
      <div class="flex justify-between gap-2">
        <div class="h-5 w-24 rounded-full bg-black/10 dark:bg-white/10" />
        <div class="h-5 w-20 rounded-full bg-black/10 dark:bg-white/10" />
      </div>
      <div class="h-5 w-4/5 rounded bg-black/10 dark:bg-white/10" />
      <div class="space-y-1.5">
        <div class="h-3 w-full rounded bg-black/10 dark:bg-white/10" />
        <div class="h-3 w-5/6 rounded bg-black/10 dark:bg-white/10" />
      </div>
      <div class="flex gap-1.5 pt-1">
        <div v-for="n in 3" :key="n" class="h-5 w-14 rounded-md bg-black/10 dark:bg-white/10" />
      </div>
      <div class="flex items-center justify-between border-t divider pt-3">
        <div class="h-6 w-24 rounded-full bg-black/10 dark:bg-white/10" />
        <div class="h-7 w-16 rounded-lg bg-black/10 dark:bg-white/10" />
      </div>
    </div>
  </div>
</template>
