import { ref } from 'vue'

const dark = ref(true)

function apply() {
  document.documentElement.classList.toggle('dark', dark.value)
  localStorage.setItem('theme', dark.value ? 'dark' : 'light')
}

export function useTheme() {
  const init = () => {
    const saved = localStorage.getItem('theme')
    dark.value = saved ? saved === 'dark' : true
    apply()
  }
  const toggle = () => {
    dark.value = !dark.value
    apply()
  }
  return { dark, init, toggle }
}
