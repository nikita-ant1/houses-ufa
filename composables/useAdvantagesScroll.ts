import type { Ref } from 'vue'

export function useAdvantagesScroll(selectedIndex: Ref<number>) {
  const viewport = ref<HTMLElement | null>(null)
  const currentIndex = ref(0)

  function scrollToItem(index: number, behavior: ScrollBehavior) {
    const section = viewport.value?.children[index] as HTMLElement | undefined
    if (section) viewport.value?.scrollTo({ top: section.offsetTop, behavior })
  }

  // The sections are direct children of the positioned scroll container.
  // offsetTop stays in its coordinate system during BaseModal's zoom animation.
  watch(
    [viewport, selectedIndex],
    ([element, index]) => {
      if (!element || index < 0) return
      currentIndex.value = index
      scrollToItem(index, 'auto')
      element.focus({ preventScroll: true })
    },
    { flush: 'post' }
  )

  function syncCurrentItem() {
    const element = viewport.value
    if (!element) return

    const marker = element.scrollTop + element.clientHeight * 0.35
    for (let i = element.children.length - 1; i >= 0; i--) {
      const section = element.children[i] as HTMLElement
      if (section.offsetTop <= marker) {
        currentIndex.value = i
        break
      }
    }
  }

  function goToItem(index: number) {
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
    scrollToItem(index, reduceMotion ? 'auto' : 'smooth')
  }

  return { viewport, currentIndex, syncCurrentItem, goToItem }
}
