<script setup lang="ts">
import AuthLayout from '@/components/layout/AuthLayout.vue'
</script>

<template>
  <AuthLayout title="Firebase isn't configured yet" subtitle="One quick step before the app can run.">
    <ol class="steps">
      <li>Create a Firebase project with Authentication (Email/Password and Google) and Firestore enabled.</li>
      <li>Copy <strong>.env.example</strong> to <strong>.env.local</strong> and fill in your web app's config values.</li>
      <li>Restart the dev server.</li>
    </ol>
  </AuthLayout>
</template>

<style scoped>
.steps {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding-left: var(--space-5);
}
</style>
