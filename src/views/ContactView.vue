<script setup>
import { usePortfolio } from '../composables/usePortfolio'
import { useToast } from '../composables/useToast'
import { getInitials, formatWhatsAppUrl } from '../logic'
import SectionHeading from '../components/SectionHeading.vue'
import CategoryBadge from '../components/CategoryBadge.vue'
import StateBox from '../components/StateBox.vue'

const { members, loading, error, errorMessage, load } = usePortfolio()
const { push } = useToast()

async function copyEmail(email) {
  try {
    await navigator.clipboard.writeText(email)
    push('Email berhasil disalin')
  } catch {
    push('Gagal menyalin email', 'error')
  }
}
</script>

<template>
  <div class="space-y-8">
    <SectionHeading
      eyebrow="Kontak & Kolaborasi"
      title="Hubungi Tim PortoLink"
      description="Ingin berdiskusi seputar proyek, riset, atau peluang kolaborasi? Hubungi langsung anggota tim melalui kontak yang tersedia."
    />

    <!-- Team Info Card -->
    <div class="card grid gap-6 p-6 sm:grid-cols-[1.4fr_1fr] sm:p-7">
      <div>
        <span class="chip-gold">Kelompok 6 · UI Lanjut</span>
        <h2 class="mt-3 font-display text-xl font-bold sm:text-2xl">
          Program Studi S1 Sistem Informasi
        </h2>
        <p class="mt-2 text-sm leading-relaxed muted">
          Telkom University Jakarta. Kami terbuka untuk diskusi pengembangan antarmuka,
          analisis sistem, pengembangan web &amp; mobile, serta analisis data.
        </p>
      </div>
      <div class="flex flex-col justify-center gap-2 rounded-2xl border divider bg-black/[0.02] p-4 text-sm dark:bg-white/[0.03]">
        <p class="text-xs font-semibold uppercase tracking-wider muted">Kontak Anggota</p>
        <p class="text-sm font-medium">
          {{ loading ? 'Memuat daftar kontak...' : `${members.length} anggota terdaftar di direktori` }}
        </p>
        <p class="text-xs muted">
          Tautan email, WhatsApp, GitHub, dan LinkedIn hanya ditampilkan jika tersedia pada data profil.
        </p>
      </div>
    </div>

    <StateBox
      :loading="loading"
      :error="error"
      :error-message="errorMessage"
      :empty="!members.length"
      loading-variant="member"
      :loading-count="6"
      empty-title="Belum ada kontak anggota"
      @retry="load"
    >
      <div class="grid gap-4 md:grid-cols-2">
        <article v-for="m in members" :key="m.id" class="card card-hover flex flex-col gap-4 p-5">
          <div class="flex items-start gap-4">
            <img
              v-if="m.photo"
              :src="m.photo"
              :alt="`Foto ${m.name}`"
              class="h-12 w-12 shrink-0 rounded-xl border divider object-cover object-top"
            />
            <span
              v-else
              class="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-plum-700 font-display text-sm font-bold text-gold-300"
            >
              {{ getInitials(m.name) }}
            </span>

            <div class="min-w-0 flex-1">
              <router-link :to="`/profile/${m.id}`" class="font-display text-base font-bold hover:text-plum-700 hover:underline dark:hover:text-gold-300">
                {{ m.name }}
              </router-link>
              <p class="text-xs muted">{{ m.role }}</p>
              <div class="mt-1.5 flex flex-wrap items-center gap-2">
                <CategoryBadge :label="m.category || m.role" accent="plum" />
                <span v-if="m.location" class="text-[11px] muted">{{ m.location }}</span>
              </div>
            </div>
          </div>

          <div class="flex flex-wrap gap-2 border-t divider pt-3.5 text-xs">
            <button v-if="m.email" type="button" class="btn-outline !px-3 !py-1.5 !text-xs" @click="copyEmail(m.email)">
              Salin Email
            </button>
            <a v-if="m.email" :href="`mailto:${m.email}`" class="btn-ghost !px-3 !py-1.5 !text-xs">
              {{ m.email }}
            </a>
            <a
              v-if="m.phone"
              :href="formatWhatsAppUrl(m.phone)"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-ghost !px-3 !py-1.5 !text-xs"
            >
              WhatsApp ↗
            </a>
            <a
              v-if="m.github"
              :href="m.github"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-ghost !px-3 !py-1.5 !text-xs"
            >
              GitHub ↗
            </a>
            <a
              v-if="m.linkedin"
              :href="m.linkedin"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-ghost !px-3 !py-1.5 !text-xs"
            >
              LinkedIn ↗
            </a>
          </div>
        </article>
      </div>
    </StateBox>
  </div>
</template>
