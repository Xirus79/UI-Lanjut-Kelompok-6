<script setup>
import { computed } from 'vue'
import { getInitials } from '../logic'
import CategoryBadge from './CategoryBadge.vue'
import TechnologyBadge from './TechnologyBadge.vue'

const props = defineProps({
  project: { type: Object, required: true }
})

const technologies = computed(() =>
  Array.isArray(props.project.technologies)
    ? props.project.technologies
    : Array.isArray(props.project.stack)
      ? props.project.stack
      : []
)

const coverImage = computed(() => props.project.coverImage || props.project.image || '')
const galleryCount = computed(() => (props.project.gallery || props.project.images || []).length)
const summary = computed(() => props.project.description || props.project.desc || '')
const projectType = computed(() => props.project.resolvedType || props.project.projectType || 'individual')
const contributors = computed(() => props.project.contributors || [])
const typeLabel = computed(() => (projectType.value === 'collaborative' ? 'Collaborative' : 'Individual'))
</script>

<template>
  <article class="card card-hover group relative flex h-full flex-col overflow-hidden">
    <div v-if="$slots.corner" class="absolute right-2.5 top-2.5 z-10">
      <slot name="corner" />
    </div>

    <router-link :to="`/proyek/${project.id}`" class="relative block overflow-hidden">
      <div v-if="coverImage" class="relative h-44 w-full overflow-hidden border-b divider bg-white dark:bg-surface-elevatedDark">
        <img
          :src="coverImage"
          :alt="`Cover proyek ${project.title}`"
          class="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
          loading="lazy"
        />
        <span
          v-if="galleryCount > 1"
          class="absolute bottom-2.5 right-2.5 rounded-full bg-black/75 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm"
        >
          {{ galleryCount }} media
        </span>
      </div>

      <div
        v-else
        class="relative flex h-44 flex-col justify-between overflow-hidden border-b divider p-5"
        :style="{
          background: `linear-gradient(135deg, ${project.color || '#3B1F4A'} 0%, #191224 100%)`
        }"
      >
        <div class="subtle-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
        <div class="relative flex items-center justify-between gap-2" :class="$slots.corner ? 'pr-14' : ''">
          <span class="rounded-full bg-black/30 px-2.5 py-0.5 text-[11px] font-semibold text-white/90 backdrop-blur-sm">
            {{ project.category }}
          </span>
          <span v-if="project.createdAt" class="text-[11px] font-medium text-white/75">
            {{ project.createdAt }}
          </span>
        </div>
        <div class="relative">
          <p class="font-display text-xl font-bold leading-tight text-white/95 line-clamp-2">
            {{ project.title }}
          </p>
        </div>
      </div>
    </router-link>

    <div class="flex flex-1 flex-col p-5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <CategoryBadge :label="project.category" accent="plum" />
        <CategoryBadge :label="typeLabel" :accent="projectType === 'collaborative' ? 'gold' : 'muted'" />
      </div>

      <router-link :to="`/proyek/${project.id}`" class="mt-3 block">
        <h3 class="font-display text-lg font-bold leading-snug transition group-hover:text-plum-700 dark:group-hover:text-gold-300">
          {{ project.title }}
        </h3>
      </router-link>

      <p v-if="summary" class="mt-2 line-clamp-2 text-xs leading-relaxed muted sm:text-[13px]">
        {{ summary }}
      </p>

      <div v-if="technologies.length" class="mt-3.5 flex flex-wrap gap-1.5">
        <TechnologyBadge v-for="tech in technologies.slice(0, 4)" :key="tech" :label="tech" />
        <span v-if="technologies.length > 4" class="inline-flex items-center px-1 text-[11px] muted">
          +{{ technologies.length - 4 }}
        </span>
      </div>

      <!-- Contributors preview & action -->
      <div class="mt-auto pt-4">
        <div class="flex items-center justify-between gap-3 border-t divider pt-3.5">
          <div class="flex min-w-0 items-center gap-2">
            <div v-if="contributors.length" class="flex -space-x-2">
              <template v-for="c in contributors.slice(0, 3)" :key="c.id || c.displayName">
                <img
                  v-if="c.photo"
                  :src="c.photo"
                  :alt="c.displayName"
                  :title="`${c.displayName}${c.isExternal ? ' (Eksternal)' : ''}`"
                  class="h-6 w-6 rounded-full border-2 border-white object-cover object-top dark:border-surface-cardDark"
                />
                <span
                  v-else
                  :title="`${c.displayName}${c.isExternal ? ' (Eksternal)' : ''}`"
                  class="grid h-6 w-6 place-items-center rounded-full border-2 border-white text-[9px] font-bold dark:border-surface-cardDark"
                  :class="c.isExternal ? 'bg-gold-500/25 text-gold-600 dark:text-gold-300' : 'bg-plum-700 text-gold-300'"
                >
                  {{ getInitials(c.displayName) }}
                </span>
              </template>
            </div>
            <span class="truncate text-xs muted">
              <template v-if="contributors.length === 1">{{ contributors[0].displayName }}</template>
              <template v-else-if="contributors.length > 1">{{ contributors.length }} kontributor</template>
              <template v-else>{{ project.meta || 'PortoLink' }}</template>
            </span>
          </div>

          <router-link :to="`/proyek/${project.id}`" class="shrink-0 text-xs font-semibold text-plum-700 hover:underline dark:text-gold-400">
            Detail →
          </router-link>
        </div>

        <div v-if="$slots.admin" class="mt-3 flex flex-wrap items-center gap-2 border-t divider pt-3">
          <slot name="admin" />
        </div>
      </div>
    </div>
  </article>
</template>
