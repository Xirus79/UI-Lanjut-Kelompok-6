<script setup>
import { useRoute } from 'vue-router'
import Navbar from './components/Navbar.vue'
import AppFooter from './components/AppFooter.vue'
import ToastHost from './components/ToastHost.vue'

const route = useRoute()
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <Navbar v-if="!route.meta.admin" />
    <main class="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
      <router-view v-slot="{ Component }">
        <transition name="page" mode="out-in">
          <component :is="Component" :key="route.path" />
        </transition>
      </router-view>
    </main>
    <AppFooter v-if="!route.meta.admin" />
    <ToastHost />
  </div>
</template>
