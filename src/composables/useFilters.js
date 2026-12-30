import { ref } from 'vue'

// Shared filter state so filters persist gracefully across navigation
const search = ref('')
const role = ref('All')

const projectSearch = ref('')
const projectCategory = ref('All')
const projectMember = ref('All')
const projectType = ref('All')

export const ROLES = ['All', 'UI/UX', 'Frontend', 'Backend', 'Mobile', 'Data', 'Product', 'System Analyst']

export const useFilters = () => ({
  search,
  role,
  projectSearch,
  projectCategory,
  projectMember,
  projectType,
  resetMemberFilters() {
    search.value = ''
    role.value = 'All'
  },
  resetProjectFilters() {
    projectSearch.value = ''
    projectCategory.value = 'All'
    projectMember.value = 'All'
    projectType.value = 'All'
  }
})
