<script setup lang="ts">
const props = defineProps<{
  page: number
  perPage: number
  total: number
  lastPage: number
  hasNextPage?: boolean
}>()

const emit = defineEmits<{ (e: 'change', page: number): void }>()

type PageItem = { type: 'page', n: number, active: boolean } | { type: 'gap' }

const rangeStart = computed(() => (props.total === 0 ? 0 : (props.page - 1) * props.perPage + 1))
const rangeEnd = computed(() => Math.min(props.page * props.perPage, props.total))

const prevDisabled = computed(() => props.page <= 1)
const nextDisabled = computed(() => props.page >= props.lastPage)

// Windowed page list: first + last anchors, one sibling each side of the current
// page, ellipsis gaps between. e.g. [1, gap, 4, 5, 6, gap, 416]. AniList caps
// lastPage at ~416, so a consecutive-only window would be unusable here.
const pages = computed<PageItem[]>(() => {
  const L = props.lastPage
  const c = props.page
  const out: PageItem[] = []
  const push = (n: number) => out.push({ type: 'page', n, active: n === c })
  const left = Math.max(2, c - 1)
  const right = Math.min(L - 1, c + 1)

  push(1)
  if (left > 2) out.push({ type: 'gap' })
  for (let i = left; i <= right; i++) push(i)
  if (right < L - 1) out.push({ type: 'gap' })
  if (L > 1) push(L)
  return out
})

function goTo(n: number) {
  if (n !== props.page && n >= 1 && n <= props.lastPage) emit('change', n)
}
function prev() {
  if (!prevDisabled.value) emit('change', props.page - 1)
}
function next() {
  if (!nextDisabled.value) emit('change', props.page + 1)
}

const btnBase = 'font-smono text-[12px] rounded-lg border transition-colors disabled:opacity-40 disabled:cursor-not-allowed'
const muted = 'bg-am-tile border-[oklch(0.45_0.05_285/0.4)] text-am-text2 hover:text-am-text cursor-pointer'
const cyan = 'bg-am-cyan border-am-cyan text-am-ink cursor-pointer'
</script>

<template>
  <div class="mt-6 flex items-center justify-between border-t border-[oklch(0.42_0.05_285/0.2)] pt-[18px]">
    <span class="font-smono text-[11.5px] text-am-text2">
      Showing {{ rangeStart }}–{{ rangeEnd }} of {{ total.toLocaleString('en-US') }}
    </span>

    <div class="flex items-center gap-[6px]">
      <button
        type="button"
        :disabled="prevDisabled"
        :class="[btnBase, muted, 'inline-flex items-center gap-1 px-3 py-[7px]']"
        aria-label="Previous page"
        @click="prev"
      ><Icon name="lucide:chevron-left" /> Prev</button>

      <template v-for="(item, i) in pages" :key="item.type === 'page' ? `p${item.n}` : `gap${i}`">
        <button
          v-if="item.type === 'page'"
          type="button"
          :class="item.active
            ? [btnBase, cyan, 'px-[13px] py-[7px] font-bold shadow-glow-cyan']
            : [btnBase, muted, 'px-[13px] py-[7px]']"
          :aria-current="item.active ? 'page' : undefined"
          :aria-label="`Page ${item.n}`"
          @click="goTo(item.n)"
        >{{ item.n }}</button>
        <span v-else class="inline-flex select-none items-center px-1 font-smono text-[12px] text-am-text3"><Icon name="lucide:ellipsis" /></span>
      </template>

      <button
        type="button"
        :disabled="nextDisabled"
        :class="[btnBase, cyan, 'inline-flex items-center gap-1 px-3 py-[7px]']"
        aria-label="Next page"
        @click="next"
      >Next <Icon name="lucide:chevron-right" /></button>
    </div>
  </div>
</template>
