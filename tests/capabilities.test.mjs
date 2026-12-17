import assert from 'node:assert/strict'
import test from 'node:test'
import { detectCapabilities, isLimitedDevice, readDeviceSignals, shouldReduceMotion, supportsSpeedInsights } from '../src/capabilities.ts'
import { createRequestSignal, readPage } from '../src/weather.ts'

const strongDevice = { hardwareConcurrency: 8, deviceMemory: 8, saveData: false, effectiveType: '4g' }
const capability = (overrides = {}) => ({
  abortSignalAny: true, abortSignalTimeout: true, intersectionObserver: true, elementAnimate: true,
  matchMedia: true, performanceEntryTypes: ['largest-contentful-paint', 'first-input', 'layout-shift', 'navigation', 'paint'], ...overrides,
})

test('capacità: rileva le API mancanti senza usare il nome del browser', () => {
  const oldBrowser = detectCapabilities({ ABORT: undefined, AbortSignal: {}, Element: { prototype: {} }, matchMedia: undefined, PerformanceObserver: { supportedEntryTypes: ['navigation', 'paint'] } })
  assert.equal(oldBrowser.abortSignalAny, false)
  assert.equal(oldBrowser.abortSignalTimeout, false)
  assert.equal(oldBrowser.intersectionObserver, false)
  assert.equal(oldBrowser.elementAnimate, false)
  assert.equal(oldBrowser.matchMedia, false)
  assert.deepEqual(oldBrowser.performanceEntryTypes, ['navigation', 'paint'])
  const current = detectCapabilities({ AbortSignal: { any() {}, timeout() {} }, IntersectionObserver() {}, Element: { prototype: { animate() {} } }, matchMedia() {}, PerformanceObserver: { supportedEntryTypes: ['navigation'] } })
  assert.equal(current.abortSignalAny, true)
  assert.equal(current.elementAnimate, true)
})

test('dispositivo debole e browser senza animazioni riducono automaticamente il movimento', () => {
  const caps = capability()
  assert.equal(shouldReduceMotion('auto', false, caps, strongDevice), false)
  assert.equal(shouldReduceMotion('auto', true, caps, strongDevice), true)
  assert.equal(shouldReduceMotion('auto', false, capability({ elementAnimate: false }), strongDevice), true)
  assert.equal(shouldReduceMotion('auto', false, capability({ matchMedia: false }), strongDevice), true)
  assert.equal(shouldReduceMotion('auto', false, caps, { ...strongDevice, hardwareConcurrency: 2 }), true)
  assert.equal(shouldReduceMotion('auto', false, caps, { ...strongDevice, deviceMemory: 2 }), true)
  assert.equal(shouldReduceMotion('auto', false, caps, { ...strongDevice, saveData: true }), true)
  assert.equal(shouldReduceMotion('auto', false, caps, { ...strongDevice, effectiveType: '2g' }), true)
  assert.equal(shouldReduceMotion('reduce', false, caps, strongDevice), true)
  assert.equal(shouldReduceMotion('normal', true, capability({ elementAnimate: false }), { ...strongDevice, saveData: true }), false)
  assert.equal(isLimitedDevice({ hardwareConcurrency: null, deviceMemory: null, saveData: false, effectiveType: '4g' }), false)
  assert.deepEqual(readDeviceSignals({ navigator: { hardwareConcurrency: 4, deviceMemory: 4, connection: { saveData: false, effectiveType: '4g' } } }), { ...strongDevice, hardwareConcurrency: 4, deviceMemory: 4 })
})

test('Speed Insights viene saltato se mancano i tipi di prestazione richiesti', () => {
  assert.equal(supportsSpeedInsights(capability()), true)
  assert.equal(supportsSpeedInsights(capability({ performanceEntryTypes: ['navigation', 'paint'] })), false)
  assert.equal(supportsSpeedInsights(capability({ performanceEntryTypes: [] })), false)
})

test('richiesta misurazioni: scadenza, annullamento del chiamante e pulizia', async () => {
  const expired = createRequestSignal(new AbortController().signal, 15)
  await new Promise(resolve => setTimeout(resolve, 40))
  assert.equal(expired.signal.aborted, true)
  expired.cleanup()

  const parent = new AbortController()
  const cancelled = createRequestSignal(parent.signal, 5000)
  parent.abort()
  assert.equal(cancelled.signal.aborted, true)
  cancelled.cleanup()

  const alreadyAborted = new AbortController()
  alreadyAborted.abort()
  const immediate = createRequestSignal(alreadyAborted.signal, 5000)
  assert.equal(immediate.signal.aborted, true)
  immediate.cleanup()
})

test('lettura misure senza AbortSignal.any e AbortSignal.timeout del browser', async () => {
  const originalAny = AbortSignal.any
  const originalTimeout = AbortSignal.timeout
  const sample = {
    acquisition_kind: 'live', ingestion_id: '00000000-0000-4000-8000-000000000001',
    temperature_c: 19, humidity_pct: 60, pressure_hpa: 1015,
    captured_at: '2026-10-27T10:00:00.000Z', measured_at: '2026-10-27T10:00:00.000Z', received_at: '2026-10-27T10:01:00.000Z', quality_flags: [],
  }
  AbortSignal.any = undefined
  AbortSignal.timeout = undefined
  try {
    const result = await readPage(new URLSearchParams({ view: 'latest' }), new AbortController().signal, async (url, options) => {
      assert.match(url, /read-measurements\?view=latest$/)
      assert.ok(options.signal instanceof AbortSignal)
      return Response.json({ items: [sample], next_cursor: null, until: '2026-10-27T12:00:00.000Z', time_basis: 'captured_at' })
    })
    assert.equal(result.items[0].temperature_c, 19)
  } finally {
    AbortSignal.any = originalAny
    AbortSignal.timeout = originalTimeout
  }
})
