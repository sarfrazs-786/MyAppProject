<script setup lang="ts">
import TheDeveloperBanner from '@/components/layout/TheDeveloperBanner.vue'
import TheToastHost from '@/components/layout/TheToastHost.vue'
</script>

<template>
  <TheDeveloperBanner />
  <RouterView />
  <TheToastHost />
</template>
