<script setup lang="ts">
// Shown when the API is unreachable and sample data is served instead.
// `boxed` renders a standalone rounded box (page context); default is a
// full-width bar that sits flush at the top of a panel.
defineProps<{ boxed?: boolean }>()
</script>

<template>
  <div
    class="flex items-center gap-2 font-smono text-[12px] text-am-amber"
    :class="boxed
      ? 'mb-[18px] rounded-[10px] border border-[oklch(0.82_0.12_70/0.3)] bg-[oklch(0.82_0.12_70/0.1)] px-[14px] py-2.5'
      : 'border-b border-[oklch(0.82_0.12_70/0.3)] bg-[oklch(0.82_0.12_70/0.1)] px-[26px] py-2.5'"
  >
    <Icon name="lucide:cloud-off" class="flex-none text-[14px]" />
    <span>AniList is unreachable — showing sample data.</span>
  </div>
</template>
