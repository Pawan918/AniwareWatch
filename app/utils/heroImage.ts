// Size each hero source to its own native resolution so IPX never upscales
// (AniList serves fixed sizes: banner ~1900w, cover extraLarge ~460w). Pair with
// densities="1x" on the <NuxtImg> so the 2x srcset never requests an over-spec
// size that degrades. Prefers the wide banner, falls back to the portrait cover.
export function heroImageSource(
  banner?: string | null,
  cover?: string | null
): { src: string; width: number; height: number | undefined } | null {
  if (banner) return { src: banner, width: 1900, height: undefined }
  if (cover) return { src: cover, width: 460, height: 613 }
  return null
}
