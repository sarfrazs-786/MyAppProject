<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

import HistoryDayRow from '@/components/diary/HistoryDayRow.vue'
import PageHeader from '@/components/layout/PageHeader.vue'
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'
import { DEFAULT_CALORIE_GOAL } from '@/constants/limits'
import { ROUTES } from '@/constants/routes'
import { useDiaryStore } from '@/stores/diary'
import { useProfileStore } from '@/stores/profile'
import { friendlyError } from '@/utils/errors'

const HISTORY_DAYS = 14

const diary = useDiaryStore()
const profileStore = useProfileStore()
const router = useRouter()

const days = ref<{ date: string; calories: number }[]>([])
const loading = ref(true)
const error = ref<string | null>(null)

const goal = computed(() => profileStore.profile?.calorieGoal ?? DEFAULT_CALORIE_GOAL)

onMounted(async () => {
  try {
    days.value = await diary.loadHistory(HISTORY_DAYS)
  } catch (e) {
    error.value = friendlyError(e)
  } finally {
    loading.value = false
  }
})

function openDay(date: string): void {
  diary.setDate(date)
  void router.push({ name: ROUTES.DIARY })
}
</script>

<template>
  <div class="page">
    <PageHeader title="History" />
    <p v-if="error" class="page__error" role="alert">{{ error }}</p>
    <BaseSkeleton v-else-if="loading" height="3.5rem" :count="7" />
    <ul v-else class="list">
      <HistoryDayRow
        v-for="day in days"
        :key="day.date"
        :date="day.date"
        :calories="day.calories"
        :goal="goal"
        @select="openDay(day.date)"
      />
    </ul>
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding-top: var(--space-2);
}
.page__error {
  padding: var(--space-3);
  background: var(--color-danger-soft);
  border-radius: var(--radius-md);
  color: var(--color-danger);
}
.list {
  background: var(--color-surface);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-card);
  overflow: hidden;
}
.list :deep(li:last-child) {
  border-bottom: 0;
}
</style>
