import { reactive } from 'vue'

const toasts = reactive([])
let id = 0

export function useToast() {
  const dismiss = toastId => {
    const i = toasts.findIndex(x => x.id === toastId)
    if (i > -1) toasts.splice(i, 1)
  }
  const push = (message, type = 'success') => {
    const t = { id: ++id, message, type }
    toasts.push(t)
    setTimeout(() => dismiss(t.id), 3200)
  }
  return { toasts, push, dismiss }
}
