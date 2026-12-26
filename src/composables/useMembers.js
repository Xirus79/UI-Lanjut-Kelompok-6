import { ref } from 'vue'
import { getMembers } from '../services/api'
export function useMembers() {
  const members = ref([]), loading = ref(true), error = ref(false)
  const load = async () => {
    loading.value = true; error.value = false
    try { members.value = await getMembers() } catch { error.value = true }
    loading.value = false
  }
  load()
  return { members, loading, error, load }
}
