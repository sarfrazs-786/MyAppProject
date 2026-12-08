<script setup lang="ts">
import BaseButton from '@/components/ui/BaseButton.vue'

defineProps<{ loading?: boolean }>()
defineEmits<{ click: [] }>()
</script>

<template>
  <BaseButton variant="secondary" block :loading="loading" @click="$emit('click')">
    <span aria-hidden="true">G</span> Continue with Google
  </BaseButton>
</template>
