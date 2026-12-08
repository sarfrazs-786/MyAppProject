<script setup lang="ts">
import { computed } from 'vue'

import BaseSelect from '@/components/ui/BaseSelect.vue'
import { THEME_OPTIONS } from '@/constants/theme'
import { useThemeStore } from '@/stores/theme'

const theme = useThemeStore()
const mode = computed({
  get: () => theme.mode,
  set: (value) => theme.setMode(value),
})
</script>

<template>
  <section class="appearance">
    <h2>Appearance</h2>
    <BaseSelect v-model="mode" label="Theme" :options="THEME_OPTIONS" />
  </section>
</template>

<style scoped>
.appearance {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-4);
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
}
</style>
