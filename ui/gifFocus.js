import { useEffect, useState } from 'react'

// One GIF plays at a time across Social: the one somebody started, until it
// leaves the screen, or else the KLIPY GIF nearest the middle of its list, once
// at least half of it shows. Every other GIF holds a still frame.
const gifs = new Map()
let playing = null
let started = null
let frame = 0
let observer = null

// Looked up each time: a list starts scrolling only once it outgrows its pane.
function scrollerOf(element) {
  for (let parent = element.parentElement; parent; parent = parent.parentElement) {
    if (parent.scrollHeight > parent.clientHeight
      && /auto|scroll/.test(getComputedStyle(parent).overflowY)) return parent
  }
  return document.scrollingElement
}

// The part of the screen the list occupies, and the height being looked at:
// its middle, sliding to an end as the list reaches that end, so the first and
// the newest GIF get their turn too.
function viewOf(scroller) {
  const page = scroller === document.scrollingElement
  const rect = page ? { top: 0, bottom: window.innerHeight } : scroller.getBoundingClientRect()
  const top = Math.max(rect.top, 0)
  const bottom = Math.min(rect.bottom, window.innerHeight)
  const half = (bottom - top) / 2
  const above = scroller.scrollTop
  const below = scroller.scrollHeight - scroller.clientHeight - above
  const line = top + half - Math.max(0, half - above) + Math.max(0, half - below)
  return { top, bottom, line }
}

function shownShare(rect, view) {
  const width = Math.min(rect.right, window.innerWidth) - Math.max(rect.left, 0)
  const height = Math.min(rect.bottom, view.bottom) - Math.max(rect.top, view.top)
  if (width <= 0 || height <= 0) return 0
  // A GIF taller than the list can never show half of itself.
  return (width * height) / (rect.width * Math.min(rect.height, view.bottom - view.top))
}

function choose() {
  frame = 0
  if (started && !shownShare(started.getBoundingClientRect(), viewOf(scrollerOf(started)))) {
    gifs.get(started)?.(false)
    started = null
  }
  let next = started
  let nearest = Infinity
  for (const element of started ? [] : gifs.keys()) {
    const view = viewOf(scrollerOf(element))
    const rect = element.getBoundingClientRect()
    if (shownShare(rect, view) < 0.5) continue
    const distance = Math.abs((rect.top + rect.bottom) / 2 - view.line)
    if (distance < nearest) { next = element; nearest = distance }
  }
  if (next === playing) return
  gifs.get(playing)?.(false)
  playing = next
  gifs.get(playing)?.(true)
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(choose)
}

function watch(element, onChange, startNow = false) {
  if (!gifs.size) {
    // Capture sees every scrolling list; the observer also catches layout
    // shifts and panes that appear without a scroll.
    document.addEventListener('scroll', schedule, { capture: true, passive: true })
    window.addEventListener('resize', schedule)
    observer = new IntersectionObserver(schedule, { threshold: [0, 0.5, 1] })
  }
  gifs.set(element, onChange)
  if (startNow) {
    gifs.get(started)?.(false)
    started = element
  }
  observer.observe(element)
  schedule()
  return () => {
    gifs.delete(element)
    observer.unobserve(element)
    if (playing === element) playing = null
    if (started === element) started = null
    if (gifs.size) { schedule(); return }
    document.removeEventListener('scroll', schedule, { capture: true })
    window.removeEventListener('resize', schedule)
    observer.disconnect()
    cancelAnimationFrame(frame)
    frame = 0
  }
}

export function useGifInFocus(elementRef, enabled = true) {
  const [inFocus, setInFocus] = useState(false)
  useEffect(() => {
    if (!enabled || !elementRef.current || typeof IntersectionObserver === 'undefined') return undefined
    const stop = watch(elementRef.current, setInFocus)
    return () => { stop(); setInFocus(false) }
  }, [enabled])
  return inFocus
}

// A GIF that waits for a tap. It stops when another one starts or once it has
// scrolled out of view.
export function useGifOnTap(elementRef) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    if (!on) return undefined
    return watch(elementRef.current, (inFocus) => { if (!inFocus) setOn(false) }, true)
  }, [on])
  return [on, setOn]
}
