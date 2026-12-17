import type { AnimationPlaybackControls } from 'motion'
import { subscribeRuntimeConditions, runtimeMotionInput, shouldReduceMotion } from './capabilities.ts'
import { getPreferences, subscribePreferences } from './preferences.ts'

let installed = false
let reducedNow = false
const listeners = new Set<(reduced: boolean) => void>()

function calculateReducedMotion() {
  const input = runtimeMotionInput()
  return shouldReduceMotion(getPreferences().motion, input.systemReduced, input.capabilities, input.signals)
}

function applyMotionPreference() {
  const next = calculateReducedMotion()
  const documentTarget = (globalThis as { document?: { documentElement: { dataset: Record<string, string | undefined> } } }).document
  if (documentTarget) documentTarget.documentElement.dataset.reduceMotion = next ? 'true' : 'false'
  if (next === reducedNow) return
  reducedNow = next
  for (const listener of listeners) listener(next)
}

/** Installa una sola volta il controllo condiviso di preferenza, browser e dispositivo. */
export function installMotionPreference() {
  if (installed) return
  installed = true
  reducedNow = calculateReducedMotion()
  const documentTarget = (globalThis as { document?: { documentElement: { dataset: Record<string, string | undefined> } } }).document
  if (documentTarget) documentTarget.documentElement.dataset.reduceMotion = reducedNow ? 'true' : 'false'
  subscribePreferences(applyMotionPreference)
  subscribeRuntimeConditions(applyMotionPreference)
}

export function isMotionReduced() {
  installMotionPreference()
  return reducedNow
}

export function subscribeMotionReduced(listener: (reduced: boolean) => void) {
  installMotionPreference()
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

// Preparazione prima del paint; senza supporto o con movimento ridotto resta tutto visibile.
export function animateOnEntrance(element: Element, play: () => AnimationPlaybackControls[], restore?: () => void) {
  let animations: AnimationPlaybackControls[] = []
  let observer: IntersectionObserver | undefined
  const cancel = () => {
    animations.forEach(animation => animation.cancel())
    animations = []
    restore?.()
  }
  const show = () => element.removeAttribute('data-entrance-pending')
  const revealForFocus = () => {
    show()
    cancel()
    observer?.disconnect()
  }
  const onPreference = (reduced: boolean) => {
    if (reduced) {
      show()
      cancel()
      observer?.disconnect()
    }
  }
  if (!isMotionReduced() && 'IntersectionObserver' in window && 'animate' in Element.prototype) {
    element.setAttribute('data-entrance-pending', '')
    observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer?.disconnect()
        try {
          if (!isMotionReduced()) animations = play()
        } finally {
          show()
        }
      }
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' })
    observer.observe(element)
  }
  element.addEventListener('focusin', revealForFocus)
  const unsubscribe = subscribeMotionReduced(onPreference)
  return () => {
    show()
    observer?.disconnect()
    element.removeEventListener('focusin', revealForFocus)
    unsubscribe()
    cancel()
  }
}

export const entranceFrames = { opacity: [0, 1], transform: ['translateY(12px)', 'translateY(0px)'] }
export const entranceTiming = {
  duration: 0.42, ease: [0.22, 1, 0.36, 1] as const,
}
