<script setup lang="ts">
import { ROUTES } from '@/constants/routes'
import { useDiaryStore } from '@/stores/diary'
import { todayKey } from '@/utils/date'

const diary = useDiaryStore()

// Icon paths are 24x24 stroke glyphs, drawn inline so they follow currentColor in both themes.
const tabs = [
  { name: ROUTES.DIARY, label: 'Today', icon: 'M3 11.5 12 4l9 7.5M5.5 10v9.5h13V10' },
  { name: ROUTES.HISTORY, label: 'History', icon: 'M4 6.5h16v13H4zM4 10.5h16M8 3.5v4M16 3.5v4' },
  { name: ROUTES.FOODS, label: 'Foods', icon: 'M7 3v8M4.5 3v5a2.5 2.5 0 0 0 5 0V3M7 11v10M17 21V3c-2.2 1.2-3.5 4-3.5 7.5V14H17' },
  { name: ROUTES.PROFILE, label: 'Settings', icon: 'M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM19 12l2-1.2-2-3.5-2.2.8a7 7 0 0 0-1.6-.9L14.8 5h-4l-.4 2.2a7 7 0 0 0-1.6.9L6.6 7.3l-2 3.5L6.5 12l-.1 1 .1 1-1.9 1.2 2 3.5 2.2-.8c.5.4 1 .7 1.6.9l.4 2.2h4l.4-2.2c.6-.2 1.1-.5 1.6-.9l2.2.8 2-3.5-2-1.2z' },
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
          <span class="tab__pill">
            <svg class="tab__icon" viewBox="0 0 24 24" aria-hidden="true">
              <path :d="tab.icon" />
            </svg>
          </span>
          <span class="tab__label">{{ tab.label }}</span>
        </RouterLink>
      </nav>
      <RouterLink :to="{ name: ROUTES.ADD_FOOD }" class="log" aria-label="Log food">
        <svg class="log__icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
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
  padding: 0 var(--space-3) calc(var(--space-2) + env(safe-area-inset-bottom));
  pointer-events: none;
}
.bar__inner {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  height: var(--tab-bar-height);
  max-width: var(--content-max-width);
  margin: 0 auto;
  padding: 0 var(--space-2);
  background: var(--color-glass);
  backdrop-filter: blur(16px);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
  box-shadow: var(--shadow-raised);
  pointer-events: auto;
}
.tabs {
  display: flex;
  flex: 1;
  height: 100%;
}
.tab {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  color: var(--color-text-muted);
  font-size: 0.6875rem;
  font-weight: 600;
  text-decoration: none;
}
.tab__pill {
  display: grid;
  place-items: center;
  width: 3.25rem;
  height: 2rem;
  border-radius: var(--radius-full);
  transition: background-color 0.2s, color 0.2s;
}
.tab__icon,
.log__icon {
  width: 1.375rem;
  height: 1.375rem;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.tab.router-link-exact-active {
  color: var(--color-primary);
  font-weight: 800;
}
.tab.router-link-exact-active .tab__pill {
  background: var(--color-primary-soft);
}
.log {
  display: grid;
  flex: none;
  place-items: center;
  width: 3.25rem;
  height: 3.25rem;
  background: var(--gradient-primary);
  border-radius: var(--radius-full);
  box-shadow: var(--shadow-fab);
  color: var(--color-on-primary);
  text-decoration: none;
  transition: transform 0.12s;
}
.log:active {
  transform: scale(0.92);
}
.log__icon {
  width: 1.625rem;
  height: 1.625rem;
  stroke-width: 2.4;
}
</style>
