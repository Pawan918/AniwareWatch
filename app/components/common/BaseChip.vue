<script setup lang="ts">
// Small rounded meta pill (gender/age/blood type/relation/format …). Font family,
// size and colour are inherited from the wrapping list (callers set font-smono
// text-[10px] text-am-text3 on the container); pass a text colour class to accent
// a single chip (e.g. class="text-am-magenta").
defineProps<{ icon?: string }>()
</script>

<template>
  <span class="inline-flex items-center gap-1 rounded-full bg-am-tile2 px-2 py-1">
    <Icon v-if="icon" :name="icon" class="text-[10px]" /><slot />
  </span>
</template>
