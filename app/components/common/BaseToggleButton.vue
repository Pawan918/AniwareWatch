<script setup lang="ts">
// The app's selected/unselected control: active = solid cyan on ink, inactive = a
// muted variant. Used for genre chips, pagination pages, nav pills, tabs and the
// sub/dub toggle. Sizing/typography come from the caller via the class attribute;
// pass `to` to render a NuxtLink instead of a button.
import type { RouteLocationRaw } from 'vue-router'

const props = withDefaults(defineProps<{
  active?: boolean
  shape?: 'pill' | 'rect'
  // Inactive look: bordered, bordered on a tile bg, or borderless with hover bg.
  variant?: 'outline' | 'tile' | 'ghost'
  glow?: boolean
  bold?: boolean
  to?: RouteLocationRaw
}>(), { active: false, shape: 'rect', variant: 'outline', glow: true, bold: true })

const NuxtLink = resolveComponent('NuxtLink')

const SHAPE = { pill: 'rounded-full', rect: 'rounded-lg' } as const
const INACTIVE = {
  outline: 'border-am-line2 text-am-text2 hover:text-am-text',
  tile: 'border-am-line2 bg-am-tile text-am-text2 hover:text-am-text',
  ghost: 'border-transparent text-am-text2 hover:bg-am-tile hover:text-am-text'
} as const
</script>

<template>
  <component
    :is="to ? NuxtLink : 'button'"
    :to="to"
    :type="to ? undefined : 'button'"
    class="inline-flex cursor-pointer items-center gap-1.5 border transition-colors"
    :class="[
      SHAPE[props.shape],
      props.active
        ? ['border-transparent bg-am-cyan text-am-ink', props.bold ? 'font-bold' : '', props.glow ? 'shadow-glow-cyan' : '']
        : INACTIVE[props.variant]
    ]"
  >
    <slot />
  </component>
</template>
