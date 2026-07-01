<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { GENRE_CHIPS } from '#shared/anime'
import { useAnimeListStore } from '~/stores/anime/list'

const genres = [...GENRE_CHIPS]
const animeList = useAnimeListStore()

try {
  await animeList.fetchList()
} catch {
  // The store exposes the error state; the page keeps rendering its empty state.
}

const { query, data, cards, loading, error, isFallback } = storeToRefs(animeList)
const selected = computed(() => query.value.genre)
const sortDir = computed(() => query.value.dir)
const page = computed(() => query.value.page)

async function selectGenre(g: string) {
  try {
    await animeList.setGenre(g)
  } catch {
    // Error state is rendered by the template.
  }
}
async function toggleSort() {
  try {
    await animeList.toggleSort()
  } catch {
    // Error state is rendered by the template.
  }
}
async function onPageChange(p: number) {
  try {
    await animeList.setPage(p)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  } catch {
    // Error state is rendered by the template.
  }
}

useHead({ title: 'Animeter — anime ratings, by genre' })
</script>

<template>
  <div>
    <GenreChips
      :genres="genres"
      :selected="selected"
      :sort-dir="sortDir"
      @select="selectGenre"
      @toggle-sort="toggleSort"
    />

    <div class="mb-[18px] mt-[22px] flex items-baseline justify-between font-grotesk">
      <div class="text-[18px] font-bold">
        Top Rated · <span class="text-am-cyan">{{ selected }}</span>
      </div>
      <span class="font-smono text-[12px] text-am-text3">
        <template v-if="loading"><Icon name="lucide:loader-circle" class="mr-1 animate-spin" />loading…</template>
        <template v-else>hover a card <Icon name="lucide:chevron-down" /> · {{ (data?.total ?? cards.length).toLocaleString('en-US') }} results</template>
      </span>
    </div>

    <FallbackNotice v-if="isFallback" boxed />

    <div v-if="loading && !cards.length" class="grid grid-cols-3 gap-[18px] max-[860px]:grid-cols-2 max-[540px]:grid-cols-1">
      <div
        v-for="n in 6"
        :key="n"
        class="aspect-[3/4] animate-amShimmer rounded-xl bg-[linear-gradient(100deg,oklch(0.22_0.03_288)_30%,oklch(0.27_0.04_288)_50%,oklch(0.22_0.03_288)_70%)] bg-[length:200%_100%]"
      />
    </div>
    <div v-else-if="cards.length">
      <div class="grid grid-cols-3 gap-[18px] max-[860px]:grid-cols-2 max-[540px]:grid-cols-1">
        <AnimeCard v-for="card in cards" :key="card.id" :card="card" />
      </div>
      <Pagination
        :page="data?.page ?? page"
        :per-page="data?.perPage ?? 12"
        :total="data?.total ?? 0"
        :last-page="data?.lastPage ?? 1"
        :has-next-page="data?.hasNextPage"
        @change="onPageChange"
      />
    </div>
    <div v-else class="flex flex-col items-center gap-2.5 py-[60px] text-center font-smono text-[13px] text-am-text3">
      <template v-if="error">
        <Icon name="lucide:cloud-off" class="text-[28px] text-am-amber" />
        <span>Couldn't load titles right now.</span>
      </template>
      <template v-else>
        <Icon name="lucide:search-x" class="text-[28px]" />
        <span>No titles in <strong>{{ selected }}</strong> yet — try another genre.</span>
      </template>
    </div>
  </div>
</template>
