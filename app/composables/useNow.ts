import { onMounted, onUnmounted, readonly, ref, type Ref } from 'vue'

// Reactive clock for countdown / "aired Xh ago" labels: computeds that read
// `now.value` re-evaluate every tick instead of freezing at first render. The
// interval only runs client-side; SSR consumers render skeleton fallbacks anyway.
export function useNow(intervalMs = 30_000): Readonly<Ref<number>> {
  const now = ref(Date.now())

  if (import.meta.client) {
    let id: ReturnType<typeof setInterval> | undefined
    onMounted(() => {
      now.value = Date.now()
      id = setInterval(() => { now.value = Date.now() }, intervalMs)
    })
    onUnmounted(() => clearInterval(id))
  }

  return readonly(now)
}
