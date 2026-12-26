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
// the newest GIF get their turn too. A list that scrolls less than its own
// height slides the whole way in that shorter distance.
function viewOf(scroller) {
  const page = scroller === document.scrollingElement
  const rect = page ? { top: 0, bottom: window.innerHeight } : scroller.getBoundingClientRect()
  const top = Math.max(rect.top, 0)
  const bottom = Math.min(rect.bottom, window.innerHeight)
  const half = (bottom - top) / 2
  const range = scroller.scrollHeight - scroller.clientHeight
  const pace = range > 0 ? Math.max(1, (bottom - top) / range) : 1
  const above = scroller.scrollTop * pace
  const below = range * pace - above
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

function stop(element) {
  gifs.get(element)?.(false)
  if (playing === element) playing = null
}

function choose() {
  frame = 0
  if (started && !shownShare(started.getBoundingClientRect(), viewOf(scrollerOf(started)))) {
    stop(started)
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
  stop(playing)
  playing = next
  gifs.get(playing)?.(true)
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(choose)
}

// Somebody chose this GIF, so it plays wherever it sits in its list.
export function startGif(element) {
  if (started !== element) stop(started)
  started = element
  schedule()
}

function watch(element, onChange) {
  if (!gifs.size) {
    // Capture sees every scrolling list; the observer also catches layout
    // shifts and panes that appear without a scroll.
    document.addEventListener('scroll', schedule, { capture: true, passive: true })
    window.addEventListener('resize', schedule)
    observer = new IntersectionObserver(schedule, { threshold: [0, 0.5, 1] })
  }
  gifs.set(element, onChange)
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
    const unwatch = watch(elementRef.current, setInFocus)
    return () => { unwatch(); setInFocus(false) }
  }, [enabled])
  return inFocus
}

// A GIF that waits for a tap. It stops when another one starts or once it has
// scrolled out of view.
export function useGifOnTap(elementRef) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    if (!on) return undefined
    const unwatch = watch(elementRef.current, (inFocus) => { if (!inFocus) setOn(false) })
    startGif(elementRef.current)
    return unwatch
  }, [on])
  return [on, setOn]
}
