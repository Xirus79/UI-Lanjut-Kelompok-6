import { ref } from 'vue'
import { checkLogin } from '../logic'
const isAdmin = ref(sessionStorage.getItem('admin') === '1')
export const useAuth = () => ({
  isAdmin,
  login(u, p) { if (!checkLogin(u, p)) return false; sessionStorage.setItem('admin', '1'); return (isAdmin.value = true) },
  logout() { sessionStorage.removeItem('admin'); isAdmin.value = false }
})
