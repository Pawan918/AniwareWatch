<script setup lang="ts">
import { onMounted, ref } from 'vue'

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

// The retry button is only actionable after hydration, and every page re-runs its
// fetches on mount — so a server-side fetch failure renders the skeleton, not the
// error state. This keeps SSR'd (and SWR-cached) HTML free of retry UI that would
// flash while the client's immediate refetch is already in flight; a genuinely
// failing client fetch still shows the error (it lands after mount).
const mounted = ref(false)
onMounted(() => { mounted.value = true })
</script>

<template>
  <ErrorRetryState
    v-if="error && empty && mounted"
    class="py-[40px]"
    :message="errorText || 'Something went wrong loading this section.'"
    @retry="$emit('retry')"
  />

  <slot v-else-if="(loading || error) && empty" name="loading" />

  <slot v-else-if="empty" name="empty" />

  <slot v-else />
</template>
