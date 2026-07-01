<script setup lang="ts">
import { computed, ref } from 'vue'
import type { CastMember } from '#shared/anime'

const props = defineProps<{
  cast: CastMember[]
  castAvatar: (index: number) => Record<string, string>
}>()

// Cast can be large (up to ~25); show a compact set first to keep the page (esp. mobile)
// short, with a toggle to reveal the rest.
const INITIAL = 6
const expanded = ref(false)
const visibleCast = computed(() => (expanded.value ? props.cast : props.cast.slice(0, INITIAL)))
const hasMore = computed(() => props.cast.length > INITIAL)

const moreBtn = 'font-smono text-[12px] rounded-lg border bg-am-tile border-[oklch(0.45_0.05_285/0.4)] text-am-text2 hover:text-am-text px-4 py-[7px] transition-colors cursor-pointer'

function openUrl(url: string | null) {
  if (url) window.open(url, '_blank', 'noreferrer')
}
</script>

<template>
  <DetailSection>
    <SectionHeader icon="lucide:users" title="Characters" :meta="`${cast.length} total`" />

    <div class="grid grid-cols-2 gap-3 max-[820px]:grid-cols-1">
      <article v-for="(member, i) in visibleCast" :key="member.id"
        class="min-h-[184px] rounded-[14px] border border-[oklch(0.42_0.05_285/0.22)] bg-am-tile p-3 transition-colors"
        :class="member.url ? 'cursor-pointer hover:border-[oklch(0.55_0.12_200/0.7)]' : ''"
        @click="openUrl(member.url)">
        <div class="flex gap-3">
          <NuxtImg v-if="member.image" :src="member.image" :alt="member.name" width="86" height="112" loading="lazy"
            fit="cover" class="h-28 w-[86px] flex-none rounded-[10px] object-cover" />
          <div v-else class="h-28 w-[86px] flex-none rounded-[10px]" :style="castAvatar(i)" />

          <div class="min-w-0 flex-1">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <h3 class="truncate text-[14px] font-bold leading-[1.2] text-am-text">{{ member.name }}</h3>
                <div v-if="member.native" class="mt-1 truncate font-jp text-[10px] text-am-text3">{{ member.native }}
                </div>
              </div>
              <span
                class="flex-none rounded-full bg-[oklch(0.16_0.03_285/0.6)] px-2 py-1 font-smono text-[10px] text-am-cyan">{{
                  member.role }}</span>
            </div>

            <div class="mt-2 flex flex-wrap gap-1.5 font-smono text-[10px] text-am-text3">
              <span v-if="member.gender" class="rounded-full bg-am-tile2 px-2 py-1">{{ member.gender }}</span>
              <span v-if="member.age" class="rounded-full bg-am-tile2 px-2 py-1">{{ member.age }}</span>
              <span v-if="member.bloodType" class="rounded-full bg-am-tile2 px-2 py-1">Blood {{ member.bloodType
              }}</span>
              <span class="inline-flex items-center gap-1 rounded-full bg-am-tile2 px-2 py-1 text-am-magenta">
                <Icon name="lucide:heart" class="text-[10px]" />{{ member.favouritesStr }}
              </span>
            </div>

            <p v-if="member.description"
              class="mt-2 line-clamp-3 text-[11.5px] leading-[1.45] text-[oklch(0.8_0.02_285)]">
              {{ member.description }}
            </p>
          </div>
        </div>

        <div
          class="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[oklch(0.42_0.05_285/0.18)] pt-2">
          <!-- VA area: hover reveals full VA popover -->
          <div v-if="member.va" class="group/va relative flex min-w-0 items-center gap-2" @click.stop>
            <NuxtImg v-if="member.vaImage" :src="member.vaImage" :alt="member.va" width="28" height="28" loading="lazy"
              fit="cover" class="h-7 w-7 flex-none cursor-pointer rounded-full object-cover" />
            <div class="min-w-0 cursor-pointer">
              <div class="font-smono text-[8.5px] uppercase text-am-text3">Voice Actor</div>
              <div class="truncate text-[11px] font-bold text-am-cyan">{{ member.va }}</div>
            </div>

            <!-- VA hover popover (positioned above the VA row) -->
            <div
              class="pointer-events-none invisible absolute bottom-full left-0 z-30 mb-2.5 w-52 rounded-[12px] border border-[oklch(0.42_0.05_285/0.35)] bg-[oklch(0.17_0.03_285/0.96)] p-3 shadow-2xl backdrop-blur-[10px] transition-opacity duration-150 group-hover/va:pointer-events-auto group-hover/va:visible">
              <div class="flex items-start gap-2.5 relative">
                <NuxtImg v-if="member.vaImage" :src="member.vaImage" :alt="member.va" width="52" height="52"
                  loading="lazy" fit="cover" class="h-[52px] w-[52px] flex-none rounded-full object-cover" />
                <div class="min-w-0 flex-1">
                  <div class="font-smono text-[8px] uppercase tracking-wider text-am-text3">Voice Actor · JP</div>
                  <div class="mt-0.5 text-[13px] font-bold leading-[1.2] text-am-text">{{ member.va }}</div>
                  <a v-if="member.vaUrl" :href="member.vaUrl" target="_blank" rel="noreferrer"
                    class="absolute -top-1 right-0 items-center gap-1 font-smono text-[10px] text-am-cyan hover:text-am-text"
                    @click.stop>
                    <Icon name="lucide:external-link" class="text-[9px]" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </article>
    </div>

    <div v-if="hasMore" class="mt-3.5 flex justify-center">
      <button type="button" :class="moreBtn" @click="expanded = !expanded">
        {{ expanded ? 'Show less' : `Show all ${cast.length}` }}
      </button>
    </div>
  </DetailSection>
</template>
