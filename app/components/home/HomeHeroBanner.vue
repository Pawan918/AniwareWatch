<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useAnimeTrendingStore } from '~/stores/anime/trending'

// Top-10 trending spotlight. Server-rendered with slide #1 active (trending data
// has no timezone dependency, so unlike the schedule strips this needs no
// <ClientOnly>); rotation starts client-side after mount.
const AUTO_ADVANCE_MS = 6000

const store = useAnimeTrendingStore()
const items = computed(() => store.items.slice(0, 10))

const active = ref(0)
const current = computed(() => items.value[active.value])

const heroImage = computed(() => heroImageSource(current.value?.banner, current.value?.cover))

let timer: ReturnType<typeof setInterval> | undefined

function startTimer() {
  stopTimer()
  if (items.value.length > 1) {
    timer = setInterval(() => { active.value = (active.value + 1) % items.value.length }, AUTO_ADVANCE_MS)
  }
}
function stopTimer() {
  if (timer) clearInterval(timer)
  timer = undefined
}
function goTo(i: number) {
  active.value = (i + items.value.length) % items.value.length
  startTimer() // manual nav resets the rotation clock
}

onMounted(startTimer)
onBeforeUnmount(stopTimer)

const arrow = 'absolute top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-am-line2 bg-[oklch(0.2_0.03_290/0.7)] font-smono text-[15px] text-am-text2 backdrop-blur-sm transition-colors hover:text-am-text cursor-pointer'
</script>

<template>
  <BaseSkeleton v-if="store.loading && !items.length" tone="tile" rounded="none" class="h-[380px] w-full rounded-card max-[640px]:h-[300px]" />

  <div
    v-else-if="current"
    class="group/hero relative h-[380px] overflow-hidden rounded-card shadow-card max-[640px]:h-[300px]"
    @mouseenter="stopTimer"
    @mouseleave="startTimer"
  >
    <Transition name="heroFade" mode="out-in">
      <div :key="current.id" class="absolute inset-0 bg-stripe-hero" :style="{ background: current.color || undefined }">
        <NuxtImg
          v-if="heroImage"
          :src="heroImage.src"
          :width="heroImage.width"
          :height="heroImage.height"
          :alt="current.title"
          densities="1x"
          quality="90"
          fit="cover"
          class="absolute inset-0 h-full w-full object-cover [object-position:center_30%]"
        />
        <div
          class="absolute inset-0 bg-fade-hero"
          :style="current.color
            ? { background: `linear-gradient(185deg, transparent 16%, color-mix(in oklab, ${current.color} 50%, oklch(0.14 0.03 288)) 52%, oklch(0.15 0.03 288/.95) 90%)` }
            : undefined"
        />

        <span class="absolute left-[26px] top-[18px] inline-flex items-center gap-1.5 rounded-full border border-am-cyan/40 bg-[oklch(0.16_0.025_285/0.65)] px-3 py-[5px] font-smono text-[10px] font-bold tracking-[2px] text-am-cyan backdrop-blur-sm max-[640px]:left-4">
          <Icon name="lucide:trending-up" />TRENDING NOW
        </span>

        <div class="absolute bottom-[64px] left-[26px] right-[26px] flex items-end gap-4 max-[640px]:bottom-[54px] max-[640px]:left-4 max-[640px]:right-4 max-[640px]:gap-3">
          <div class="flex-none font-smono text-[56px] font-bold leading-[0.85] text-am-cyan [text-shadow:0_0_24px_oklch(0.86_0.16_200/0.55)] max-[640px]:text-[38px]">
            #{{ active + 1 }}
          </div>

          <div class="min-w-0">
            <div class="mb-2 flex flex-wrap items-center gap-[7px]">
              <span
                class="rounded-full border px-[11px] py-[4px] text-[11px] font-bold tracking-[0.5px]"
                :style="{ color: current.accent, borderColor: current.accent }"
              >{{ current.genre }}</span>
              <BaseBadge v-if="current.episodeStatus" :tone="current.statusTone === 'airing' ? 'cyan' : 'neutral'" icon="lucide:circle">
                {{ current.episodeStatus }}
              </BaseBadge>
            </div>

            <h2 class="m-0 truncate text-[34px] font-bold leading-[1.02] tracking-[-1px] [text-shadow:0_2px_30px_oklch(0.15_0.03_288/0.8)] max-[640px]:text-[22px]">
              {{ current.title }}
            </h2>
            <div v-if="current.native" class="mt-1 truncate font-jp text-[12.5px] text-[oklch(0.85_0.03_290)]">{{ current.native }}</div>

            <div class="mt-2 flex flex-wrap items-center gap-[14px] font-smono text-[11.5px]">
              <span v-if="current.metarank" class="inline-flex items-center gap-1 text-am-magenta2"><Icon name="lucide:pen-tool" /> {{ current.criticsStr }}</span>
              <span v-if="current.metarank" class="inline-flex items-center gap-1 text-am-cyan"><Icon name="lucide:star" /> {{ current.audienceStr }}</span>
              <span class="inline-flex items-center gap-1 text-am-green"><Icon name="lucide:heart" /> {{ current.favouritesStr }}</span>
              <span class="text-[oklch(0.78_0.04_290)]">{{ current.meta }}</span>
            </div>

            <p class="mt-2.5 line-clamp-2 max-w-[560px] text-[12.5px] leading-[1.55] text-[oklch(0.82_0.02_285)] max-[640px]:hidden">
              {{ current.synopsis }}
            </p>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Stretched link: the whole banner opens the detail page. Sits below the
         carousel controls (z-10) so the arrows/dots keep their own clicks. -->
    <NuxtLink
      :to="`/anime/${current.id}`"
      class="absolute inset-0 z-[5]"
      :aria-label="`View details for ${current.title}`"
    />

    <button type="button" :class="[arrow, 'left-3']" aria-label="Previous" @click="goTo(active - 1)"><Icon name="lucide:chevron-left" /></button>
    <button type="button" :class="[arrow, 'right-3']" aria-label="Next" @click="goTo(active + 1)"><Icon name="lucide:chevron-right" /></button>

    <div class="absolute bottom-[18px] left-[26px] right-[26px] z-10 flex items-center gap-[7px] max-[640px]:bottom-[14px] max-[640px]:left-4 max-[640px]:right-4 max-[640px]:gap-1">
      <button
        v-for="(item, i) in items"
        :key="item.id"
        type="button"
        class="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full font-smono text-[11px] transition-colors max-[640px]:h-6 max-[640px]:w-6 max-[640px]:text-[10px]"
        :class="i === active
          ? 'bg-am-cyan font-bold text-am-ink shadow-glow-cyan'
          : 'border border-am-line2 bg-[oklch(0.2_0.03_290/0.7)] text-am-text2 backdrop-blur-sm hover:text-am-text'"
        :aria-label="`Rank ${i + 1}: ${item.title}`"
        @click="goTo(i)"
      >{{ i + 1 }}</button>
    </div>
  </div>

  <div v-else class="grid h-[380px] place-items-center rounded-card bg-am-surface shadow-card max-[640px]:h-[300px]">
    <BaseEmptyState icon="lucide:cloud-off" tone="amber" size="md">
      Couldn't load trending anime.
      <template #actions>
        <button
          type="button"
          class="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-am-cyan px-4 py-2 font-smono text-[12px] font-bold text-am-ink shadow-glow-cyan transition-transform hover:-translate-y-0.5"
          @click="() => store.fetchTrending({ force: true }).catch(() => {})"
        >
          <Icon name="lucide:refresh-cw" />Refresh
        </button>
      </template>
    </BaseEmptyState>
  </div>
</template>

<style scoped>
.heroFade-enter-active,
.heroFade-leave-active {
  transition: opacity 0.35s ease;
}
.heroFade-enter-from,
.heroFade-leave-to {
  opacity: 0;
}
</style>
