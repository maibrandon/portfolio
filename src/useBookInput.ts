import { useLayoutEffect, useRef } from 'react'

// Safari can retain :hover and :focus-visible after a touch page turn.
// Track keyboard focus separately from real hover on hybrid devices.
export function useBookInput() {
  const book = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const article = book.current!
    function pointer(event: PointerEvent) {
      article.dataset.input = event.pointerType
      article.removeAttribute('data-keyboard')
    }
    function hover(event: PointerEvent) {
      if (event.pointerType === 'mouse' && article.dataset.input !== 'mouse')
        article.dataset.input = 'mouse'
    }
    function keyboard() {
      article.dataset.keyboard = ''
    }
    window.addEventListener('pointerdown', pointer, true)
    window.addEventListener('keydown', keyboard, true)
    article.addEventListener('pointermove', hover)
    return () => {
      window.removeEventListener('pointerdown', pointer, true)
      window.removeEventListener('keydown', keyboard, true)
      article.removeEventListener('pointermove', hover)
    }
  }, [])
  return book
}
