import { createRouter, createWebHistory } from 'vue-router'

import { ROUTES } from '@/constants/routes'

import { authGuard } from './guards'

declare module 'vue-router' {
  interface RouteMeta {
    requiresAuth?: boolean
    guestOnly?: boolean
  }
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: ROUTES.LOGIN,
      component: () => import('@/views/auth/LoginView.vue'),
      meta: { guestOnly: true },
    },
    {
      path: '/signup',
      name: ROUTES.SIGNUP,
      component: () => import('@/views/auth/SignupView.vue'),
      meta: { guestOnly: true },
    },
    {
      path: '/forgot-password',
      name: ROUTES.FORGOT_PASSWORD,
      component: () => import('@/views/auth/ForgotPasswordView.vue'),
      meta: { guestOnly: true },
    },
    {
      path: '/onboarding',
      name: ROUTES.ONBOARDING,
      component: () => import('@/views/auth/OnboardingView.vue'),
      meta: { requiresAuth: true },
    },
    {
      // Tabbed area with the bottom tab bar.
      path: '/',
      component: () => import('@/components/layout/AppShell.vue'),
      meta: { requiresAuth: true },
      children: [
        { path: '', name: ROUTES.DIARY, component: () => import('@/views/DiaryView.vue') },
        { path: 'history', name: ROUTES.HISTORY, component: () => import('@/views/HistoryView.vue') },
        { path: 'foods', name: ROUTES.FOODS, component: () => import('@/views/FoodsView.vue') },
        { path: 'profile', name: ROUTES.PROFILE, component: () => import('@/views/ProfileView.vue') },
      ],
    },
    {
      path: '/add',
      name: ROUTES.ADD_FOOD,
      component: () => import('@/views/AddFoodView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/foods/new',
      name: ROUTES.FOOD_NEW,
      component: () => import('@/views/FoodEditView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/foods/:id',
      name: ROUTES.FOOD_EDIT,
      component: () => import('@/views/FoodEditView.vue'),
      meta: { requiresAuth: true },
      props: true,
    },
    { path: '/:pathMatch(.*)*', redirect: { name: ROUTES.DIARY } },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach(authGuard)

export default router
