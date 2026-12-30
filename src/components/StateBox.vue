<script setup>
import LoadingState from './LoadingState.vue'
import ErrorState from './ErrorState.vue'
import EmptyState from './EmptyState.vue'

defineProps({
  loading: Boolean,
  error: Boolean,
  empty: Boolean,
  loadingVariant: { type: String, default: 'project' },
  loadingCount: { type: Number, default: 3 },
  errorMessage: { type: String, default: '' },
  emptyTitle: { type: String, default: 'Tidak ada data ditemukan' },
  emptyMessage: { type: String, default: 'Coba ubah kata kunci pencarian atau bersihkan filter yang aktif.' },
  emptyActionLabel: { type: String, default: '' }
})
const emit = defineEmits(['retry', 'emptyAction'])
</script>

<template>
  <LoadingState v-if="loading" :variant="loadingVariant" :count="loadingCount" />
  <ErrorState v-else-if="error" :message="errorMessage || undefined" @retry="emit('retry')" />
  <EmptyState
    v-else-if="empty"
    :title="emptyTitle"
    :message="emptyMessage"
    :action-label="emptyActionLabel"
    @action="emit('emptyAction')"
  />
  <slot v-else />
</template>
