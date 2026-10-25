<script setup lang="ts">
import { computed } from 'vue'

// MY SCORE cell: the value doubles as the trigger; the panel offers whole-number
// chips, half-step nudges and Clear. Emits numbers clamped by the store.
const props = defineProps<{ modelValue: number | null }>()
const emit = defineEmits<{ 'update:modelValue': [value: number | null] }>()

const { open, toggle, close, containerRef } = usePopover()

const display = computed(() => props.modelValue != null ? props.modelValue.toFixed(1) : '—')

function pick(score: number) {
  emit('update:modelValue', score)
  close()
}
function nudge(delta: number) {
  emit('update:modelValue', Math.min(10, Math.max(0, (props.modelValue ?? 7) + delta)))
}
function clear() {
  emit('update:modelValue', null)
  close()
}
</script>

<template>
  <div ref="containerRef" class="relative inline-block">
    <button
      type="button"
      class="cursor-pointer font-smono text-[15px] font-bold transition-colors"
      :class="modelValue != null ? 'text-am-cyan hover:text-am-text' : 'text-am-muted hover:text-am-text2'"
      :aria-label="modelValue != null ? `My score ${display} — edit` : 'Set my score'"
      @click="toggle"
    >{{ display }}</button>

    <div
      v-if="open"
      class="absolute left-0 top-[calc(100%+6px)] z-[70] w-[196px] rounded-xl border border-am-line2 bg-am-surface p-2.5 shadow-pop"
    >
      <div class="grid grid-cols-5 gap-1">
        <button
          v-for="n in 10"
          :key="n"
          type="button"
          class="cursor-pointer rounded-md border py-1 font-smono text-[11px] font-bold transition-colors"
          :class="modelValue != null && Math.round(modelValue) === n
            ? 'border-transparent bg-am-cyan text-am-ink shadow-glow-cyan'
            : 'border-am-line2 text-am-text2 hover:text-am-text'"
          @click="pick(n)"
        >{{ n }}</button>
      </div>
      <div class="mt-2 flex items-center justify-between">
        <div class="flex gap-1">
          <button type="button" class="cursor-pointer rounded-md border border-am-line2 px-2 py-0.5 font-smono text-[11px] text-am-text2 hover:text-am-text" @click="nudge(-0.5)">−.5</button>
          <button type="button" class="cursor-pointer rounded-md border border-am-line2 px-2 py-0.5 font-smono text-[11px] text-am-text2 hover:text-am-text" @click="nudge(0.5)">+.5</button>
        </div>
        <button type="button" class="cursor-pointer font-smono text-[10.5px] text-am-text3 hover:text-am-magenta2" @click="clear">Clear</button>
      </div>
    </div>
  </div>
</template>
