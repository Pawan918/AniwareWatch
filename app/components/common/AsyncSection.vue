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
  <BaseEmptyState
    v-if="error && empty"
    icon="lucide:cloud-off"
    tone="amber"
    size="md"
    class="py-[40px]"
  >
    {{ errorText || 'Something went wrong loading this section.' }}
    <template #actions>
      <button
        type="button"
        class="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-am-cyan px-4 py-2 font-smono text-[12px] font-bold text-am-ink shadow-glow-cyan transition-transform hover:-translate-y-0.5"
        @click="$emit('retry')"
      >
        <Icon name="lucide:refresh-cw" />Refresh
      </button>
    </template>
  </BaseEmptyState>

  <slot v-else-if="loading && empty" name="loading" />

  <slot v-else-if="empty" name="empty" />

  <slot v-else />
</template>
