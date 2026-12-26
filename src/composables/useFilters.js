import { ref } from 'vue'
// State global agar Navbar (search) dan HomeView (daftar) saling terhubung
const search = ref('')
const role = ref('All')
export const ROLES = ['All', 'UI/UX', 'Frontend', 'Backend', 'Mobile', 'Data', 'Product', 'System Analyst']
export const useFilters = () => ({ search, role })
