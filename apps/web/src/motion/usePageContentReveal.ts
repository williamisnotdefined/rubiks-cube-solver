import { useContext, useEffect, type RefObject } from 'react'
import { RouteRevealContext, useRouteTitleReveal } from './routeReveal'

export const pageRevealStaggerMs = 60
export const pageRevealMaxBlocks = 8

/**
 * Marks every `[data-page-reveal]` block under `scopeRef` with its stagger
 * index once the route transition reaches the revealing phase. The CSS in
 * `index.css` owns the motion, so the blocks stay visible without JS.
 */
export function usePageContentReveal(scopeRef: RefObject<HTMLElement | null>): void {
  const enabled = useRouteTitleReveal()
  const phase = useContext(RouteRevealContext)

  useEffect(() => {
    const scope = scopeRef.current

    if (scope === null) {
      return
    }

    const blocks = Array.from(scope.querySelectorAll<HTMLElement>('[data-page-reveal]')).slice(
      0,
      pageRevealMaxBlocks,
    )

    if (!enabled || phase !== 'revealing') {
      for (const block of blocks) {
        block.style.removeProperty('--page-reveal-delay')
      }

      return
    }

    for (const [index, block] of blocks.entries()) {
      block.style.setProperty('--page-reveal-delay', `${index * pageRevealStaggerMs}ms`)
    }
  }, [enabled, phase, scopeRef])
}
