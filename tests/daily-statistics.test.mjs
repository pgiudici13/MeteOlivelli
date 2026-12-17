import assert from 'node:assert/strict'
import test from 'node:test'
import { aggregatePeriod, collectDailyStatistics, collectRangeStatistics, monthExtremes, shiftCivilDay } from '../src/daily-statistics.ts'
import { readRomeChartRange } from '../src/chart-links.ts'
import { prepareChartWindow } from '../src/chart.ts'
import { displayMeasurement } from '../src/display-measurements.ts'

const row = (time, temperature, flags = [], kind = 'live') => ({
  acquisition_kind: kind, ingestion_id: String(time), captured_at: time, measured_at: time,
  received_at: time, temperature_c: temperature, humidity_pct: 60, pressure_hpa: 1010, quality_flags: flags,
})

test('riepilogo giornaliero usa soltanto campioni validi senza inventare un giorno intero', () => {
  const rows = [row('2026-10-27T09:00:00Z', 10), row('2026-10-27T10:00:00Z', 14), row('2026-10-27T11:00:00Z', 50, [{ field: 'temperature_c', code: 'outside_configured_range', label: 'probabile errato', reason: 'test' }]), row('2026-10-27T12:00:00Z', 100, [], 'synthetic')]
  const summary = collectDailyStatistics(rows, '2026-10-27T13:00:00Z')
  assert.equal(summary.days[0].metrics.temperature_c.count, 2)
  assert.equal(summary.days[0].metrics.temperature_c.minimum, 10)
  assert.equal(summary.days[0].metrics.temperature_c.maximum, 14)
  assert.equal(summary.days[0].metrics.temperature_c.average, 12)
  assert.equal(summary.days[0].metrics.temperature_c.observedHours, 2)
})

test('i record manuali restano fuori dalle statistiche della stazione', () => {
  const rows = [
    row('2026-10-27T09:00:00Z', 10),
    { ...row('2026-10-27T10:00:00Z', 99, [], 'historical'), entry_method: 'manual' },
  ]
  const summary = collectDailyStatistics(rows, '2026-10-27T13:00:00Z')
  assert.equal(summary.days[0].metrics.temperature_c.count, 1)
  assert.equal(summary.days[0].metrics.temperature_c.average, 10)
  const range = collectRangeStatistics(rows, { start: Date.parse('2026-10-27T00:00:00Z'), end: Date.parse('2026-10-27T12:00:00Z') }, '2026-10-27T13:00:00Z')
  assert.equal(range.samples, 1)
})

test('il giorno civile segue Europe/Rome anche prima della mezzanotte UTC', () => {
  const summary = collectDailyStatistics([row('2026-10-26T23:30:00Z', 12)], '2026-10-27T00:00:00Z')
  assert.equal(summary.days[0].key, '2026-10-27')
})

test('estremi mensili valutati sulle medie delle sole giornate disponibili', () => {
  const rows = [row('2026-10-20T12:00:00Z', 10), row('2026-10-21T12:00:00Z', 20), row('2026-09-30T12:00:00Z', 50)]
  const summary = collectDailyStatistics(rows, '2026-10-27T12:00:00Z')
  const month = monthExtremes(summary.days, summary.month)
  assert.equal(month.days, 2)
  assert.equal(month.warmest.key, '2026-10-21')
  assert.equal(month.coldest.key, '2026-10-20')
})

test('confronto settimanale pondera i campioni senza inventare i giorni mancanti', () => {
  const rows = [row('2026-10-20T12:00:00Z', 10), row('2026-10-20T13:00:00Z', 20), row('2026-10-23T12:00:00Z', 30)]
  const { days } = collectDailyStatistics(rows, '2026-10-27T12:00:00Z')
  const period = aggregatePeriod(days, '2026-10-20', '2026-10-26')
  assert.equal(period.observedDays, 2)
  assert.equal(period.metrics.temperature_c.count, 3)
  assert.equal(period.metrics.temperature_c.average, 20)
  assert.equal(period.metrics.temperature_c.minimum, 10)
  assert.equal(period.metrics.temperature_c.maximum, 30)
  assert.equal(period.metrics.temperature_c.observedHours, 3)
})

test('molti campioni nella stessa ora non simulano copertura prolungata', () => {
  const summary = collectDailyStatistics([
    row('2026-10-27T10:00:00Z', 10),
    row('2026-10-27T10:10:00Z', 11),
    row('2026-10-27T10:20:00Z', 12),
  ], '2026-10-27T12:00:00Z')
  assert.equal(summary.days[0].metrics.temperature_c.count, 3)
  assert.equal(summary.days[0].metrics.temperature_c.observedHours, 1)
})

test('nel cambio dell’ora solare due ore reali con stessa etichetta locale restano distinte', () => {
  const summary = collectDailyStatistics([
    row('2026-10-25T00:30:00Z', 10),
    row('2026-10-25T01:30:00Z', 11),
  ], '2026-10-25T03:00:00Z')
  assert.equal(summary.days[0].metrics.temperature_c.observedHours, 2)
})

test('confronto di periodi vuoti non restituisce valori simulati', () => {
  const period = aggregatePeriod([], '2026-10-20', '2026-10-26')
  assert.equal(period.observedDays, 0)
  assert.deepEqual(period.metrics, {})
})

test('intervalli civili conservano le date anche con il cambio ora solare', () => {
  assert.equal(shiftCivilDay('2026-10-27', -2), '2026-10-25')
  assert.equal(shiftCivilDay('2026-11-01', -7), '2026-10-25')
  assert.equal(shiftCivilDay('2026-01-01', -1), '2025-12-31')
})

test('intervallo personalizzato seleziona orari esatti, esclude sintetici e valori sospetti', () => {
  const rows = [row('2026-10-27T09:00:00Z', 9), row('2026-10-27T10:00:00Z', 10), row('2026-10-27T11:00:00Z', 11), row('2026-10-27T10:30:00Z', 100, [], 'synthetic')]
  const stats = collectRangeStatistics(rows, { start: Date.parse('2026-10-27T09:30:00Z'), end: Date.parse('2026-10-27T11:00:00Z') }, '2026-10-27T12:00:00Z')
  assert.equal(stats.samples, 2)
  assert.equal(stats.metrics.temperature_c.minimum, 10)
  assert.equal(stats.metrics.temperature_c.maximum, 11)
  assert.equal(stats.metrics.temperature_c.average, 10.5)
})

test('la media del grafico per un giorno civile coincide con quella delle osservazioni manuali', () => {
  const until = '2026-12-17T10:00:00Z'
  const range = readRomeChartRange('2026-12-16T00:00', '2026-12-16T23:59', Date.parse(until))
  const rows = [
    { ...row('2026-12-15T23:00:00Z', 10), measured_at: null },
    row('2026-12-16T13:00:00Z', 14),
    row('2026-12-16T15:00:00Z', 90, [], 'synthetic'),
    { ...row('2026-12-16T16:00:00Z', 99, [], 'historical'), entry_method: 'manual' },
    row('2026-12-16T18:00:00Z', 80, [{ field: 'temperature_c', code: 'outside_configured_range' }]),
    row('2026-12-16T22:59:48Z', 21, [], 'historical'),
    row('2026-12-16T23:00:00Z', 100),
  ].map(displayMeasurement)
  const { timeline } = prepareChartWindow(rows, '30g', until, range)
  const selected = collectRangeStatistics(rows, timeline, until)
  const day = collectDailyStatistics(rows, until).days.find(item => item.key === '2026-12-16')
  assert.equal(selected.metrics.temperature_c.count, 3)
  assert.equal(selected.metrics.temperature_c.average, 12)
  assert.deepEqual(selected.metrics, day.metrics)
})

test('una nuova misura modifica solo la media della propria giornata romana', () => {
  const before = [row('2026-11-23T23:30:00Z', 10), row('2026-11-24T10:00:00Z', 14), row('2026-11-25T10:00:00Z', 8)]
  const first = collectDailyStatistics(before, '2026-11-25T12:00:00Z')
  const next = collectDailyStatistics([...before, row('2026-11-25T11:00:00Z', 12)], '2026-11-25T12:00:00Z')
  assert.equal(first.days.find(day => day.key === '2026-11-24').metrics.temperature_c.average, 12)
  assert.equal(next.days.find(day => day.key === '2026-11-24').metrics.temperature_c.average, 12)
  assert.equal(first.days.find(day => day.key === '2026-11-25').metrics.temperature_c.average, 8)
  assert.equal(next.days.find(day => day.key === '2026-11-25').metrics.temperature_c.average, 10)
  assert.equal(next.days.find(day => day.key === '2026-11-23'), undefined)
})
