<script setup lang="ts">
// The canonical cyan refresh/retry button (AsyncSection's recipe). Margin comes
// from the caller via the class attribute; clicks bubble through as native events.
</script>

<template>
  <button
    type="button"
    class="inline-flex items-center gap-1.5 rounded-lg bg-am-cyan px-4 py-2 font-smono text-[12px] font-bold text-am-ink shadow-glow-cyan transition-transform hover:-translate-y-0.5"
  >
    <Icon name="lucide:refresh-cw" /><slot>Refresh</slot>
  </button>
</template>
