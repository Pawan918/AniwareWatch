<script setup lang="ts">
// Centered icon + mono message for empty/error results. Use the #icon slot for a
// custom marker (e.g. an icon in a tinted circle), the default slot for the
// message, and #actions for a trailing link/button. `fill` turns it into an
// absolute overlay covering the nearest positioned ancestor (player error state).
// Vertical padding comes from the caller via the class attribute.
const props = withDefaults(defineProps<{
  icon?: string
  tone?: 'muted' | 'amber' | 'magenta'
  title?: string
  size?: 'sm' | 'md'
  fill?: boolean
}>(), { tone: 'muted', size: 'sm', fill: false })

const ICON_TONE = {
  muted: 'text-am-text3',
  amber: 'text-am-amber',
  magenta: 'text-am-magenta2'
} as const
const MSG_SIZE = { sm: 'text-[11px] leading-5', md: 'text-[13px]' } as const
</script>

<template>
  <div
    :class="props.fill
      ? 'absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[oklch(0.08_0.02_285)] px-6 text-center'
      : 'flex flex-col items-center gap-3 text-center'"
  >
    <slot name="icon">
      <Icon v-if="icon" :name="icon" class="text-[28px]" :class="ICON_TONE[props.tone]" />
    </slot>
    <div>
      <div v-if="title" class="text-[15px] font-bold">{{ title }}</div>
      <p class="max-w-[420px] font-smono text-am-text3" :class="[MSG_SIZE[props.size], title ? 'mt-2' : '']">
        <slot />
      </p>
    </div>
    <slot name="actions" />
  </div>
</template>
