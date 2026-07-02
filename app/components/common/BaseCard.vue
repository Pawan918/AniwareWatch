<script setup lang="ts">
// Bordered tile container — the app's card surface. Padding and layout classes
// (p-*, flex, min-h-*, overflow-hidden, group, relative) come from the caller via
// the class attribute. Pass `to` for an internal NuxtLink card, or as="a" with
// href/target for an external link card.
import type { RouteLocationRaw } from 'vue-router'

const props = withDefaults(defineProps<{
  as?: string
  to?: RouteLocationRaw
  radius?: 'card' | 'md' | 'sm'
  tone?: 'tile' | 'inset'
  shadow?: boolean
  hover?: boolean
}>(), { as: 'div', radius: 'md', tone: 'tile', shadow: false, hover: false })

const NuxtLink = resolveComponent('NuxtLink')

const RADIUS = { card: 'rounded-card', md: 'rounded-[14px]', sm: 'rounded-xl' } as const
const TONE = { tile: 'bg-am-tile', inset: 'bg-am-inset' } as const
</script>

<template>
  <component
    :is="to ? NuxtLink : as"
    :to="to"
    class="border border-am-line"
    :class="[
      RADIUS[props.radius],
      TONE[props.tone],
      props.shadow ? 'shadow-card' : '',
      props.hover ? 'transition hover:border-am-cyan' : ''
    ]"
  >
    <slot />
  </component>
</template>
