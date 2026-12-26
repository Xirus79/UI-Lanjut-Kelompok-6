<script setup>
import { useRoute } from 'vue-router'
import Navbar from './components/Navbar.vue'
import AppFooter from './components/AppFooter.vue'
import ToastHost from './components/ToastHost.vue'
const route = useRoute()
</script>
<template>
  <Navbar v-if="!route.meta.admin" />
  <main class="mx-auto max-w-6xl px-4 py-6"><router-view :key="route.path" /></main>
  <AppFooter v-if="!route.meta.admin" />
  <ToastHost />
</template>
