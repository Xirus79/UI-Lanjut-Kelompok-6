<script setup>
import { ref, computed } from 'vue'
import { getMember, endorseSkill } from '../services/api'
import { useToast } from '../composables/useToast'
import { allProjects, applyEndorse } from '../logic'
import StateBox from '../components/StateBox.vue'
import ProjectCard from '../components/ProjectCard.vue'
import ContactModal from '../components/ContactModal.vue'
const props = defineProps({ id: String })
const { push } = useToast()
const m = ref(null), loading = ref(true), error = ref(false), contact = ref(false), busy = ref(false)
const key = `endorse-${props.id}`
const mine = ref(JSON.parse(localStorage.getItem(key) || '[]'))
const projects = computed(() => m.value ? allProjects([m.value]) : [])
async function load() {
  loading.value = true; error.value = false
  try { m.value = await getMember(props.id) } catch { error.value = true }
  loading.value = false
}
load()
async function toggle(name) {
  const on = mine.value.includes(name)
  busy.value = true
  try {
    await endorseSkill(props.id, name, on ? -1 : 1)
    m.value.skills = applyEndorse(m.value.skills, name, on ? -1 : 1)
    mine.value = on ? mine.value.filter(n => n !== name) : [...mine.value, name]
    localStorage.setItem(key, JSON.stringify(mine.value))
    push(on ? `Endorse ${name} dibatalkan` : `Kamu endorse ${name}`)
  } catch { push('Gagal menyimpan endorse', 'error') }
  busy.value = false
}
</script>
<template>
  <StateBox :loading="loading" :error="error" :empty="!m" @retry="load">
    <div v-if="m" class="grid gap-4 lg:grid-cols-[320px_1fr]">
      <aside class="space-y-4">
        <div class="card p-5"><img v-if="m.photo" :src="m.photo" :alt="`Foto ${m.name}`" class="h-24 w-24 rounded-3xl object-cover" />
          <span v-else class="grid h-24 w-24 place-items-center rounded-3xl bg-li text-4xl font-bold text-sun">{{ m.name[0] }}</span>
          <h1 class="mt-3 font-display text-2xl font-bold">{{ m.name }}</h1><p>{{ m.role }}</p><p class="mt-2 text-sm">{{ m.about }}</p>
          <div class="mt-4 flex flex-wrap gap-2"><button class="btn-primary" @click="contact = true">Hubungi</button>
            <a v-if="m.github" :href="m.github" target="_blank" rel="noopener" class="btn-outline">GitHub</a></div></div>
        <div class="card p-5"><h2 class="font-semibold">Skill</h2><p class="text-xs opacity-70">Endorse = dukungan bahwa skill ini memang dikuasai. Klik lagi untuk membatalkan.</p>
          <div v-for="s in m.skills" :key="s.name" class="mt-3 flex items-center justify-between gap-2 text-sm"><span>{{ s.name }} ({{ s.endorsements }})<span v-if="s.desc" class="block text-xs opacity-70">{{ s.desc }}</span></span>
            <button :disabled="busy" :aria-pressed="mine.includes(s.name)" :class="mine.includes(s.name) ? 'btn-primary' : 'btn-outline'" @click="toggle(s.name)">{{ mine.includes(s.name) ? 'Batalkan' : 'Endorse' }}</button></div></div>
      </aside>
      <div class="space-y-4">
        <div class="grid gap-4 sm:grid-cols-2"><ProjectCard v-for="p in projects" :key="p.id" :project="p" /></div>
        <section v-for="[t, items] in [['Pengalaman', m.experience || []], ['Pendidikan', m.education || []]]" :key="t" class="card p-5"><h2 class="font-semibold">{{ t }}</h2>
          <div v-for="e in items" :key="e.title" class="mt-3 text-sm"><b>{{ e.title }}</b><p>{{ [e.org, e.period].filter(Boolean).join(', ') }}</p><p class="opacity-70">{{ e.desc }}</p></div></section>
        <section v-if="m.certifications?.length" class="card p-5"><h2 class="font-semibold">Sertifikasi</h2>
          <div v-for="c in m.certifications" :key="c.title" class="mt-3 text-sm"><b>{{ c.title }}</b><p>{{ c.org }}</p></div></section>
      </div>
      <ContactModal v-if="contact" :member="m" @close="contact = false" />
    </div>
  </StateBox>
</template>
