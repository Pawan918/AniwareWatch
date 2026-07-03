<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'
import type { WatchLanguage } from '#shared/anime'

const props = defineProps<{
  embedUrl: string
  // Watch-source fetch still in flight.
  pending: boolean
  // Fetch failed or the source returned no embed URL.
  unavailable: boolean
  unavailableMessage: string
  title: string
  // Selected episode number (null while the source is still resolving).
  episodeNumber: number | null
  language: WatchLanguage
  languageRoute: (language: WatchLanguage) => RouteLocationRaw
  // Source metadata shown next to the controls (was in WatchHeader).
  provider: string | null
  server: string | null
}>()

const languageOptions: WatchLanguage[] = ['sub', 'dub']

const iframeLoading = ref(true)
const playerError = ref('')

function parsePlayerMessage(value: unknown): Record<string, unknown> | null {
  if (typeof value === 'string') {
    try {
      value = JSON.parse(value)
    } catch {
      return null
    }
  }
  return value && typeof value === 'object' ? value as Record<string, unknown> : null
}

// MegaPlay posts playback events to the parent window; only trust its own origin.
function onPlayerMessage(event: MessageEvent) {
  if (!props.embedUrl) return

  let expectedOrigin = ''
  try {
    expectedOrigin = new URL(props.embedUrl).origin
  } catch {
    return
  }
  if (event.origin !== expectedOrigin) return

  const message = parsePlayerMessage(event.data)
  if (message?.event === 'error') {
    playerError.value = 'MegaPlay reported a playback error for this episode.'
  }
}

function onIframeError() {
  iframeLoading.value = false
  playerError.value = 'Could not load the MegaPlay player.'
}

watch(() => props.embedUrl, () => {
  iframeLoading.value = true
  playerError.value = ''
})

onMounted(() => window.addEventListener('message', onPlayerMessage))
onBeforeUnmount(() => window.removeEventListener('message', onPlayerMessage))
</script>

<template>
  <!-- Video player + language toggle -->
  <section class="flex min-w-0 flex-col gap-3">
    <div
      class="overflow-hidden rounded-card border border-am-line bg-black transition-shadow duration-500"
      :class="!iframeLoading && embedUrl ? 'shadow-pop' : 'shadow-card'"
    >
      <ClientOnly>
        <div class="relative aspect-video bg-black">
          <iframe
            v-if="embedUrl"
            :key="embedUrl"
            :src="embedUrl"
            title="MegaPlay anime player"
            class="h-full w-full border-0 bg-black"
            allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
            referrerpolicy="strict-origin-when-cross-origin"
            allowfullscreen
            @load="iframeLoading = false"
            @error="onIframeError"
          />

          <div
            v-if="pending || (embedUrl && iframeLoading)"
            class="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-am-player"
          >
            <Icon name="lucide:loader-circle" class="animate-spin text-[40px] text-am-cyan" />
            <div class="text-center">
              <div class="text-[15px] font-bold">{{ title }}</div>
              <div class="mt-1 font-smono text-[11px] text-am-text3">
                {{ episodeNumber != null ? `Episode ${episodeNumber}` : 'Fetching episode source…' }}
              </div>
            </div>
          </div>

          <BaseEmptyState v-else-if="unavailable" fill title="Episode source unavailable">
            <template #icon>
              <div class="flex h-14 w-14 items-center justify-center rounded-full bg-[oklch(0.82_0.12_70/0.14)]">
                <Icon name="lucide:radio-tower" class="text-[28px] text-am-amber" />
              </div>
            </template>
            {{ unavailableMessage }}
          </BaseEmptyState>
        </div>

        <template #fallback>
          <BaseSkeleton tone="player" rounded="none" class="aspect-video" />
        </template>
      </ClientOnly>
    </div>

    <!-- Language toggle + source meta + player error -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex gap-2" aria-label="Audio language">
        <BaseToggleButton
          v-for="option in languageOptions"
          :key="option"
          :to="languageRoute(option)"
          :active="language === option"
          shape="pill"
          variant="tile"
          class="min-h-[38px] px-4 py-1.5 font-smono text-[11px] uppercase max-[640px]:min-h-11"
        >
          <Icon name="lucide:languages" class="text-[12px]" />{{ option }}
        </BaseToggleButton>
      </div>
      <div
        v-if="provider || server"
        class="flex items-center gap-2 font-smono text-[10px] uppercase tracking-[1px] text-am-text3"
      >
        <span v-if="provider" class="inline-flex items-center gap-1"><Icon name="lucide:radio" class="text-[11px]" />{{ provider }}</span>
        <span v-if="provider && server" class="text-am-cyan">·</span>
        <span v-if="server" class="inline-flex items-center gap-1"><Icon name="lucide:languages" class="text-[11px]" />{{ server }}</span>
      </div>
    </div>
    <p v-if="playerError" class="font-smono text-[11px] text-am-amber">{{ playerError }}</p>
  </section>
</template>
