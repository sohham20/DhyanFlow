import { useEffect, useRef, useState } from 'react'

/**
 * Lightweight IntersectionObserver wrapper for gentle section scroll reveals.
 * Immediately marks sections visible if IntersectionObserver is unavailable
 * or if the user prefers reduced motion (handled via CSS too).
 */
export function RevealSection({ children, className = '', delayMs = 0 }) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(
    () =>
      typeof window === 'undefined' ||
      typeof IntersectionObserver === 'undefined'
  )

  useEffect(() => {
    const node = ref.current
    if (!node || visible) return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true)
            observer.disconnect()
            break
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [visible])

  return (
    <div
      ref={ref}
      data-visible={visible ? 'true' : 'false'}
      className={`stats-reveal ${className}`}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
    >
      {children}
    </div>
  )
}
