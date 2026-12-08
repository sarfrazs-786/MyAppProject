<script setup lang="ts">
import { ROUTES } from '@/constants/routes'
import { useDiaryStore } from '@/stores/diary'
import { todayKey } from '@/utils/date'

const diary = useDiaryStore()

const tabs = [
  { name: ROUTES.DIARY, label: 'Today', icon: '🏠' },
  { name: ROUTES.HISTORY, label: 'History', icon: '📅' },
  { name: ROUTES.FOODS, label: 'Foods', icon: '🍽️' },
  { name: ROUTES.PROFILE, label: 'Settings', icon: '⚙️' },
]

// "Today" always returns to the current day, even if another date was being viewed.
function onTabClick(name: string): void {
  if (name === ROUTES.DIARY) diary.setDate(todayKey())
}
</script>

<template>
  <div class="bar">
    <div class="bar__inner">
      <nav class="tabs" aria-label="Main">
        <RouterLink v-for="tab in tabs" :key="tab.name" :to="{ name: tab.name }" class="tab" @click="onTabClick(tab.name)">
          <span class="tab__icon" aria-hidden="true">{{ tab.icon }}</span>
          <span class="tab__label">{{ tab.label }}</span>
        </RouterLink>
      </nav>
      <RouterLink :to="{ name: ROUTES.ADD_FOOD }" class="log" aria-label="Log food">
        <span class="log__icon" aria-hidden="true">+</span>
      </RouterLink>
    </div>
  </div>
</template>

<style scoped>
.bar {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: var(--z-tab-bar);
  padding-bottom: env(safe-area-inset-bottom);
  background: var(--color-surface);
  border-top: 1px solid var(--color-border);
}
.bar__inner {
  display: grid;
  grid-template-columns: 4fr 1fr; /* tabs take 80%, Log Food the remaining 20% */
  align-items: center;
  height: var(--tab-bar-height);
  max-width: var(--content-max-width);
  margin: 0 auto;
}
.tabs {
  display: flex;
  height: 100%;
}
.tab {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
  text-decoration: none;
}
.tab.router-link-exact-active {
  color: var(--color-primary);
  font-weight: 700;
}
.tab__icon {
  font-size: var(--font-size-lg);
  line-height: 1;
}
.log {
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--touch-target);
  height: var(--touch-target);
  margin: 0 auto;
  background: var(--color-primary);
  border-radius: var(--radius-full);
  box-shadow: var(--shadow-card);
  color: var(--color-on-primary);
  text-decoration: none;
}
.log:hover {
  background: var(--color-primary-hover);
}
.log__icon {
  font-size: var(--font-size-xl);
  line-height: 1;
}
</style>
