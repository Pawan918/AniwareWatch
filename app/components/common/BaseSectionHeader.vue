<script setup lang="ts">
// Shared section header: lucide icon + title on the left, optional meta on the right,
// optional mono subtitle line below. Use the default slot for a custom title
// (e.g. a coloured label); `meta` prop or the #meta slot for the right-aligned note.
withDefaults(defineProps<{
  icon?: string
  iconColor?: 'cyan' | 'magenta' | 'magenta2'
  title?: string
  meta?: string
  subtitle?: string
  size?: 'md' | 'sm'
  // mb-[15px] below the header; disable when the caller controls its own spacing.
  spaced?: boolean
}>(), { iconColor: 'cyan', size: 'md', spaced: true })

const ICON_COLOR = {
  cyan: 'text-am-cyan',
  magenta: 'text-am-magenta',
  magenta2: 'text-am-magenta2'
} as const
const SIZE = { md: 'text-[15px]', sm: 'text-[13px]' } as const
</script>

<template>
  <div :class="spaced ? 'mb-[15px]' : ''">
    <div class="flex items-center justify-between gap-3">
      <div class="flex items-center gap-2 font-bold" :class="SIZE[size]">
        <Icon v-if="icon" :name="icon" :class="ICON_COLOR[iconColor]" /><slot>{{ title }}</slot>
      </div>
      <span v-if="meta || $slots.meta" class="flex-none font-smono text-[11px] text-am-text3">
        <slot name="meta">{{ meta }}</slot>
      </span>
    </div>
    <span v-if="subtitle" class="mt-1 block font-smono text-[10px] text-am-text3">{{ subtitle }}</span>
  </div>
</template>
