export const motionSettings = ['auto', 'reduce', 'normal'] as const
export type MotionSetting = typeof motionSettings[number]

export interface RuntimeCapabilities {
  abortSignalAny: boolean
  abortSignalTimeout: boolean
  intersectionObserver: boolean
  elementAnimate: boolean
  matchMedia: boolean
  performanceEntryTypes: string[]
}

export interface DeviceSignals {
  hardwareConcurrency: number | null
  deviceMemory: number | null
  saveData: boolean
  effectiveType: string | null
}

interface RuntimeScope {
  AbortSignal?: { any?: unknown; timeout?: unknown }
  IntersectionObserver?: unknown
  Element?: { prototype?: { animate?: unknown } }
  matchMedia?: unknown
  PerformanceObserver?: { supportedEntryTypes?: unknown }
  navigator?: {
    hardwareConcurrency?: unknown
    deviceMemory?: unknown
    connection?: { saveData?: unknown; effectiveType?: unknown }
  }
}

const globalScope = () => globalThis as unknown as RuntimeScope
const speedInsightsEntryTypes = ['largest-contentful-paint', 'first-input', 'layout-shift', 'navigation', 'paint']

/** Funzioni realmente disponibili nel browser, senza dipendere dal nome o dalla versione. */
export function detectCapabilities(scope: RuntimeScope = globalScope()): RuntimeCapabilities {
  const entryTypes = scope.PerformanceObserver?.supportedEntryTypes
  return {
    abortSignalAny: typeof scope.AbortSignal?.any === 'function',
    abortSignalTimeout: typeof scope.AbortSignal?.timeout === 'function',
    intersectionObserver: typeof scope.IntersectionObserver === 'function',
    elementAnimate: typeof scope.Element?.prototype?.animate === 'function',
    matchMedia: typeof scope.matchMedia === 'function',
    performanceEntryTypes: Array.isArray(entryTypes) ? entryTypes.filter((value): value is string => typeof value === 'string') : [],
  }
}

export function readDeviceSignals(scope: RuntimeScope = globalScope()): DeviceSignals {
  const navigator = scope.navigator
  const cores = navigator?.hardwareConcurrency
  const memory = navigator?.deviceMemory
  const connection = navigator?.connection
  return {
    hardwareConcurrency: typeof cores === 'number' && Number.isFinite(cores) && cores > 0 ? cores : null,
    deviceMemory: typeof memory === 'number' && Number.isFinite(memory) && memory > 0 ? memory : null,
    saveData: connection?.saveData === true,
    effectiveType: typeof connection?.effectiveType === 'string' ? connection.effectiveType : null,
  }
}

export function readSystemReducedMotion(scope: RuntimeScope = globalScope()): boolean {
  if (typeof scope.matchMedia !== 'function') return true
  return Boolean(scope.matchMedia('(prefers-reduced-motion: reduce)').matches)
}

/** Segnali conservativi: un PC lento, una rete lenta o il risparmio dati riducono le animazioni. */
export function isLimitedDevice(signals: DeviceSignals): boolean {
  return signals.saveData
    || signals.effectiveType === 'slow-2g' || signals.effectiveType === '2g'
    || (signals.hardwareConcurrency !== null && signals.hardwareConcurrency <= 2)
    || (signals.deviceMemory !== null && signals.deviceMemory <= 2)
}

export function shouldReduceMotion(
  setting: MotionSetting,
  systemReduced: boolean,
  capabilities: RuntimeCapabilities,
  signals: DeviceSignals,
): boolean {
  if (setting === 'reduce') return true
  if (setting === 'normal') return false
  return systemReduced || !capabilities.elementAnimate || !capabilities.matchMedia || isLimitedDevice(signals)
}

export function runtimeMotionInput(scope: RuntimeScope = globalScope()) {
  return {
    systemReduced: readSystemReducedMotion(scope),
    capabilities: detectCapabilities(scope),
    signals: readDeviceSignals(scope),
  }
}

/** Speed Insights misura le prestazioni: sugli ambienti senza i tipi richiesti non viene caricato. */
export function supportsSpeedInsights(capabilities: RuntimeCapabilities = detectCapabilities()): boolean {
  return speedInsightsEntryTypes.every(type => capabilities.performanceEntryTypes.includes(type))
}

/** Avvisa quando cambiano preferenza del sistema, risparmio dati o tipo di connessione. */
export function subscribeRuntimeConditions(listener: () => void, scope: RuntimeScope = globalScope()): () => void {
  const cleanups: (() => void)[] = []
  if (typeof scope.matchMedia === 'function') {
    const media = scope.matchMedia('(prefers-reduced-motion: reduce)')
    if (typeof media.addEventListener === 'function') {
      media.addEventListener('change', listener)
      cleanups.push(() => media.removeEventListener('change', listener))
    }
  }
  const connection = scope.navigator?.connection
  if (connection && typeof (connection as { addEventListener?: unknown }).addEventListener === 'function') {
    const target = connection as unknown as { addEventListener: (type: string, callback: () => void) => void; removeEventListener: (type: string, callback: () => void) => void }
    target.addEventListener('change', listener)
    cleanups.push(() => target.removeEventListener('change', listener))
  }
  const browserWindow = (globalThis as { window?: { addEventListener?: unknown; removeEventListener?: unknown } }).window
  if (browserWindow && typeof browserWindow.addEventListener === 'function' && typeof browserWindow.removeEventListener === 'function') {
    const target = browserWindow as { addEventListener: (type: string, callback: () => void) => void; removeEventListener: (type: string, callback: () => void) => void }
    target.addEventListener('online', listener)
    cleanups.push(() => target.removeEventListener('online', listener))
  }
  return () => cleanups.forEach(cleanup => cleanup())
}
