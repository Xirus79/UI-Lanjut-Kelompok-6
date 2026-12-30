<script setup>
const links = [
  { to: '/', label: 'Home' },
  { to: '/tim', label: 'Tim' },
  { to: '/proyek', label: 'Proyek' },
  { to: '/kontak', label: 'Kontak' },
  { to: '/admin', label: 'Admin' }
]
</script>

<template>
  <footer class="mt-20 border-t divider bg-white/70 dark:bg-surface-cardDark/50">
    <div class="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div class="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <router-link to="/" class="inline-flex items-center gap-2.5">
              <img
                src="/logo-portolink.png"
                alt="Logo PortoLink"
                class="h-8 w-8 rounded-lg object-contain"
              />
              <span class="font-display text-xl font-bold tracking-tight text-plum-800 dark:text-white">
                Porto<span class="text-gold-600 dark:text-gold-400">Link</span>
              </span>
          </router-link>

          <p class="mt-3 max-w-sm text-sm leading-relaxed muted">
            Platform portofolio kolektif dan individual mahasiswa Sistem Informasi — Telkom University Jakarta.
            Menghubungkan profil anggota, keahlian, proyek individu, serta kolaborasi lintas tim.
          </p>
        </div>

        <div>
          <h3 class="text-xs font-semibold uppercase tracking-[0.14em] text-plum-700 dark:text-gold-400">Navigasi</h3>
          <ul class="mt-3 space-y-2 text-sm">
            <li v-for="link in links" :key="link.to">
              <router-link :to="link.to" class="muted transition hover:text-plum-800 dark:hover:text-white">
                {{ link.label }}
              </router-link>
            </li>
          </ul>
        </div>

        <div>
          <h3 class="text-xs font-semibold uppercase tracking-[0.14em] text-plum-700 dark:text-gold-400">Akademik</h3>
          <p class="mt-3 text-sm leading-relaxed muted">
            Tugas Besar Mata Kuliah<br />
            Pengembangan UI Lanjut<br />
            Kelompok 6 · S1 Sistem Informasi
          </p>
          <router-link to="/kontak" class="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-plum-700 hover:underline dark:text-gold-400">
            Hubungi tim →
          </router-link>
        </div>
      </div>

      <div class="mt-10 flex flex-col items-start justify-between gap-2 border-t divider pt-6 text-xs muted sm:flex-row sm:items-center">
        <p>© {{ new Date().getFullYear() }} PortoLink — Kelompok 6 UI Lanjut.</p>
        <p>Built with Vue 3, Tailwind CSS &amp; JSON Server (Local REST API).</p>
      </div>
    </div>
  </footer>
</template>
