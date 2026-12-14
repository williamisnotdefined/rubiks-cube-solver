import { render, screen } from '@testing-library/react'
import { useRef } from 'react'
import { describe, expect, it } from 'vitest'
import { RouteRevealProvider } from '../RouteRevealProvider'
import {
  pageRevealMaxBlocks,
  pageRevealStaggerMs,
  usePageContentReveal,
} from '../usePageContentReveal'

function RevealScope({ blockCount = pageRevealMaxBlocks }: { blockCount?: number }) {
  const scopeRef = useRef<HTMLDivElement>(null)
  usePageContentReveal(scopeRef)

  return (
    <div data-testid='scope' ref={scopeRef}>
      {Array.from({ length: blockCount }, (_, index) => (
        <div data-page-reveal='true' data-testid={`block-${index}`} key={index} />
      ))}
    </div>
  )
}

function delayOf(testId: string): string {
  return screen.getByTestId(testId).style.getPropertyValue('--page-reveal-delay')
}

describe('usePageContentReveal', () => {
  it('stagger-offsets every reveal block once the route starts revealing', () => {
    render(
      <RouteRevealProvider phase='revealing'>
        <RevealScope />
      </RouteRevealProvider>,
    )

    expect(delayOf('block-0')).toBe('0ms')
    expect(delayOf('block-1')).toBe(`${pageRevealStaggerMs}ms`)
    expect(delayOf('block-2')).toBe(`${pageRevealStaggerMs * 2}ms`)
  })

  it('does not assign stagger offsets while the route is still covered', () => {
    const { rerender } = render(
      <RouteRevealProvider phase='covering'>
        <RevealScope blockCount={3} />
      </RouteRevealProvider>,
    )

    expect(delayOf('block-0')).toBe('')

    rerender(
      <RouteRevealProvider phase='waiting'>
        <RevealScope blockCount={3} />
      </RouteRevealProvider>,
    )

    expect(delayOf('block-0')).toBe('')

    rerender(
      <RouteRevealProvider phase='revealing'>
        <RevealScope blockCount={3} />
      </RouteRevealProvider>,
    )

    expect(delayOf('block-0')).toBe('0ms')
  })

  it('caps the stagger to the first pageRevealMaxBlocks blocks', () => {
    render(
      <RouteRevealProvider phase='revealing'>
        <RevealScope blockCount={12} />
      </RouteRevealProvider>,
    )

    expect(delayOf('block-7')).toBe(`${pageRevealStaggerMs * 7}ms`)
    expect(delayOf('block-8')).toBe('')
  })
})
