<script setup>
defineProps({ loading: Boolean, error: Boolean, empty: Boolean })
defineEmits(['retry'])
</script>
<template>
  <p v-if="loading" role="status" class="card animate-pulse p-10 text-center">Memuat data…</p>
  <div v-else-if="error" role="alert" class="card p-10 text-center">Data gagal dimuat. Pastikan API berjalan.<br><button class="btn-primary mt-3" @click="$emit('retry')">Coba lagi</button></div>
  <p v-else-if="empty" class="card p-10 text-center">Belum ada data yang cocok.</p>
  <slot v-else />
</template>
