<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useTheme } from '../composables/useTheme'
import { useAuth } from '../composables/useAuth'

const { dark, toggle } = useTheme()
const { isAdmin } = useAuth()
const route = useRoute()
const mobileOpen = ref(false)

const links = [
  { to: '/', label: 'Home' },
  { to: '/tim', label: 'Tim' },
  { to: '/proyek', label: 'Proyek' },
  { to: '/kontak', label: 'Kontak' }
]

const isActive = to => (to === '/' ? route.path === '/' : route.path.startsWith(to))

watch(() => route.fullPath, () => {
  mobileOpen.value = false
})
</script>

<template>
  <header class="sticky top-0 z-40 border-b divider bg-white/85 backdrop-blur-md dark:bg-surface-dark/85">
    <nav class="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6" aria-label="Navigasi utama">
      <router-link to="/" class="flex items-center gap-2.5">
        <span class="grid h-8 w-8 place-items-center rounded-lg bg-plum-700 text-xs font-extrabold tracking-tight text-gold-400 shadow-sm dark:bg-plum-700">
          PL
        </span>
        <span class="font-display text-xl font-bold tracking-tight text-plum-800 dark:text-white">
          Porto<span class="text-gold-600 dark:text-gold-400">Link</span>
        </span>
      </router-link>

      <!-- Desktop nav -->
      <div class="hidden items-center gap-1 md:flex">
        <router-link
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          class="relative rounded-lg px-3.5 py-2 text-sm font-medium transition-colors"
          :class="
            isActive(link.to)
              ? 'text-plum-800 dark:text-white'
              : 'text-[#625A6F] hover:text-plum-800 dark:text-[#9A91A7] dark:hover:text-white'
          "
        >
          {{ link.label }}
          <span
            v-if="isActive(link.to)"
            class="absolute bottom-0.5 left-3.5 right-3.5 h-0.5 rounded-full bg-gold-500 dark:bg-gold-400"
            aria-hidden="true"
          />
        </router-link>
      </div>

      <!-- Actions -->
      <div class="flex items-center gap-2">
        <button
          type="button"
          class="grid h-9 w-9 place-items-center rounded-xl border divider text-[#5A5266] transition hover:border-plum-400/50 hover:text-plum-800 dark:text-[#B4ABC0] dark:hover:border-gold-400/40 dark:hover:text-gold-300"
          :aria-label="dark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'"
          :title="dark ? 'Mode terang' : 'Mode gelap'"
          @click="toggle"
        >
          <!-- Sun icon (shown when dark) -->
          <svg v-if="dark" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
          </svg>
          <!-- Moon icon (shown when light) -->
          <svg v-else class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
          </svg>
        </button>

        <router-link
          to="/admin"
          class="hidden rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:inline-flex sm:items-center sm:gap-1.5"
          :class="
            isAdmin
              ? 'bg-gold-500 text-[#16111D] hover:bg-gold-400'
              : 'border divider text-[#4A4156] hover:border-plum-400/50 hover:text-plum-800 dark:text-[#D1C8DC] dark:hover:border-gold-400/40 dark:hover:text-gold-300'
          "
        >
          <span v-if="isAdmin" class="h-1.5 w-1.5 rounded-full bg-[#16111D]" aria-hidden="true" />
          {{ isAdmin ? 'Admin Aktif' : 'Admin' }}
        </router-link>

        <!-- Mobile hamburger -->
        <button
          type="button"
          class="grid h-9 w-9 place-items-center rounded-xl border divider text-[#5A5266] transition hover:text-plum-800 md:hidden dark:text-[#D1C8DC]"
          :aria-expanded="mobileOpen"
          aria-label="Toggle menu navigasi"
          @click="mobileOpen = !mobileOpen"
        >
          <svg v-if="!mobileOpen" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
          <svg v-else class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
    </nav>

    <!-- Mobile Menu -->
    <div v-if="mobileOpen" class="border-t divider bg-white px-4 py-3 md:hidden dark:bg-surface-cardDark">
      <div class="flex flex-col gap-1">
        <router-link
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          class="rounded-xl px-3.5 py-2.5 text-sm font-medium transition"
          :class="
            isActive(link.to)
              ? 'bg-plum-700/10 text-plum-800 dark:bg-gold-400/10 dark:text-gold-300'
              : 'text-[#5A5266] hover:bg-black/5 dark:text-[#B4ABC0] dark:hover:bg-white/5'
          "
        >
          {{ link.label }}
        </router-link>
        <router-link
          to="/admin"
          class="mt-1 rounded-xl border divider px-3.5 py-2.5 text-center text-sm font-semibold"
          :class="isAdmin ? 'border-gold-500/40 bg-gold-500 text-[#16111D]' : 'text-plum-800 dark:text-[#F4F1F8]'"
        >
          {{ isAdmin ? 'Panel Admin (Aktif)' : 'Admin Login' }}
        </router-link>
      </div>
    </div>
  </header>
</template>
