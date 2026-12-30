<script setup>
import { computed } from 'vue'
import { usePortfolio } from '../composables/usePortfolio'
import { isExternalRelation } from '../logic'
import SectionHeading from '../components/SectionHeading.vue'
import ProfileCard from '../components/ProfileCard.vue'
import ProjectCard from '../components/ProjectCard.vue'
import StateBox from '../components/StateBox.vue'

const { members, projects, projectMembers, stats, loading, error, errorMessage, load } = usePortfolio()

const projectCountByMember = computed(() => {
  const validProjectIds = new Set(projects.value.map(p => String(p.id)))
  const map = new Map()
  for (const pm of projectMembers.value) {
    if (isExternalRelation(pm) || !validProjectIds.has(String(pm.projectId))) continue
    const k = String(pm.memberId)
    map.set(k, (map.get(k) || 0) + 1)
  }
  return map
})

const featuredMembers = computed(() => {
  const withPhoto = members.value.filter(m => Boolean(m.photo))
  const withoutPhoto = members.value.filter(m => !m.photo)
  return [...withPhoto, ...withoutPhoto].slice(0, 3)
})

const featuredProjects = computed(() => {
  const withCover = projects.value.filter(p => Boolean(p.coverImage))
  const withoutCover = projects.value.filter(p => !p.coverImage)
  return [...withCover, ...withoutCover].slice(0, 4)
})

const heroPreviews = computed(() =>
  projects.value.filter(p => Boolean(p.coverImage)).slice(0, 3)
)

const principles = [
  {
    num: '01',
    title: 'Portofolio Individual',
    desc: 'Setiap anggota memiliki ruang profil mandiri yang menampilkan keahlian, pengalaman, pendidikan, dan karya pribadinya.'
  },
  {
    num: '02',
    title: 'Kolaborasi Internal',
    desc: 'Proyek lintas peran di dalam tim PortoLink terhubung langsung ke profil setiap anggota yang berkontribusi.'
  },
  {
    num: '03',
    title: 'Kolaborator Eksternal',
    desc: 'Proyek yang dikerjakan bersama pihak luar tetap dicatat secara transparan tanpa mencampurkan keanggotaan tim.'
  }
]
</script>

<template>
  <div class="space-y-16 sm:space-y-20">
    <!-- Hero Section -->
    <section class="relative overflow-hidden rounded-3xl border border-plum-700/20 bg-gradient-to-br from-[#23122C] via-[#170F20] to-[#0E0B12] p-7 text-white shadow-soft sm:p-12 lg:p-14">
      <div class="subtle-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
      <div
        class="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-plum-500/25 blur-3xl"
        aria-hidden="true"
      />
      <div
        class="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-gold-500/15 blur-3xl"
        aria-hidden="true"
      />

      <div class="relative grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <span class="inline-flex items-center gap-2 rounded-full border border-gold-400/25 bg-gold-400/10 px-3 py-1 text-xs font-semibold tracking-wide text-gold-300">
            <span class="h-1.5 w-1.5 rounded-full bg-gold-400" aria-hidden="true" />
            PortoLink · Kelompok 6 UI Lanjut
          </span>

          <h1 class="mt-5 font-display text-3xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.35rem]">
            Different Minds.
            <span class="block text-gold-300">Shared Creativity.</span>
            Meaningful Projects.
          </h1>

          <p class="mt-5 max-w-xl text-sm leading-relaxed text-[#CFC6DB] sm:text-base">
            Portofolio kolaboratif dan individual yang menampilkan profil anggota, keahlian lintas disiplin,
            serta proyek digital yang dibangun secara mandiri maupun bersama kolaborator internal dan eksternal.
          </p>

          <div class="mt-8 flex flex-wrap gap-3">
            <router-link to="/proyek" class="btn-gold !px-6 !py-3">
              Jelajahi Proyek
              <span aria-hidden="true">→</span>
            </router-link>
            <router-link
              to="/tim"
              class="btn border border-white/20 bg-white/[0.06] !px-6 !py-3 text-white hover:border-gold-400/50 hover:bg-white/[0.1]"
            >
              Kenali Anggota Tim
            </router-link>
          </div>
        </div>

        <!-- Visual Preview Collage (local assets only) -->
        <div class="hidden lg:block">
          <div class="grid grid-cols-2 gap-3.5">
            <template v-if="heroPreviews.length">
              <router-link
                v-if="heroPreviews[0]"
                :to="`/proyek/${heroPreviews[0].id}`"
                class="group col-span-2 overflow-hidden rounded-2xl border border-white/10 bg-[#1B1324] shadow-xl transition hover:-translate-y-0.5 hover:border-gold-400/40"
              >
                <div class="relative h-44 overflow-hidden">
                  <img
                    :src="heroPreviews[0].coverImage"
                    :alt="heroPreviews[0].title"
                    class="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.03]"
                  />
                  <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                  <div class="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-2">
                    <div class="min-w-0">
                      <p class="text-[10px] font-semibold uppercase tracking-wider text-gold-300">{{ heroPreviews[0].category }}</p>
                      <p class="truncate text-sm font-bold text-white">{{ heroPreviews[0].title }}</p>
                    </div>
                    <span class="shrink-0 text-xs text-white/80">↗</span>
                  </div>
                </div>
              </router-link>

              <router-link
                v-for="item in heroPreviews.slice(1, 3)"
                :key="item.id"
                :to="`/proyek/${item.id}`"
                class="group overflow-hidden rounded-2xl border border-white/10 bg-[#1B1324] shadow-xl transition hover:-translate-y-0.5 hover:border-gold-400/40"
              >
                <div class="relative h-32 overflow-hidden">
                  <img
                    :src="item.coverImage"
                    :alt="item.title"
                    class="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.04]"
                  />
                  <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <p class="absolute bottom-2.5 left-3 right-3 truncate text-xs font-semibold text-white">
                    {{ item.title }}
                  </p>
                </div>
              </router-link>
            </template>

            <div
              v-else
              class="col-span-2 grid h-72 place-items-center rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-center text-sm text-[#CFC6DB]"
            >
              Menampilkan karya digital tim PortoLink langsung dari API lokal.
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Dynamic Team Overview & Stats (from JSON Server API) -->
    <section aria-label="Ringkasan tim">
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div class="card p-5">
          <p class="text-xs font-semibold uppercase tracking-[0.12em] muted">Anggota Aktif</p>
          <p class="mt-2 font-display text-3xl font-bold text-plum-700 dark:text-gold-400">
            {{ loading ? '—' : stats.members }}
          </p>
          <p class="mt-1 text-xs muted">Profil individual terhubung API</p>
        </div>

        <div class="card p-5">
          <p class="text-xs font-semibold uppercase tracking-[0.12em] muted">Total Proyek</p>
          <p class="mt-2 font-display text-3xl font-bold text-plum-700 dark:text-gold-400">
            {{ loading ? '—' : stats.projects }}
          </p>
          <p class="mt-1 text-xs muted">Karya individual &amp; kolaboratif</p>
        </div>

        <div class="card p-5">
          <p class="text-xs font-semibold uppercase tracking-[0.12em] muted">Kategori Proyek</p>
          <p class="mt-2 font-display text-3xl font-bold text-plum-700 dark:text-gold-400">
            {{ loading ? '—' : stats.categories }}
          </p>
          <p class="mt-1 text-xs muted">Bidang web, UI/UX, data &amp; lainnya</p>
        </div>

        <div class="card p-5">
          <p class="text-xs font-semibold uppercase tracking-[0.12em] muted">Proyek Kolaboratif</p>
          <p class="mt-2 font-display text-3xl font-bold text-plum-700 dark:text-gold-400">
            {{ loading ? '—' : stats.collaborative }}
          </p>
          <p class="mt-1 text-xs muted">Lintas anggota &amp; kolaborator luar</p>
        </div>
      </div>

      <div class="mt-6 grid gap-4 md:grid-cols-3">
        <div v-for="p in principles" :key="p.num" class="card p-5">
          <span class="font-display text-xs font-bold tracking-widest text-gold-600 dark:text-gold-400">{{ p.num }}</span>
          <h3 class="mt-2 font-display text-lg font-bold">{{ p.title }}</h3>
          <p class="mt-1.5 text-sm leading-relaxed muted">{{ p.desc }}</p>
        </div>
      </div>
    </section>

    <!-- Featured Members -->
    <section>
      <SectionHeading
        eyebrow="Anggota Tim"
        title="Individu di balik karya"
        description="Kenali beberapa anggota PortoLink beserta bidang keahlian dan proyek yang melibatkan mereka."
      >
        <template #action>
          <router-link to="/tim" class="btn-outline">Lihat Semua Anggota →</router-link>
        </template>
      </SectionHeading>

      <div class="mt-6">
        <StateBox
          :loading="loading"
          :error="error"
          :error-message="errorMessage"
          :empty="!featuredMembers.length"
          loading-variant="member"
          :loading-count="3"
          empty-title="Belum ada anggota"
          @retry="load"
        >
          <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <ProfileCard
              v-for="m in featuredMembers"
              :key="m.id"
              :member="m"
              :project-count="projectCountByMember.get(String(m.id)) || 0"
            />
          </div>
        </StateBox>
      </div>
    </section>

    <!-- Featured Projects -->
    <section>
      <SectionHeading
        eyebrow="Karya Pilihan"
        title="Proyek unggulan"
        description="Kumpulan proyek digital terpilih yang menampilkan kategori, teknologi, serta kontributor di baliknya."
      >
        <template #action>
          <router-link to="/proyek" class="btn-outline">Lihat Semua Proyek →</router-link>
        </template>
      </SectionHeading>

      <div class="mt-6">
        <StateBox
          :loading="loading"
          :error="error"
          :error-message="errorMessage"
          :empty="!featuredProjects.length"
          loading-variant="project"
          :loading-count="4"
          empty-title="Belum ada proyek"
          @retry="load"
        >
          <div class="grid gap-5 sm:grid-cols-2">
            <ProjectCard v-for="p in featuredProjects" :key="p.id" :project="p" />
          </div>
        </StateBox>
      </div>
    </section>
  </div>
</template>
