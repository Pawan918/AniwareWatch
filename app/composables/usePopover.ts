import { onBeforeUnmount, onMounted, ref } from 'vue'

// Minimal popover state shared by the library menus: open/close/toggle plus
// click-outside and Escape dismissal. Attach `containerRef` to the element
// that wraps BOTH the trigger and the panel.
export function usePopover() {
  const open = ref(false)
  const containerRef = ref<HTMLElement | null>(null)

  function toggle() {
    open.value = !open.value
  }
  function close() {
    open.value = false
  }

  function onDocumentClick(e: MouseEvent) {
    if (open.value && containerRef.value && !containerRef.value.contains(e.target as Node)) close()
  }
  function onKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') close()
  }

  onMounted(() => {
    document.addEventListener('click', onDocumentClick, true)
    document.addEventListener('keydown', onKeydown)
  })
  onBeforeUnmount(() => {
    document.removeEventListener('click', onDocumentClick, true)
    document.removeEventListener('keydown', onKeydown)
  })

  return { open, toggle, close, containerRef }
}
