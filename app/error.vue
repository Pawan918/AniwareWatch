<script setup lang="ts">
import type { NuxtError } from '#app'

// Global safety net for FATAL errors (bad route, genuine 404, or anything uncaught
// during SSR/render). Per-section failures never reach here — those are handled inline
// by <AsyncSection>. Rendered standalone (outside the layout), so it carries its own
// full-screen branded shell.
const props = defineProps<{ error: NuxtError }>()

const isNotFound = computed(() => props.error?.statusCode === 404)
const title = computed(() => (isNotFound.value ? 'Anime not found' : 'Something went wrong'))
const message = computed(() =>
  isNotFound.value
    ? "We couldn't find that title — it may have been removed or the link is wrong."
    : props.error?.statusMessage || props.error?.message || 'An unexpected error occurred.'
)

// Full reload re-runs the SSR data fetches cleanly; clearing alone would keep the
// failed render state. Home just clears + navigates.
function tryAgain() {
  if (import.meta.client) window.location.reload()
}
function goHome() {
  clearError({ redirect: '/' })
}
</script>

<template>
  <div class="grid min-h-screen place-items-center bg-am-bg px-6 font-grotesk text-am-text">
    <BaseEmptyState
      :icon="isNotFound ? 'lucide:ghost' : 'lucide:cloud-off'"
      :tone="isNotFound ? 'muted' : 'amber'"
      :title="title"
      size="md"
    >
      {{ message }}
      <template #actions>
        <div class="mt-1 flex items-center gap-2">
          <button
            v-if="!isNotFound"
            type="button"
            class="inline-flex items-center gap-1.5 rounded-lg bg-am-cyan px-4 py-2 font-smono text-[12px] font-bold text-am-ink shadow-glow-cyan transition-transform hover:-translate-y-0.5"
            @click="tryAgain"
          >
            <Icon name="lucide:refresh-cw" />Try again
          </button>
          <button
            type="button"
            class="inline-flex items-center gap-1.5 rounded-lg border border-am-line2 bg-am-surface px-4 py-2 font-smono text-[12px] font-bold text-am-text2 transition-colors hover:text-am-text"
            @click="goHome"
          >
            <Icon name="lucide:home" />Home
          </button>
        </div>
      </template>
    </BaseEmptyState>
  </div>
</template>
