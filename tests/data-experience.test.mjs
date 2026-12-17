import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { createChartLink, readChartLink, readRomeChartRange, romeDateTimeValue } from '../src/chart-links.ts'

const chartSource = readFileSync(new URL('../src/components/HistoryChart.tsx', import.meta.url), 'utf8')
const appSource = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8')

test('grafici ingrandibili con dialogo, Escape, focus e chiusura', () => {
  assert.match(chartSource, /createPortal\(<div className="chart-lightbox"/)
  assert.match(chartSource, /role=\{expanded \? 'dialog'/)
  assert.match(chartSource, /aria-modal=\{expanded \|\| undefined\}/)
  assert.match(chartSource, /event\.key === 'Escape'/)
  assert.match(chartSource, /openerRef\.current\?\.focus\(\)/)
  assert.match(chartSource, /document\.body\.style\.overflow = 'hidden'/)
  assert.match(chartSource, /setExpandedPeriod\(customRange \? 'custom' : showAverage \? period : 'auto'\)/)
  assert.match(chartSource, /role="group" aria-label=\{translate\('Grandezza'\)\}/)
  assert.match(chartSource, /role="group" aria-label=\{translate\('Periodo del grafico'\)\}/)
  assert.match(chartSource, /event\.target === event\.currentTarget/)
})

test('i grafici seguono le ultime misure e non esiste il confronto combinato', () => {
  const latest = appSource.indexOf('aria-labelledby="latest-title"')
  const history = appSource.indexOf('aria-labelledby="history-title"')
  const forecast = appSource.indexOf('<ForecastSection />')
  assert.ok(latest >= 0 && history > latest && forecast > history)
  assert.doesNotMatch(appSource, /CombinedChart|Le tre grandezze a confronto/)
})

test('cronologia: data esatta consultabile con feedback per le date assenti', () => {
  assert.match(appSource, /id="history-jump-date" type="date"/)
  assert.match(appSource, /days\.findIndex\(day => day\.key === key\)/)
  assert.match(appSource, /Nessuna misurazione registrata in questa data/)
})

test('condivisione: link conserva metrica, periodo e intervallo personalizzato valido', () => {
  const until = Date.parse('2026-10-27T12:00:00Z')
  const url = createChartLink('https://meteolivelli.vercel.app', '7g', 'humidity_pct')
  assert.match(url, /period=7g#chart-humidity_pct/)
  assert.deepEqual(readChartLink(new URL(url).search, until), { period: '7g', customRange: null })
  const customRange = { start: until - 3600000, end: until }
  const custom = createChartLink('https://meteolivelli.vercel.app', '30g', 'pressure_hpa', customRange)
  assert.equal(new URL(custom).hash, '#chart-pressure_hpa')
  assert.deepEqual(readChartLink(new URL(custom).search, until), { period: '30g', customRange })
  const average = createChartLink('https://meteolivelli.vercel.app', '30g', 'pressure_hpa', customRange, true)
  assert.deepEqual(readChartLink(new URL(average).search, until), { period: '30g', customRange, showAverage: true })
  assert.deepEqual(readChartLink('?period=custom&from=bad&to=bad', until), { period: 'auto', customRange: null })
})

test('intervallo personalizzato: Roma e ultimo minuto incluso', () => {
  const now = Date.parse('2026-12-17T10:00:00Z')
  const range = readRomeChartRange('2026-12-16T00:00', '2026-12-16T23:59', now)
  assert.equal(new Date(range.start).toISOString(), '2026-12-15T23:00:00.000Z')
  assert.equal(new Date(range.end).toISOString(), '2026-12-16T22:59:59.999Z')
  assert.equal(romeDateTimeValue(range.start), '2026-12-16T00:00')
  assert.equal(romeDateTimeValue(range.end), '2026-12-16T23:59')
  assert.equal(readRomeChartRange('2026-12-16T23:59', '2026-12-16T00:00', now), null)
  assert.equal(readRomeChartRange('2026-12-17T08:00', '2026-12-17T11:00', now + 30_000).end, now + 30_000)
})

test('intervallo personalizzato: giorni di 23 e 25 ore e orari del cambio', () => {
  const spring = Date.parse('2026-03-30T12:00:00Z')
  const autumn = Date.parse('2026-10-26T12:00:00Z')
  const short = readRomeChartRange('2026-03-29T00:00', '2026-03-29T23:59', spring)
  assert.equal(short.end - short.start + 1, 23 * 3600000)
  assert.equal(readRomeChartRange('2026-03-29T02:10', '2026-03-29T04:00', spring), null)
  const long = readRomeChartRange('2026-10-25T00:00', '2026-10-25T23:59', autumn)
  assert.equal(long.end - long.start + 1, 25 * 3600000)
  const repeated = readRomeChartRange('2026-10-25T02:10', '2026-10-25T02:20', autumn)
  assert.equal(new Date(repeated.start).toISOString(), '2026-10-25T00:10:00.000Z')
  assert.equal(new Date(repeated.end).toISOString(), '2026-10-25T01:20:59.999Z')
})
