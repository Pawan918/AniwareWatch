<script setup lang="ts">
// Secondary action button ("Show all", "Load more", pagination prev/next).
// Padding comes from the caller via the class attribute; `disabled` falls through.
const props = withDefaults(defineProps<{ variant?: 'muted' | 'cyan' }>(), { variant: 'muted' })

const VARIANT = {
  muted: 'border-am-line2 bg-am-tile text-am-text2 hover:text-am-text',
  cyan: 'border-am-cyan bg-am-cyan text-am-ink'
} as const
</script>

<template>
  <button
    type="button"
    class="inline-flex cursor-pointer items-center gap-1 rounded-lg border font-smono text-[12px] transition-colors disabled:cursor-not-allowed disabled:opacity-40"
    :class="VARIANT[props.variant]"
  >
    <slot />
  </button>
</template>
