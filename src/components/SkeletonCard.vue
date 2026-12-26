<template>
  <div class="card animate-pulse overflow-hidden">
    <div class="h-16 bg-gray-200 dark:bg-gray-700" />
    <div class="-mt-8 flex flex-col items-center px-4 pb-4">
      <div class="h-16 w-16 rounded-full border-4 border-white bg-gray-300 dark:border-[#1D2226] dark:bg-gray-600" />
      <div class="mt-3 h-4 w-32 rounded bg-gray-200 dark:bg-gray-700" />
      <div class="mt-2 h-3 w-44 rounded bg-gray-200 dark:bg-gray-700" />
      <div class="mt-4 flex gap-2"><div class="h-5 w-14 rounded-full bg-gray-200 dark:bg-gray-700" v-for="n in 3" :key="n" /></div>
      <div class="mt-5 h-8 w-full rounded-full bg-gray-200 dark:bg-gray-700" />
    </div>
  </div>
</template>
