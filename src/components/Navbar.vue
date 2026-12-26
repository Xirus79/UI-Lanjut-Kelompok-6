<script setup>
import { useTheme } from '../composables/useTheme'
const { dark, toggle } = useTheme()
const links = [['/', 'Home'], ['/tim', 'Tim'], ['/proyek', 'Proyek'], ['/kontak', 'Kontak']]
</script>
<template>
  <header class="bg-li text-white">
    <nav class="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 p-4 text-sm">
      <router-link to="/" class="mr-auto font-display text-xl font-bold text-sun">PortoLink</router-link>
      <router-link v-for="[to, t] in links" :key="to" :to="to" exact-active-class="text-sun underline underline-offset-8">{{ t }}</router-link>
      <button @click="toggle">{{ dark ? 'Terang' : 'Gelap' }}</button>
      <router-link to="/admin" class="rounded-lg border border-white/40 px-3 py-1">Admin</router-link>
    </nav>
  </header>
</template>
