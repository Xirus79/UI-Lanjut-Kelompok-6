<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useMembers } from '../composables/useMembers'
import { useAuth } from '../composables/useAuth'
import { useToast } from '../composables/useToast'
import { createMember, updateMember, deleteMember, getMember } from '../services/api'
import { parseSkills, toList } from '../logic'
import StateBox from '../components/StateBox.vue'
import FormModal from '../components/FormModal.vue'
const { members, loading, error, load } = useMembers()
const { push } = useToast(), { logout } = useAuth(), router = useRouter()
const form = ref(null), saving = ref(false)
const MF = [['name', 'Nama', 1], ['role', 'Role', 1], ['category', 'Kategori (UI/UX, Frontend, Backend, Mobile, Data, Product, System Analyst)', 1], ['email', 'Email', 1], ['about', 'Tentang'], ['github', 'URL GitHub'], ['linkedin', 'URL LinkedIn'], ['skillText', 'Skill, format Nama:level, pisahkan koma']]
const PF = [['title', 'Judul', 1], ['category', 'Kategori', 1], ['desc', 'Deskripsi', 1], ['background', 'Latar belakang'], ['goal', 'Tujuan'], ['featureText', 'Fitur (koma)'], ['stackText', 'Teknologi (koma)'], ['contribution', 'Kontribusi anggota'], ['image', 'URL gambar dokumentasi'], ['demo', 'URL demo'], ['github', 'URL GitHub']]
const editMember = m => form.value = { type: 'member', title: m ? 'Edit anggota' : 'Tambah anggota', fields: MF, initial: m ? { ...m, skillText: m.skills.map(s => `${s.name}:${s.level}`).join(', ') } : {} }
const editProject = (m, p) => form.value = { type: 'project', memberId: m.id, title: p ? 'Edit proyek' : 'Tambah proyek', fields: PF, initial: p ? { ...p, featureText: p.features.join(', '), stackText: p.stack.join(', ') } : {} }
async function run(job, message) {
  saving.value = true
  try { await job(); form.value = null; push(message); await load() } catch { push('Gagal menyimpan ke API', 'error') }
  saving.value = false
}
const save = f => run(async () => {
  if (form.value.type === 'member') {
    const { skillText, ...d } = f
    d.skills = parseSkills(skillText, d.skills)
    return d.id ? updateMember(d) : createMember({ ...d, projects: [], experience: [], education: [], color: ['#3B1F4A', '#F2B705'] })
  }
  const { featureText, stackText, ...d } = f
  const p = { ...d, id: d.id || `p-${Date.now()}`, color: d.color || '#3B1F4A', features: toList(featureText), stack: toList(stackText) }
  const m = await getMember(form.value.memberId)
  m.projects = d.id ? m.projects.map(x => x.id === d.id ? p : x) : [...m.projects, p]
  return updateMember(m)
}, 'Data disimpan')
const removeMember = m => confirm(`Hapus ${m.name}?`) && run(() => deleteMember(m.id), 'Anggota dihapus')
const removeProject = (m, p) => confirm(`Hapus ${p.title}?`) && run(() => updateMember({ ...m, projects: m.projects.filter(x => x.id !== p.id) }), 'Proyek dihapus')
const out = () => { logout(); router.push('/') }
</script>
<template>
  <div class="grid gap-4 md:grid-cols-[200px_1fr]">
    <aside class="flex flex-wrap items-center gap-2 rounded-2xl bg-ink p-4 text-white md:flex-col md:items-stretch">
      <b class="mr-auto text-sun">Panel admin</b><button class="btn-primary !bg-sun !text-ink" @click="editMember()">Tambah anggota</button>
      <router-link to="/" class="btn text-white">Lihat situs</router-link><button class="btn text-white" @click="out">Keluar</button>
    </aside>
    <StateBox :loading="loading" :error="error" :empty="!members.length" @retry="load">
      <div class="space-y-3">
        <section v-for="m in members" :key="m.id" class="card p-4 text-sm">
          <div class="flex flex-wrap gap-2"><b class="mr-auto">{{ m.name }}, {{ m.role }}</b>
            <router-link :to="`/profile/${m.id}`" class="btn-primary !px-3 !py-1 !text-xs">Edit CV</router-link>
            <button class="btn-outline" @click="editProject(m)">Tambah proyek</button><button class="btn-outline" @click="editMember(m)">Edit</button><button class="btn text-red-600" @click="removeMember(m)">Hapus</button></div>
          <div v-for="p in m.projects" :key="p.id" class="mt-2 flex items-center gap-2 border-t border-black/10 pt-2 dark:border-white/10"><span class="mr-auto">{{ p.title }}</span>
            <button class="btn-ghost" @click="editProject(m, p)">Edit</button><button class="btn text-red-600" @click="removeProject(m, p)">Hapus</button></div>
        </section>
      </div>
    </StateBox>
    <FormModal v-if="form" v-bind="form" :saving="saving" @close="form = null" @save="save" />
  </div>
</template>
