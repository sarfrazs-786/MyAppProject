<script setup lang="ts">
import { addDays, formatDateLabel, isValidDateKey } from '@/utils/date'

const date = defineModel<string>({ required: true })

function onPick(event: Event): void {
  const value = (event.target as HTMLInputElement).value
  if (isValidDateKey(value)) date.value = value
}
</script>

<template>
  <div class="nav">
    <button class="nav__btn" type="button" aria-label="Previous day" @click="date = addDays(date, -1)">‹</button>
    <div class="nav__label">
      <span>{{ formatDateLabel(date) }}</span>
      <!-- Transparent native date input on top: tapping the label opens the OS picker everywhere. -->
      <input class="nav__picker" type="date" aria-label="Choose date" :value="date" @change="onPick" />
    </div>
    <button class="nav__btn" type="button" aria-label="Next day" @click="date = addDays(date, 1)">›</button>
  </div>
</template>

<style scoped>
.nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.nav__btn {
  width: var(--touch-target);
  height: var(--touch-target);
  background: transparent;
  border: 0;
  font-size: var(--font-size-xl);
  color: var(--color-primary);
}
.nav__label {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 9rem;
  min-height: var(--touch-target);
  font-size: var(--font-size-lg);
  font-weight: 700;
}
.nav__picker {
  position: absolute;
  inset: 0;
  width: 100%;
  opacity: 0;
  cursor: pointer;
}
</style>
