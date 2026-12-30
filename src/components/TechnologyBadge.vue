<script setup>
defineProps({
  label: { type: String, required: true }
})
</script>

<template>
  <span class="inline-flex items-center rounded-md border border-[#191420]/[0.08] bg-[#F5F2F8] px-2 py-0.5 text-[11px] font-medium text-[#3F354C] dark:border-white/[0.08] dark:bg-white/[0.05] dark:text-[#C8BED6]">
    {{ label }}
  </span>
</template>
