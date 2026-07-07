<script setup lang="ts">
// Shared cover-image block: accent-color placeholder behind a NuxtImg, with a
// per-site fallback when there's no cover. Geometry, rounding, stripe/shadow and
// badge positioning stay at the call site (class attribute / default slot) — this
// component owns only the image + fallback recipe. Image sizing props are
// forwarded verbatim so existing IPX URLs don't change.
withDefaults(defineProps<{
  src?: string | null
  alt?: string
  color?: string | null
  width?: number | string
  height?: number | string
  quality?: number | string
  densities?: string
  loading?: 'lazy' | 'eager'
  imgClass?: string
  // art = image-off icon + COVER ART · icon = image-off icon only ·
  // text = "No cover" · none = bare placeholder
  fallback?: 'art' | 'icon' | 'text' | 'none'
}>(), { alt: '', loading: 'lazy', fallback: 'none' })
</script>

<template>
  <div class="relative" :style="{ background: color || undefined }">
    <NuxtImg
      v-if="src"
      :src="src"
      :alt="alt"
      :loading="loading"
      :width="width"
      :height="height"
      :quality="quality"
      :densities="densities"
      fit="cover"
      class="block h-full w-full object-cover"
      :class="imgClass"
    />
    <span
      v-else-if="fallback === 'art'"
      class="absolute inset-0 flex flex-col items-center justify-center gap-1.5 font-smono text-[10px] tracking-[2px] text-[oklch(0.66_0.03_285/0.6)]"
    ><Icon name="lucide:image-off" class="text-[20px]" />COVER ART</span>
    <span
      v-else-if="fallback === 'icon'"
      class="absolute inset-0 flex flex-col items-center justify-center gap-1.5 font-smono text-[10px] tracking-[2px] text-[oklch(0.66_0.03_285/0.6)]"
    ><Icon name="lucide:image-off" class="text-[18px]" /></span>
    <span
      v-else-if="fallback === 'text'"
      class="absolute inset-0 flex items-center justify-center font-smono text-[10px] text-am-text3"
    >No cover</span>

    <!-- Overlaid badges / fade bars position against this relative box. -->
    <slot />
  </div>
</template>
