<script setup lang="ts">
import type { WatchEpisodeDiscussion } from '#shared/anime'

defineProps<{
  discussion: WatchEpisodeDiscussion | null
  pending: boolean
  episodeNumber: number
  // MyAnimeList episode URL — fallback "discuss" link when no thread exists yet.
  episodeUrl: string | null
}>()
</script>

<template>
  <!-- Comments card -->
  <BaseCard as="article" radius="card" shadow class="relative overflow-hidden p-5">
    <Icon name="lucide:message-square" class="pointer-events-none absolute -right-4 -top-4 text-[100px] text-[oklch(0.78_0.18_350/0.06)]" />
    <div class="relative">
      <BaseSectionHeader
        icon="lucide:messages-square"
        icon-color="magenta2"
        title="Discussion"
        subtitle="From MyAnimeList forums"
        :spaced="false"
        class="mb-4"
      />

      <div v-if="pending" class="space-y-3">
        <BaseSkeleton class="h-14" />
        <BaseSkeleton class="h-10" />
      </div>

      <template v-else-if="discussion">
        <div class="flex items-end gap-2">
          <span class="text-[36px] font-bold leading-none text-am-magenta2">{{ discussion.comments }}</span>
          <span class="pb-1 font-smono text-[10px] uppercase tracking-wide text-am-text3">comments</span>
        </div>

        <div class="mt-4 rounded-xl bg-am-inset p-4">
          <h3 class="text-[13px] font-bold leading-5">{{ discussion.title }}</h3>
          <p class="mt-1.5 font-smono text-[10px] leading-5 text-am-text3">
            Started by {{ discussion.authorUsername || 'a MyAnimeList user' }}
            <template v-if="discussion.dateLabel"> · {{ discussion.dateLabel }}</template>
          </p>
          <p v-if="discussion.lastComment?.authorUsername" class="mt-1 font-smono text-[10px] leading-5 text-am-text2">
            Latest: {{ discussion.lastComment.authorUsername }}
            <template v-if="discussion.lastComment.dateLabel"> · {{ discussion.lastComment.dateLabel }}</template>
          </p>
        </div>

        <a
          :href="discussion.url"
          target="_blank"
          rel="noopener noreferrer"
          class="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-am-magenta2 bg-[oklch(0.78_0.18_350/0.1)] py-2.5 font-smono text-[10px] text-am-magenta2 transition-colors hover:bg-[oklch(0.78_0.18_350/0.18)] hover:text-am-text"
        >
          Read discussion on MyAnimeList <Icon name="lucide:external-link" />
        </a>
      </template>

      <BaseEmptyState v-else class="py-6">
        <template #icon>
          <div class="flex h-12 w-12 items-center justify-center rounded-full bg-[oklch(0.78_0.18_350/0.12)]">
            <Icon name="lucide:message-square-dashed" class="text-[22px] text-am-magenta2" />
          </div>
        </template>
        No MyAnimeList discussion thread<br />for episode {{ episodeNumber }} yet.
        <template #actions>
          <a
            v-if="episodeUrl"
            :href="episodeUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1.5 font-smono text-[10px] text-am-magenta2 transition-colors hover:text-am-text"
          >
            Discuss on MyAnimeList <Icon name="lucide:external-link" />
          </a>
        </template>
      </BaseEmptyState>
    </div>
  </BaseCard>
</template>
