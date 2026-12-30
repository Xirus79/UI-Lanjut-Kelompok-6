<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth'

const username = ref('')
const password = ref('')
const err = ref(false)
const router = useRouter()
const { login } = useAuth()

const submit = () => {
  err.value = false
  if (login(username.value.trim(), password.value)) {
    router.push('/admin')
  } else {
    err.value = true
  }
}
</script>

<template>
  <div class="mx-auto max-w-md py-8 sm:py-14">
    <div class="card p-7 sm:p-8">
      <span class="chip-gold">Demo Panel Admin</span>
      <h1 class="mt-3 font-display text-2xl font-bold sm:text-3xl">Masuk Admin</h1>
      <p class="mt-1.5 text-sm muted">
        Login lokal untuk mengelola data anggota, proyek, dan relasi kontributor pada JSON Server.
      </p>

      <form class="mt-6 space-y-4" @submit.prevent="submit">
        <label class="block text-xs font-semibold uppercase tracking-wide muted">
          Username
          <input v-model="username" class="input mt-1.5 normal-case tracking-normal" placeholder="admin" required autocomplete="username" />
        </label>

        <label class="block text-xs font-semibold uppercase tracking-wide muted">
          Password
          <input
            v-model="password"
            type="password"
            class="input mt-1.5 normal-case tracking-normal"
            placeholder="••••••••"
            required
            autocomplete="current-password"
          />
        </label>

        <p v-if="err" role="alert" class="rounded-xl border border-red-500/25 bg-red-500/10 px-3.5 py-2 text-xs font-medium text-red-500">
          Username atau password salah. Gunakan kredensial demo yang tertera di bawah.
        </p>

        <button type="submit" class="btn-primary w-full !py-2.5">Masuk ke Panel Admin</button>
      </form>

      <div class="mt-5 rounded-xl border divider bg-black/[0.02] p-3.5 text-xs muted dark:bg-white/[0.03]">
        <p class="font-semibold text-[#191420] dark:text-[#F4F1F8]">Kredensial Demo Tugas:</p>
        <p class="mt-1 font-mono">Username: <b>admin</b> · Password: <b>admin123</b></p>
      </div>
    </div>
  </div>
</template>
