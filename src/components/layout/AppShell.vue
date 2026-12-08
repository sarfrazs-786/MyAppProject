<script setup lang="ts">
import TheBottomTabBar from './TheBottomTabBar.vue'
</script>

<template>
  <div class="shell">
    <main class="shell__content">
      <RouterView />
    </main>
    <TheBottomTabBar />
  </div>
</template>

<style scoped>
.shell__content {
  max-width: var(--content-max-width);
  margin: 0 auto;
  padding: 0 var(--space-4) calc(var(--tab-bar-height) + var(--space-6) + env(safe-area-inset-bottom));
}
</style>
