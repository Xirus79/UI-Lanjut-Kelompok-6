<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth'
const u = ref(''), p = ref(''), err = ref(false), router = useRouter(), { login } = useAuth()
const submit = () => login(u.value, p.value) ? router.push('/admin') : (err.value = true)
</script>
<template>
  <form class="card mx-auto max-w-sm space-y-3 p-6" @submit.prevent="submit">
    <h1 class="font-display text-2xl font-bold">Login admin</h1>
    <input v-model="u" class="input" placeholder="Username" aria-label="Username" required />
    <input v-model="p" type="password" class="input" placeholder="Password" aria-label="Password" required />
    <p v-if="err" role="alert" class="text-sm text-red-600">Username atau password salah.</p>
    <button class="btn-primary w-full">Masuk</button>
  </form>
</template>
