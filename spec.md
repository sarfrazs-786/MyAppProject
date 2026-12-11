# Calorie Tracker – Product Specification (Draft v0.1)

A mobile-first web app for logging daily food intake by meal (Breakfast, Lunch, Dinner, Snacks) and tracking calories against a daily goal. Each user keeps a personal food library that they can reuse day after day.

**Status:** v1 implemented in `my-app/` (type-check and production build pass; not yet exercised against a live Firebase project). Items marked **[Q#]** are open questions listed in section 13. Items marked *(Assumption)* are my defaults; please correct any that are wrong.

---

## 1. Goals and Non-Goals

### Goals (v1)
- Secure sign-up / login with Firebase Authentication.
- Log food for any date under Breakfast, Lunch, Dinner, or Snacks.
- Create custom food items and search/reuse them later (stored per user).
- Show daily totals: calories (primary), plus protein / carbs / fat.
- Set a daily calorie goal and see progress against it.
- Work well on a phone screen first; usable on tablet/desktop.

### Non-Goals (v1)
- Barcode scanning, photo recognition, wearable/step integrations.
- Social features, sharing, coaching, or subscriptions.
- Native iOS/Android apps (PWA install support is optional, see 11).
- Micronutrients (fibre, sodium, sugar, etc.) *(Assumption: can be added later; see Q4)*.

---

## 2. Tech Stack

| Layer | Choice |
|---|---|
| Frontend | Vue 3 + TypeScript + Vite (existing `my-app` scaffold) |
| Routing | Vue Router |
| State | Pinia |
| Auth | Firebase Authentication |
| Database | Cloud Firestore (user-scoped data) |
| Hosting | Firebase Hosting *(Assumption)* |
| Styling | Plain CSS with design tokens / mobile-first media queries *(see Q9 for UI library)* |

---

## 3. Users and Authentication

### 3.1 Sign-in methods *(Assumption; see Q1)*
- Email + password
- Google sign-in

### 3.2 Flows
1. **Sign up:** email, password (min 8 chars), confirm password → account created → verification email sent → user lands on onboarding (3.3).
2. **Login:** email + password, or "Continue with Google" → Diary (home).
3. **Forgot password:** enter email → Firebase sends reset link → confirmation message (always shown, regardless of whether the account exists).
4. **Logout:** from Profile → returns to Login; local cached data cleared.
5. **Session persistence:** user stays logged in across browser restarts until they log out.
6. **Route guard:** every screen except Login / Sign up / Forgot password requires auth; unauthenticated users are redirected to Login and returned to their original destination after login.

### 3.3 First-time onboarding
Shown once, until `onboarded` is true (mandatory, not skippable). Two steps:
1. **About you:** display name (optional), gender (female/male), age, height (cm), current weight (lb), activity level.
2. **Daily calories:** a slider from lose 2 lb/week to gain 2 lb/week in 0.5 lb steps (default lose 1 lb/week). The daily calorie number updates live as the slider moves.

Calculation: maintenance = Mifflin-St Jeor BMR × activity factor; daily goal = maintenance + weeklyChange × 3500 / 7, rounded. The goal never drops below 1200 kcal (female) / 1500 kcal (male); when it is raised to that floor the user sees a notice. The result is saved as `calorieGoal` and can be edited later in Profile. *(Assumption: height in cm and weight in lb; activity level was added because the estimate needs it.)*

### 3.4 Error states
Invalid credentials, email already in use, weak password, network failure, too many attempts, Google popup closed. Each shows a plain-language inline message, never a raw Firebase error code.

---

## 4. Core Concepts

- **Food item:** a reusable definition with a name, serving description, and nutrition per serving. Belongs to one user.
- **Entry (log item):** a record that user ate X servings of a food item, on a date, in a meal.
- **Meal:** one of `breakfast | lunch | dinner | snack`.
- **Diary:** the set of entries for a single date.

**Key rule:** an entry stores a *snapshot* of the food's name and nutrition at the time of logging. Editing or deleting a food item later does **not** change past diary history.

---

## 5. Screens and Flows

### 5.1 Navigation
Bottom bar (mobile): the left 80% holds the tabs **Diary · Foods · Settings**; the right 20% is a round **+ (Log Food)** button that opens Add Food from any screen. Meal sections on the Diary have no per-meal add button; the meal is chosen on the Log Food screen (defaults by time of day). Settings also holds the weight and calorie plan (current weight, height, weekly goal, daily calories).

### 5.2 Diary (home screen)
- **Date header:** current date with previous/next arrows; tap to open a date picker. Defaults to today (device local time).
- **Summary card:** calories consumed / goal / remaining, progress bar (turns amber near goal, red when over), and protein / carbs / fat totals.
- **Four meal sections** (Breakfast, Lunch, Dinner, Snacks), each showing:
  - Meal calorie subtotal
  - List of entries (food name, servings × serving size, calories)
  - "+ Add food" button that opens Add Food with that meal preselected
- **Entry actions:** tap to edit servings / meal / date; a ✕ button removes the entry (with undo toast). Swipe gestures are not in v1.
- **Empty state:** "Nothing logged yet" with a prompt to add the first item.
- **Copy from previous day:** per-meal action "Copy from yesterday" (or pick date) *(Assumption; see Q6)*.

### 5.3 Add Food
Opened from a meal's "+ Add food" button. Header shows target meal and date (changeable).

- **Search bar** (auto-focused) that filters the user's food library as they type (case-insensitive, matches anywhere in the name, debounced).
- **Tabs / sections below search:**
  - **Recent:** last ~20 distinct foods logged (default tab).
  - **Frequent:** most logged foods *(optional for v1)*.
  - **My Log Foods:** full library, alphabetical.
- **Each result row:** name, serving size, calories per serving, and a quick "+" button.
  - Quick "+" adds 1 serving immediately and shows a confirmation toast with Undo.
  - Tapping the row opens the **Food Detail / Log** sheet (5.4).
- **No results state:** "No match for 'xyz'" with a button **Create "xyz"** that opens Create Food prefilled with the typed name.
- **Create new food** button always visible.

### 5.4 Food Detail / Log sheet
- Food name, serving description (e.g., "1 cup (240 g)").
- **Servings** numeric input (default 1; supports decimals such as 0.5) with +/- steppers.
- **Meal** selector and **Date** selector.
- Live-updating nutrition preview for the chosen servings.
- Primary button: **Add to Diary** (or **Save changes** when editing an existing entry).
- Secondary: **Edit food** (library item) when opened from Add Food.

### 5.5 Create / Edit Food
Fields:

| Field | Required | Notes |
|---|---|---|
| Name | Yes | 1–100 chars |
| Brand | No | |
| Serving size | Yes | number + unit (g, ml, cup, piece, tbsp, etc.) |
| Calories (kcal) per serving | Yes | ≥ 0 |
| Protein (g) | No | ≥ 0 |
| Carbs (g) | No | ≥ 0 |
| Fat (g) | No | ≥ 0 |
| Notes | No | |

Behaviour:
- Validation inline; Save disabled until valid.
- Duplicate-name warning (non-blocking): "You already have 'Banana'. Save anyway?"
- After saving from the Add Food flow, user is returned to the Log sheet for that food.
- **Editing** a food updates only the library item (not past entries, see section 4).
- **Deleting** a food removes it from the library with confirmation; past diary entries remain intact.

### 5.6 Foods (library) tab
- Search + alphabetical list of all the user's foods.
- Tap to edit; swipe/menu to delete.
- "+ New food" button.
- Optional sort: A–Z, recently used, most used.

### 5.7 Profile / Settings
- Display name, email (read-only).
- Daily calorie goal (editable; applies from today forward, see Q7).
- Email verification status with a "Resend email" link (email/password accounts).
- Change password (email accounts).
- Log out.
- Delete account and all data (confirmation + re-authentication required).

### 5.8 Optional: History / Trends *(v1.1)*
Weekly / monthly calorie chart versus goal, average daily intake.

---

## 6. Data Model (Cloud Firestore)

All user data lives under the user's own document, so security rules are simple and data is naturally isolated per user.

```
users/{uid}
  displayName: string
  email: string
  calorieGoal: number            // kcal/day
  onboarded: boolean             // false until onboarding is finished
  body?: { sex, age, heightCm, weightLb, activityLevel }   // from onboarding
  weeklyChangeLb?: number        // -2..2, negative = lose
  createdAt: timestamp
  updatedAt: timestamp

users/{uid}/foods/{foodId}
  name: string
  nameLower: string              // for case-insensitive search/prefix queries
  brand?: string
  servingSize: number
  servingUnit: string
  calories: number               // per serving
  protein?: number
  carbs?: number
  fat?: number
  notes?: string
  useCount: number               // for "Frequent"
  lastUsedAt?: timestamp         // for "Recent"
  createdAt: timestamp
  updatedAt: timestamp

users/{uid}/entries/{entryId}
  date: string                   // "YYYY-MM-DD" in user's local day
  meal: "breakfast" | "lunch" | "dinner" | "snack"
  foodId?: string                // reference (may no longer exist)
  // --- snapshot at time of logging ---
  foodName: string
  servingSize: number
  servingUnit: string
  caloriesPerServing: number
  proteinPerServing?: number
  carbsPerServing?: number
  fatPerServing?: number
  // -----------------------------------
  servings: number
  totalCalories: number          // servings * caloriesPerServing (denormalised for fast sums)
  totalProtein?: number
  totalCarbs?: number
  totalFat?: number
  createdAt: timestamp
  updatedAt: timestamp
```

### Notes
- **Querying a day:** `entries where date == "2026-12-03"` with a single equality filter (served by Firestore's automatic index, so no composite index is needed); entries are sorted by `createdAt` and totals computed client-side (a day has few entries).
- **Offline writes:** with persistence on, Firestore write promises only settle after server acknowledgement, so the app treats a write as done once it is accepted locally (or fails fast, e.g. permission denied) and lets the SDK sync in the background.
- **Search:** Firestore has no full-text search. For a personal library (hundreds of items) the app loads the user's foods once, caches them, and filters in memory. Fast, free, and supports "contains" matching. Revisit only if libraries reach thousands (see Q2).
- **Date as string:** avoids timezone bugs; "today" is determined on the device.
- **Offline:** Firestore offline persistence enabled so logging works with a poor connection and syncs later *(Assumption)*.

### Security rules (summary)
- A user can read/write only documents under `users/{their uid}/**`.
- Server-side validation: required fields present, numbers within sane ranges (e.g., calories 0–10000), `meal` in allowed set, string lengths capped.
- No public access to any collection.

---

## 7. Key Business Rules

1. Calories for an entry = `servings × caloriesPerServing` (same for macros); rounded to whole kcal for display, stored unrounded.
2. Daily total = sum of `totalCalories` across entries for that date.
3. Remaining = goal − consumed (may be negative; displayed as "X over").
4. Logging a food updates that food's `lastUsedAt` and increments `useCount`.
5. Servings must be > 0 and ≤ 100 (decimals allowed, up to 2 places).
6. Future-dated logging is allowed (meal planning) *(Assumption; see Q8)*.
7. Goal changes are not retroactive: past days compare against the goal that applied then *(see Q7 for whether v1 stores goal history)*.

---

## 8. Non-Functional Requirements

- **Mobile first:** designed at 360–430 px width; touch targets ≥ 44 px; thumb-reachable primary actions; no hover-only interactions. Scales up to a centered max-width (~600 px) layout on larger screens.
- **Performance:** Diary loads in < 2 s on a typical 4G connection; initial JS bundle kept small via route-level code splitting.
- **Accessibility:** WCAG 2.1 AA colour contrast, labelled form fields, keyboard navigable, screen-reader friendly progress indicators.
- **Security & privacy:** all data isolated per user by security rules; HTTPS only; no health data shared with third parties; account deletion removes all user data.
- **Browser support:** latest two versions of Chrome, Safari (iOS 16+), Firefox, Edge.
- **Reliability:** optimistic UI with undo for add/delete; clear error toasts with retry on failure.

---

## 9. UX Details

- **Theme:** light and dark mode. Defaults to the system setting; Settings > Appearance lets the user choose System default, Light or Dark. The choice is stored on the device (localStorage) and applied via a `data-theme` attribute on `<html>` that switches the colour tokens.
- **Feedback:** toasts for add/delete/save with Undo where destructive.
- **Loading:** skeleton placeholders on Diary and lists, not spinners over blank screens.
- **Forms:** numeric keyboards for number fields (`inputmode="decimal"`), correct `autocomplete` on login fields.
- **Empty states** on Diary, Recent, and My Log Foods with a clear next action.

---

## 10. Project Structure and Coding Standards

### 10.1 Folder hierarchy

Layered, with one-way dependencies: `views → components → composables → stores → services → firebase`. A lower layer never imports from a higher one.

```
src/
  assets/                  // global CSS (tokens.css, base.css), images
  components/
    ui/                    // generic, app-agnostic building blocks (no Firebase, no stores)
      BaseButton.vue, BaseInput.vue, BaseSelect.vue, BaseModal.vue (dialog or bottom sheet),
      BaseConfirmDialog.vue, BaseToast.vue, BaseSkeleton.vue,
      BaseEmptyState.vue, BaseProgressBar.vue, BaseStepper.vue
    layout/                // AppShell.vue, TheBottomTabBar.vue, PageHeader.vue, AuthLayout.vue,
                           //   TheToastHost.vue
    food/                  // food-domain components: FoodRow.vue, FoodForm.vue, FoodSearchList.vue
    diary/                 // diary-domain components: DateNavigator.vue, SummaryCard.vue,
                           //   MealSection.vue, EntryRow.vue, LogFoodSheet.vue
    auth/                  // LoginForm.vue, SignupForm.vue, GoogleSignInButton.vue
    profile/               // ProfileForm.vue, ChangePasswordForm.vue, DeleteAccountDialog.vue
  composables/             // reusable stateful logic: useAuth.ts, useDiary.ts, useFoodSearch.ts,
                           //   useToast.ts, useDebouncedRef.ts
  views/                   // route-level pages only; thin, compose components
    auth/                  // LoginView, SignupView, ForgotPasswordView, OnboardingView
    DiaryView.vue, AddFoodView.vue, FoodsView.vue, ProfileView.vue
  stores/                  // Pinia: auth.ts, foods.ts, diary.ts, profile.ts
  services/                // all Firebase access: authService.ts, foodService.ts,
                           //   entryService.ts, profileService.ts
  router/                  // index.ts, guards.ts
  types/                   // Food, Entry, UserProfile, MealType (shared TS types)
  utils/                   // pure functions: date.ts, nutrition.ts, format.ts, validators.ts
  constants/               // meals.ts, limits.ts, routes.ts
  firebase.ts              // Firebase init only (app, auth, db)
  App.vue, main.ts
firestore.rules
```

### 10.2 Layer responsibilities

| Layer | Does | Must not |
|---|---|---|
| **views/** | Map a route to a page; fetch/prepare data via stores/composables; compose components | Contain large markup blocks or business logic |
| **components/ui/** | Generic presentation, driven only by props/slots/events | Import stores, services, Firebase, or domain types |
| **components/{domain}/** | Domain-specific presentation; may read from stores/composables | Call Firebase directly |
| **composables/** | Reusable reactive logic (`useX`) | Render UI |
| **stores/** | App state and actions; orchestrate services | Touch the DOM or import components |
| **services/** | The only place that imports `firebase/*` SDK functions; maps Firestore docs ↔ typed objects | Hold UI state |
| **utils/** | Pure, side-effect-free functions (easy to unit test) | Import Vue, stores, or Firebase |

### 10.3 Component rules

1. **Reuse first.** If markup or behaviour appears (or is likely to appear) in a second place, extract it into a component. Check `components/ui/` before writing new markup.
2. **Rule of three for domain code, rule of two for UI.** Generic UI primitives (buttons, inputs, sheets) are extracted immediately; domain components are extracted when reused or when a file exceeds the size limits below.
3. **Single responsibility.** A component does one thing. Aim for **< 150 lines** total per `.vue` file and **< 80 lines** of `<script>`; split when exceeded.
4. **Props down, events up.** Never mutate a prop. Use `v-model` (`defineModel`) for two-way bindings on form-like components.
5. **Presentational vs container.** `ui/` components are presentational only. Data access happens in views or domain-level container components, then flows down as props.
6. **Slots over flags.** Prefer slots for flexible content instead of many boolean props.
7. **No Firebase in components.** Components call store actions or composables; stores call services.
8. **Every list item is its own component** (e.g., `EntryRow`, `FoodRow`) with a stable `:key` (id, never the index).
9. **Forms** are components that emit `submit` with a typed payload; the parent decides what to do with it (create vs edit reuse the same `FoodForm`).

### 10.4 Vue coding standards

- **Always** `<script setup lang="ts">` (Composition API). No Options API and no mixins.
- **SFC block order:** `<script setup>`, `<template>`, `<style scoped>`.
- **Naming:**
  - Components and files: `PascalCase.vue`, multi-word only (`FoodRow`, not `Food`). Base UI components prefixed `Base`; singleton components prefixed `The` (e.g., `TheBottomTabBar`).
  - Views end in `View`. Composables are `useXxx.ts`. Stores are `useXxxStore`. Services end in `Service`.
  - Props/emits in `camelCase` in script, `kebab-case` in templates. Events named as verbs/past tense (`update:modelValue`, `save`, `delete`).
  - Constants `UPPER_SNAKE_CASE`; types/interfaces `PascalCase`; booleans prefixed `is/has/can/should`.
- **Typing:**
  - TypeScript `strict` stays on. **No `any`**; use `unknown` and narrow.
  - Type props and emits with generics: `defineProps<{...}>()`, `defineEmits<{...}>()`; use `withDefaults` for defaults.
  - Shared domain types live in `src/types/`; Firestore documents are converted to these types in `services/` (including `Timestamp` → `Date`).
- **Reactivity:**
  - Use `ref` for primitives and `reactive` sparingly; prefer `computed` for derived values (never store derived data separately).
  - Use `watch` for side effects only. Avoid `watch` when a `computed` suffices.
  - Don't destructure reactive objects or store state directly; use `storeToRefs`.
  - Clean up listeners/subscriptions (e.g., Firestore `onSnapshot`) in `onUnmounted` or inside composables with `onScopeDispose`.
- **Templates:**
  - Keep logic out of templates; move non-trivial expressions to `computed` or functions.
  - `v-for` always has a `:key`; never combine `v-if` and `v-for` on the same element.
  - Use semantic HTML (`button`, `label`, `nav`, `main`, `ul/li`) and associate every input with a `<label>`.
- **Styling:**
  - `<style scoped>` by default; shared look-and-feel comes from CSS custom properties (design tokens) in `assets/tokens.css` (colours, spacing, radius, font sizes, z-index). No hard-coded colours or magic numbers in components.
  - **Mobile first:** base styles target phones; enhance with `min-width` media queries only. Touch targets ≥ 44 px.
  - Support dark mode via tokens, not per-component overrides.
- **Imports:** use the `@/` alias, never long relative paths like `../../../`. Import order: Vue/3rd-party, `@/` modules, relative modules, types last.
- **Router:** lazy-load views (`() => import(...)`); route names defined as constants; auth handled in a single global guard.
- **State:** Pinia setup-style stores. Server-derived data is loaded and mutated through store actions; components never write to store state directly.
- **Errors:** services throw; stores catch, set an `error` state, and surface a friendly message via the toast composable. Never show raw Firebase error codes.
- **Comments:** explain *why*, not *what*. No commented-out code. No `console.log` in committed code.
- **Config/secrets:** Firebase config via `VITE_*` env vars in `.env.local` (git-ignored). Provide `.env.example`. Never commit real keys.

### 10.5 Quality tooling (to be added in Foundation milestone)

- **ESLint** (`eslint-plugin-vue` essential/recommended + `@vue/eslint-config-typescript`) and **Prettier** (no semicolons, single quotes, 100-char lines).
- **Vitest** + **@vue/test-utils** for utils, stores, and key components; **Firebase emulator** for security-rule tests.
- `npm run type-check` (vue-tsc), lint, and tests must pass before a feature is considered done.

### 10.6 Definition of done for any change

- Reuses existing `ui/` components where applicable; new reusable pieces are extracted.
- No file breaks the size limits in 10.3 without a stated reason.
- Types are complete (no `any`), lint and type-check pass.
- Works at 360 px width, in light and dark mode, with loading / empty / error states handled.

---

## 11. Delivery Plan (proposed milestones)

1. **Foundation:** Firebase project, env config, router, auth store, layout shell with bottom tabs.
2. **Auth:** sign-up, login, Google sign-in, forgot password, route guard, onboarding.
3. **Food library:** create / edit / delete / list / search.
4. **Diary:** date navigation, four meals, add entry from library, edit/delete entry, daily totals + goal progress.
5. **Polish:** Recent / Frequent, copy previous day, empty/loading/error states, dark mode, offline.
6. **Hardening:** Firestore security rules + tests, accessibility pass, deploy to Firebase Hosting. Optional PWA install support.

---

## 12. Out of Scope but Likely Next (v2 ideas)
- Public food database search (e.g., Open Food Facts / USDA) to import items (not planned; v1 search is the user's own foods only).
- Barcode scanning via camera.
- Weight tracking and trends; water intake.
- Recipes / meals (group of foods saved as one item).
- Weekly reports, CSV export.
- Calorie goal calculator (age, height, weight, activity, target).

---

## 13. Open Questions (please answer or edit inline)

| # | Question | My default if you don't answer |
|---|---|---|
| **Q1** | Sign-in methods: email/password only, or also Google (and others, e.g., Apple)? | Email/password + Google |
| **Q2** | ✅ **Decided:** search covers only the user's own saved foods. No shared/public food database. | Personal library only |
| **Q3** | Track only calories, or also protein/carbs/fat? Should users be able to set macro goals? | Calories primary; macros optional on foods, shown as totals; no macro goals |
| **Q4** | Any other nutrients needed (fibre, sugar, sodium)? | No |
| **Q5** | Units: metric only, or allow imperial (oz, lb)? | Free-text serving unit per food; no conversions |
| **Q6** | Include "copy meal from previous day" in v1? | Yes |
| **Q7** | Should the calorie goal be a single current value, or stored per day so history stays accurate when it changes? | Single current value in v1 |
| **Q8** | Allow logging future dates and editing old days without limit? | Yes |
| **Q9** | ✅ **Decided:** hand-written CSS; look and feel modelled on MyFitnessPal (blue primary, flat white cards on a light-grey background, "Goal − Food = Remaining" Diary summary, uppercase blue "ADD FOOD" links). Layout and colour inspiration only; no MyFitnessPal logo, name or assets. | Hand-written CSS, MyFitnessPal-style blue |
| **Q10** | Single user per account only, or any need for family/shared accounts or an admin who can view users? | Single user, no admin |
| **Q11** | Do you want a Firebase project created by you (I will need config values) and should hosting be on Firebase Hosting or elsewhere? | Firebase Hosting |
| **Q12** | Should the app be installable on the phone home screen (PWA) with offline support? | Offline data yes; installable PWA as polish item |
| **Q13** | Any data/regulatory needs (GDPR, data export on request, account deletion)? Who are the intended users (just you, friends, public)? | Account deletion included; data export deferred |
| **Q14** | Languages: English only? | English only |

---

## 14. Acceptance Criteria (v1 "done" checklist)

- [ ] A new user can sign up, log out, log back in, and reset a forgotten password.
- [ ] Unauthenticated users cannot reach any app screen or read any data.
- [ ] User can create a food, find it via search, and log it to any of the four meals.
- [ ] Logged foods appear next day in Recent / My Log Foods and can be logged again in two taps or fewer.
- [ ] Diary shows correct per-meal and daily totals, and remaining vs. goal.
- [ ] Editing or deleting a food does not alter previously logged entries.
- [ ] Editing servings on an entry updates totals immediately.
- [ ] One user can never see or modify another user's data (verified by security-rule tests).
- [ ] All screens are usable at 360 px width without horizontal scrolling.

## Visual design

Fresh emerald/teal palette (light and dark) defined entirely in `src/assets/tokens.css`: `--gradient-primary` for buttons, FAB and progress; `--gradient-hero` + `--hero-*` tokens for the diary summary card; rounded (1rem/1.5rem) borderless cards with soft layered shadows; floating glass tab bar with inline SVG icons. Components must only use these tokens.
