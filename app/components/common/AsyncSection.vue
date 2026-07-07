<script setup lang="ts">
// Per-section async wrapper: keeps one failing API from blanking the whole page.
// Reads a store's loading/error/empty flags and renders skeleton → error+refresh →
// content, so each section recovers independently (Refresh refetches just this one).
// Precedence: an error only shows when there's nothing to display — cached content
// wins, so a failed background refresh never wipes what's already on screen.
withDefaults(defineProps<{
  loading?: boolean
  error?: string | null
  empty?: boolean
  errorText?: string
}>(), { loading: false, error: null, empty: false, errorText: '' })

defineEmits<{ retry: [] }>()
</script>

<template>
  <ErrorRetryState
    v-if="error && empty"
    class="py-[40px]"
    :message="errorText || 'Something went wrong loading this section.'"
    @retry="$emit('retry')"
  />

  <slot v-else-if="loading && empty" name="loading" />

  <slot v-else-if="empty" name="empty" />

  <slot v-else />
</template>
