import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import SetupNoticeView from './views/SetupNoticeView.vue'
import { isFirebaseConfigured } from './firebase'
import router from './router'
import { useAuthStore } from './stores/auth'
import { useThemeStore } from './stores/theme'

if (!isFirebaseConfigured) {
  createApp(SetupNoticeView).mount('#app')
} else {
  const app = createApp(App)
  const pinia = createPinia()
  app.use(pinia)
  useThemeStore(pinia).init()
  useAuthStore(pinia).init()
  app.use(router)
  app.mount('#app')
}
