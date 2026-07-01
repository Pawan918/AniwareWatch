<script setup lang="ts">
// Whole-page loader for content that can't be server-rendered. Use as the <ClientOnly>
// #fallback so a client-only section shows a full-page loader until it hydrates.
withDefaults(defineProps<{ label?: string }>(), { label: 'loading…' })
</script>

<template>
  <div class="fixed inset-0 z-[100] grid place-items-center bg-am-bg font-grotesk">
    <div class="flex flex-col items-center gap-5">
      <div class="text-[26px] font-bold tracking-[-0.5px] text-am-text">
        ANI<span class="text-am-cyan [text-shadow:0_0_16px_oklch(0.86_0.16_200/0.7)]">METER</span>
      </div>
      <div
        class="h-[3px] w-[200px] animate-amShimmer rounded-full bg-[length:200%_100%] bg-[linear-gradient(100deg,oklch(0.21_0.03_290)_30%,oklch(0.86_0.16_200)_50%,oklch(0.21_0.03_290)_70%)]"
      />
      <div class="font-smono text-[11px] tracking-[1px] text-am-text3">{{ label }}</div>
    </div>
  </div>
</template>
