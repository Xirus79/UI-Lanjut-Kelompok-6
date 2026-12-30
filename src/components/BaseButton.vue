<script setup>
defineProps({
  variant: {
    type: String,
    default: 'primary' // primary | gold | outline | ghost | danger
  },
  size: {
    type: String,
    default: 'md' // sm | md | lg
  },
  to: {
    type: [String, Object],
    default: null
  },
  href: {
    type: String,
    default: null
  },
  type: {
    type: String,
    default: 'button'
  },
  disabled: Boolean
})

const variantClasses = {
  primary: 'btn-primary',
  gold: 'btn-gold',
  outline: 'btn-outline',
  ghost: 'btn-ghost',
  danger: 'btn-danger'
}

const sizeClasses = {
  sm: '!px-3 !py-1.5 !text-xs !rounded-lg',
  md: '',
  lg: '!px-6 !py-3 !text-sm'
}
</script>

<template>
  <router-link v-if="to" :to="to" :class="[variantClasses[variant] || 'btn-primary', sizeClasses[size]]">
    <slot />
  </router-link>
  <a
    v-else-if="href"
    :href="href"
    target="_blank"
    rel="noopener noreferrer"
    :class="[variantClasses[variant] || 'btn-primary', sizeClasses[size]]"
  >
    <slot />
  </a>
  <button
    v-else
    :type="type"
    :disabled="disabled"
    :class="[variantClasses[variant] || 'btn-primary', sizeClasses[size]]"
  >
    <slot />
  </button>
</template>
