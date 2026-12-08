<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import FoodForm from '@/components/food/FoodForm.vue'
import PageHeader from '@/components/layout/PageHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseConfirmDialog from '@/components/ui/BaseConfirmDialog.vue'
import BaseEmptyState from '@/components/ui/BaseEmptyState.vue'
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'
import { useToast } from '@/composables/useToast'
import { ROUTES } from '@/constants/routes'
import { useFoodsStore } from '@/stores/foods'
import type { FoodInput } from '@/types'
import { friendlyError } from '@/utils/errors'

const props = defineProps<{ id?: string }>()

const route = useRoute()
const router = useRouter()
const foods = useFoodsStore()
const toast = useToast()

const isEdit = computed(() => props.id !== undefined)
const food = computed(() => (props.id ? foods.getById(props.id) : undefined))
const fromAdd = computed(() => route.query.from === 'add')
const initialName = computed(() => (typeof route.query.name === 'string' ? route.query.name : ''))

const saving = ref(false)
const confirmOpen = ref(false)
const deleting = ref(false)

/** Back to where the user came from; from Add Food we reopen the log sheet for this food. */
function leave(foodId?: string): void {
  if (fromAdd.value) {
    void router.replace({
      name: ROUTES.ADD_FOOD,
      query: { meal: route.query.meal, date: route.query.date, log: foodId },
    })
  } else {
    void router.replace({ name: ROUTES.FOODS })
  }
}

async function save(input: FoodInput): Promise<void> {
  saving.value = true
  try {
    if (props.id) {
      await foods.updateFood(props.id, input)
      toast.success('Food updated')
      leave(props.id)
    } else {
      const newId = await foods.createFood(input)
      toast.success(`Saved ${input.name}`)
      leave(newId)
    }
  } catch (e) {
    toast.error(friendlyError(e))
  } finally {
    saving.value = false
  }
}

async function remove(): Promise<void> {
  if (!props.id) return
  deleting.value = true
  try {
    await foods.deleteFood(props.id)
    confirmOpen.value = false
    toast.success('Food deleted')
    leave()
  } catch (e) {
    toast.error(friendlyError(e))
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <div class="page">
    <PageHeader :title="isEdit ? 'Edit food' : 'New food'" show-back @back="leave(props.id)">
      <BaseButton v-if="food" variant="ghost" @click="confirmOpen = true">Delete</BaseButton>
    </PageHeader>

    <BaseSkeleton v-if="isEdit && !foods.loaded" height="4rem" :count="6" />
    <BaseEmptyState v-else-if="isEdit && !food" title="Food not found" description="It may have been deleted.">
      <BaseButton @click="leave()">Back</BaseButton>
    </BaseEmptyState>
    <FoodForm
      v-else
      :initial="food"
      :initial-name="initialName"
      :submitting="saving"
      :has-duplicate="(name) => foods.nameExists(name, props.id)"
      @submit="save"
      @cancel="leave(props.id)"
    />

    <BaseConfirmDialog
      v-model="confirmOpen"
      title="Delete food?"
      message="It will be removed from your library. Past diary entries keep their numbers."
      confirm-label="Delete"
      danger
      :loading="deleting"
      @confirm="remove"
    />
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  max-width: var(--content-max-width);
  margin: 0 auto;
  padding: var(--space-2) var(--space-4) var(--space-6);
}
</style>
