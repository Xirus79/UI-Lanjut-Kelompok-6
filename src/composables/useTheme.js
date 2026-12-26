import { ref } from 'vue'
const dark = ref(false)
function apply() {
  document.documentElement.classList.toggle('dark', dark.value)
  localStorage.setItem('theme', dark.value ? 'dark' : 'light')
}
export function useTheme() {
  const init = () => {
    const saved = localStorage.getItem('theme')
    dark.value = saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches
    apply()
  }
  const toggle = () => { dark.value = !dark.value; apply() }
  return { dark, init, toggle }
}
