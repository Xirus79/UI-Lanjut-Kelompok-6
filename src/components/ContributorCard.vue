<script setup>
import { getInitials } from '../logic'
import CategoryBadge from './CategoryBadge.vue'

defineProps({
  contributor: { type: Object, required: true }
})
</script>

<template>
  <article class="card flex h-full flex-col gap-3 p-4">
    <div class="flex items-start gap-3.5">
      <img
        v-if="!contributor.isExternal && contributor.photo"
        :src="contributor.photo"
        :alt="`Foto ${contributor.displayName}`"
        class="h-12 w-12 shrink-0 rounded-xl border divider object-cover object-top"
      />
      <span
        v-else
        class="grid h-12 w-12 shrink-0 place-items-center rounded-xl font-display text-sm font-bold"
        :class="
          contributor.isExternal
            ? 'border border-gold-500/30 bg-gold-500/10 text-gold-600 dark:text-gold-300'
            : 'bg-plum-700 text-gold-300'
        "
        aria-hidden="true"
      >
        {{ getInitials(contributor.displayName) }}
      </span>

      <div class="min-w-0 flex-1">
        <div class="flex flex-wrap items-center gap-1.5">
          <h3 class="truncate font-display text-base font-bold">{{ contributor.displayName }}</h3>
          <CategoryBadge v-if="contributor.isLead" label="Lead" accent="gold" />
        </div>
        <p class="text-xs font-medium text-plum-700 dark:text-gold-300/90">
          {{ contributor.contributionRole || (contributor.isExternal ? 'External Collaborator' : contributor.memberRole) }}
        </p>
        <p class="mt-0.5 text-[11px] muted">
          {{ contributor.isExternal ? 'Kolaborator Eksternal' : 'Anggota PortoLink' }}
        </p>
      </div>
    </div>

    <p v-if="contributor.contributionDescription" class="text-xs leading-relaxed muted">
      {{ contributor.contributionDescription }}
    </p>
    <p v-else class="text-xs italic muted opacity-75">
      Deskripsi kontribusi belum ditambahkan.
    </p>

    <div v-if="!contributor.isExternal && contributor.memberId" class="mt-auto pt-1">
      <router-link :to="`/profile/${contributor.memberId}`" class="btn-outline w-full !py-1.5 !text-xs">
        Lihat Profil Anggota →
      </router-link>
    </div>
    <div v-else class="mt-auto pt-1">
      <span class="inline-flex items-center rounded-lg border divider bg-black/[0.02] px-2.5 py-1 text-[11px] muted dark:bg-white/[0.03]">
        Bukan anggota resmi kelompok
      </span>
    </div>
  </article>
</template>
