<script setup lang="ts">
// <ClientOnly> + <AsyncSection> fused for sections whose data is client-only
// (timezone-dependent bucketing, Jikan self-fetches): the #loading skeleton
// doubles as the SSR fallback, so consumers declare it exactly once.
withDefaults(defineProps<{
  loading?: boolean
  error?: string | null
  empty?: boolean
  errorText?: string
}>(), { loading: false, error: null, empty: false, errorText: '' })

defineEmits<{ retry: [] }>()
</script>

<template>
  <ClientOnly>
    <AsyncSection
      :loading="loading"
      :error="error"
      :empty="empty"
      :error-text="errorText"
      @retry="$emit('retry')"
    >
      <template #loading><slot name="loading" /></template>
      <template #empty><slot name="empty" /></template>
      <slot />
    </AsyncSection>

    <template #fallback><slot name="loading" /></template>
  </ClientOnly>
</template>
