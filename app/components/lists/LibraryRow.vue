<script setup lang="ts">
import { computed } from 'vue'
import type { LibraryEntry, LibraryStatus, LibraryTitleSnapshot } from '~/utils/library'
import { useLibraryStore } from '~/stores/library'

// One library table row. Layout (grid columns) comes from the page via the
// class attribute so the header and rows can never drift apart.
const props = defineProps<{
  entry: LibraryEntry
  snap: LibraryTitleSnapshot
}>()

const library = useLibraryStore()

const chip = computed(() => libraryChip(props.entry, props.snap))
const prog = computed(() => progressView(props.entry, props.snap))
const ready = computed(() => hasEpisodeReady(props.entry, props.snap))
const mode = computed(() => LIBRARY_MODE[props.entry.status])

// Progress accents per status tab (design: cyan watching / green completed /
// bare track ptw / magenta dropped).
const PROG_STYLE: Record<LibraryStatus, { text: string; bar: string }> = {
  watching: { text: 'text-am-cyan', bar: 'bg-am-cyan' },
  completed: { text: 'text-am-green', bar: 'bg-am-green' },
  ptw: { text: 'text-am-text2', bar: '' },
  dropped: { text: 'text-am-magenta2', bar: 'bg-am-magenta2' }
}
const progStyle = computed(() => PROG_STYLE[props.entry.status])

function primaryAction() {
  if (props.entry.status === 'watching') library.advance(props.entry.id)
  else library.setStatus(props.entry.id, 'watching') // Rewatch / Start / Resume
}
</script>

<template>
  <div
    class="items-center rounded-xl border-l-2 px-3 py-[10px] transition-colors"
    :class="ready ? 'row-active-glow' : 'border-transparent bg-am-row hover:bg-am-row2'"
  >
    <!-- TITLE -->
    <div class="flex min-w-0 items-center gap-3">
      <NuxtLink :to="`/anime/${snap.id}`" class="flex-none">
        <AnimeCover
          :src="snap.cover"
          :alt="snap.title"
          :color="snap.color"
          width="120"
          height="168"
          quality="80"
          densities="1x"
          fallback="icon"
          class="h-[84px] w-[60px] overflow-hidden rounded-xl bg-stripe-cover shadow-inset-cover"
        />
      </NuxtLink>
      <div class="min-w-0">
        <NuxtLink :to="`/anime/${snap.id}`" class="block truncate text-[13.5px] font-bold leading-[1.2] text-am-text hover:text-am-cyan">
          {{ snap.title }}
        </NuxtLink>
        <div class="mt-1 flex items-center gap-1.5">
          <span class="h-[7px] w-[7px] flex-none rounded-full" :style="{ background: snap.accent }" />
          <span class="text-[10.5px] text-am-text3">{{ snap.genre }}</span>
          <span class="truncate font-jp text-[10px] text-am-text3">{{ snap.native }}</span>
        </div>
      </div>
    </div>

    <!-- PROGRESS -->
    <div>
      <div class="flex items-baseline justify-between">
        <span class="font-smono text-[12.5px] font-bold" :class="prog.pct ? progStyle.text : 'text-am-text2'">{{ prog.label }}</span>
        <span v-if="prog.pct" class="font-smono text-[10px] text-am-text3">{{ prog.pct }}%</span>
      </div>
      <div class="mt-1.5 h-[5px] overflow-hidden rounded-[3px] bg-[oklch(0.3_0.03_290)]">
        <div v-if="prog.pct && progStyle.bar" class="h-full" :class="progStyle.bar" :style="{ width: `${prog.pct}%` }" />
      </div>
    </div>

    <!-- Status chip (col3) -->
    <div>
      <span
        class="inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-[5px] font-smono text-[10.5px] font-bold"
        :class="chip.tone === 'ready'
          ? 'border-[oklch(0.88_0.19_135/0.4)] bg-[oklch(0.88_0.19_135/0.12)] text-am-green'
          : 'border-[oklch(0.45_0.05_285/0.3)] bg-[oklch(0.22_0.03_285)] text-am-text3'"
      >{{ chip.label }}</span>
    </div>

    <!-- MY SCORE -->
    <div>
      <LibraryScorePopover
        :model-value="entry.myScore"
        @update:model-value="library.setScore(entry.id, $event)"
      />
      <div class="mt-0.5 font-smono text-[8.5px] tracking-[1px] text-am-text3">MY SCORE</div>
    </div>

    <!-- METARANK -->
    <div>
      <CoverBadge v-if="snap.metarank" tone="green">{{ snap.metarank }}</CoverBadge>
      <span v-else class="font-smono text-[12px] text-am-muted">—</span>
    </div>

    <!-- Actions -->
    <div class="flex items-center justify-end gap-1.5">
      <button
        type="button"
        class="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg border border-[oklch(0.86_0.16_200/0.35)] bg-[oklch(0.86_0.16_200/0.12)] px-2.5 py-1.5 font-smono text-[11px] font-bold text-am-cyan transition-colors hover:bg-[oklch(0.86_0.16_200/0.2)]"
        @click="primaryAction"
      >
        <Icon :name="mode.actionIcon" class="text-[11px]" />{{ mode.action }}
      </button>
      <LibraryRowMenu :entry="entry" :snap="snap" />
    </div>
  </div>
</template>
