<script setup>
import { getInitials } from '../logic'
import CategoryBadge from './CategoryBadge.vue'
import TechnologyBadge from './TechnologyBadge.vue'

defineProps({
  member: { type: Object, required: true },
  projectCount: { type: Number, default: null }
})
</script>

<template>
  <article class="card card-hover group flex h-full flex-col p-5">
    <div class="flex items-start gap-4">
      <div class="relative shrink-0">
        <img
          v-if="member.photo"
          :src="member.photo"
          :alt="`Foto ${member.name}`"
          class="h-14 w-14 rounded-2xl border divider object-cover object-top"
          loading="lazy"
        />
        <span
          v-else
          class="grid h-14 w-14 place-items-center rounded-2xl border border-gold-400/20 bg-gradient-to-br from-plum-700 to-plum-900 font-display text-lg font-bold text-gold-300"
          aria-hidden="true"
        >
          {{ getInitials(member.name) }}
        </span>
      </div>

      <div class="min-w-0 flex-1">
        <h3 class="truncate font-display text-base font-bold leading-snug group-hover:text-plum-700 dark:group-hover:text-gold-300">
          {{ member.name }}
        </h3>
        <p class="mt-0.5 truncate text-sm muted">{{ member.role }}</p>
        <div class="mt-2 flex flex-wrap items-center gap-1.5">
          <CategoryBadge :label="member.category || member.role" accent="plum" />
          <span v-if="projectCount !== null" class="text-[11px] font-medium muted">
            {{ projectCount }} proyek
          </span>
        </div>
      </div>
    </div>

    <p v-if="member.about" class="mt-4 line-clamp-2 text-xs leading-relaxed muted sm:text-[13px]">
      {{ member.about }}
    </p>

    <div v-if="member.skills?.length" class="mt-4 flex flex-wrap gap-1.5">
      <TechnologyBadge
        v-for="s in member.skills.slice(0, 3)"
        :key="typeof s === 'string' ? s : s.name"
        :label="typeof s === 'string' ? s : s.name"
      />
      <span
        v-if="member.skills.length > 3"
        class="inline-flex items-center px-1.5 py-0.5 text-[11px] font-medium muted"
      >
        +{{ member.skills.length - 3 }}
      </span>
    </div>

    <div class="mt-auto pt-5">
      <router-link :to="`/profile/${member.id}`" class="btn-outline w-full !py-2 !text-xs">
        Lihat Profil
        <span aria-hidden="true" class="transition-transform group-hover:translate-x-0.5">→</span>
      </router-link>
    </div>
  </article>
</template>
