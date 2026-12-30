import { ref, computed } from 'vue'
import { getPortfolioBundle } from '../services/api'
import { enrichProjects, getProjectContributors, getProjectsForMember, isExternalRelation } from '../logic'

export function usePortfolio() {
  const members = ref([])
  const rawProjects = ref([])
  const projectMembers = ref([])
  const loading = ref(true)
  const error = ref(false)
  const errorMessage = ref('')

  const projects = computed(() =>
    enrichProjects(rawProjects.value, projectMembers.value, members.value)
  )

  const categories = computed(() => {
    const unique = [...new Set(rawProjects.value.map(p => p.category).filter(Boolean))]
    return unique.sort((a, b) => a.localeCompare(b))
  })

  const memberRoles = computed(() => {
    const unique = [...new Set(members.value.map(m => m.category).filter(Boolean))]
    return unique.sort((a, b) => a.localeCompare(b))
  })

  const stats = computed(() => {
    const collaborativeCount = projects.value.filter(p => p.resolvedType === 'collaborative').length
    const externalCount = new Set(
      projectMembers.value
        .filter(pm => isExternalRelation(pm) && pm?.externalName)
        .map(pm => pm.externalName.trim().toLowerCase())
    ).size
    return {
      members: members.value.length,
      projects: rawProjects.value.length,
      categories: categories.value.length,
      collaborative: collaborativeCount,
      externalCollaborators: externalCount
    }
  })

  const getContributors = projectId =>
    getProjectContributors(projectId, projectMembers.value, members.value)

  const getMemberProjects = memberId =>
    enrichProjects(
      getProjectsForMember(memberId, rawProjects.value, projectMembers.value),
      projectMembers.value,
      members.value
    )

  const load = async () => {
    loading.value = true
    error.value = false
    errorMessage.value = ''
    try {
      const bundle = await getPortfolioBundle()
      members.value = Array.isArray(bundle.members) ? bundle.members : []
      rawProjects.value = Array.isArray(bundle.projects) ? bundle.projects : []
      projectMembers.value = Array.isArray(bundle.projectMembers) ? bundle.projectMembers : []
    } catch (err) {
      error.value = true
      errorMessage.value =
        err?.message || 'Tidak dapat terhubung ke JSON Server (http://localhost:3001).'
    } finally {
      loading.value = false
    }
  }

  load()

  return {
    members,
    rawProjects,
    projects,
    projectMembers,
    categories,
    memberRoles,
    stats,
    loading,
    error,
    errorMessage,
    getContributors,
    getMemberProjects,
    load
  }
}
