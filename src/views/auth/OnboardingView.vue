<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'

import AuthLayout from '@/components/layout/AuthLayout.vue'
import BodyStatsForm from '@/components/onboarding/BodyStatsForm.vue'
import GoalPlanner from '@/components/onboarding/GoalPlanner.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import { DEFAULT_WEEKLY_CHANGE_LB } from '@/constants/body'
import { MAX_NAME_LENGTH } from '@/constants/limits'
import { ROUTES } from '@/constants/routes'
import { useToast } from '@/composables/useToast'
import { useProfileStore } from '@/stores/profile'
import type { BodyStats } from '@/types'
import { estimateDailyGoal } from '@/utils/calorieGoal'
import { friendlyError } from '@/utils/errors'

const profileStore = useProfileStore()
const router = useRouter()
const toast = useToast()

const name = ref(profileStore.profile?.displayName ?? '')
const stats = ref<BodyStats | null>(profileStore.profile?.body ?? null)
const weeklyChange = ref(profileStore.profile?.weeklyChangeLb ?? DEFAULT_WEEKLY_CHANGE_LB)
const step = ref<'stats' | 'plan'>('stats')
const loading = ref(false)

const title = computed(() => (step.value === 'stats' ? "Let's set you up" : 'Your daily calories'))
const subtitle = computed(() =>
  step.value === 'stats'
    ? 'Tell us about you and we will estimate your daily calories.'
    : 'Slide to choose how fast you want to change your weight.',
)

function onStats(value: BodyStats): void {
  stats.value = value
  step.value = 'plan'
}

async function finish(save: boolean): Promise<void> {
  loading.value = true
  try {
    const body = stats.value
    await profileStore.update({
      onboarded: true,
      ...(save && body
        ? {
            displayName: name.value.trim().slice(0, MAX_NAME_LENGTH),
            body,
            weeklyChangeLb: weeklyChange.value,
            calorieGoal: estimateDailyGoal(body, weeklyChange.value).calories,
          }
        : {}),
    })
    await router.replace({ name: ROUTES.DIARY })
  } catch (e) {
    toast.error(friendlyError(e))
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <AuthLayout :title="title" :subtitle="subtitle">
    <BodyStatsForm v-if="step === 'stats' || !stats" :initial="stats ?? undefined" @submit="onStats">
      <template #before>
        <BaseInput v-model="name" label="Your name (optional)" autocomplete="name" :maxlength="MAX_NAME_LENGTH" />
      </template>
      <template #after>
        <BaseButton variant="ghost" block :disabled="loading" @click="finish(false)">Skip for now</BaseButton>
      </template>
    </BodyStatsForm>
    <template v-else>
      <GoalPlanner v-model="weeklyChange" :stats="stats" />
      <BaseButton block :loading="loading" @click="finish(true)">Start tracking</BaseButton>
      <BaseButton variant="ghost" block :disabled="loading" @click="step = 'stats'">Back</BaseButton>
    </template>
  </AuthLayout>
</template>
