import { getLocale } from './preferences.ts'
import { dayKey, shiftCivilDay } from './daily-statistics.ts'
import { chartSegments, compareMeasurements, formatTime, observationTime } from './weather.ts'
import type { Period, ChartMode, Measurement, Metric } from './weather.ts'

const hour = 3600000
const clock = new Intl.DateTimeFormat(getLocale(), { timeZone: 'Europe/Rome', hour: '2-digit', hourCycle: 'h23' })
const weekday = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Rome', weekday: 'short' })
export interface TimeTick { time: number; label: string; major: boolean }

/** Finestra mobile API, con separatori di calendario in Europe/Rome (anche al cambio d'ora). */
export function chartTimeline(period: Period, until: string, range?: { start: number; end: number }, locale = getLocale()) {
  const timeLabel = new Intl.DateTimeFormat(locale, { timeZone: 'Europe/Rome', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
  const dateLabel = new Intl.DateTimeFormat(locale, { timeZone: 'Europe/Rome', day: '2-digit', month: '2-digit' })
  const end = range?.end ?? Date.parse(until)
  if (!Number.isFinite(end)) throw new Error('Fine della finestra non valida')
  const start = range?.start ?? end - (period === '24h' ? 24 : period === '7g' ? 168 : period === '14g' ? 336 : 720) * hour
  const ticks: TimeTick[] = []
  let day = 0
  for (let instant = Math.ceil(start / hour) * hour; instant < end; instant += hour) {
    if (instant <= start) continue
    const localHour = Number(clock.format(instant))
    if (period === '24h' ? localHour % 6 !== 0 : localHour !== 0) continue
    const major = !['14g', '30g'].includes(period) || weekday.format(instant) === 'Mon'
    // Le linee giornaliere restano presenti, le etichette hanno spazio per respirare.
    const show = period === '24h' || (period === '7g' ? day++ % 2 === 0 : major)
    const awayFromEdges = (instant - start) / (end - start) > 0.19 && (end - instant) / (end - start) > 0.19
    ticks.push({ time: instant, label: show && awayFromEdges ? (period === '24h' ? timeLabel : dateLabel).format(instant) : '', major })
  }
  const boundaryLabel = period === '24h' ? timeLabel : dateLabel
  return { start, end, ticks, startLabel: boundaryLabel.format(start), endLabel: boundaryLabel.format(end) }
}

function romeMidnight(day: string) {
  const utcMidnight = Date.parse(`${day}T00:00:00Z`)
  // A mezzanotte Roma è sempre a UTC+1 o UTC+2 per le date delle misurazioni.
  return dayKey(utcMidnight - 2 * hour) === day ? utcMidnight - 2 * hour : utcMidnight - hour
}

export type ChartSource = NonNullable<Measurement['acquisition_kind']> | 'unknown'
export interface ChartPoint { id: string; time: number; value: number; label: string; source: ChartSource }

function sampleLabel(row: Measurement) {
  return `${formatTime(observationTime(row))}${row.acquisition_kind === 'synthetic' ? ' · dato modellistico / sintetico' : row.measured_at ? '' : ' · acquisizione PC'}`
}

/** Finestra condivisa dalle letture singole e dalla media del periodo. */
export function prepareChartWindow(rows: Measurement[], mode: ChartMode, until: string, customRange?: { start: number; end: number }, locale = getLocale()) {
  let basis: Period = mode === 'auto' ? '24h' : mode
  let range = customRange
  let note = ''

  if (customRange) {
    if (!Number.isFinite(customRange.start) || !Number.isFinite(customRange.end) || customRange.start >= customRange.end) throw new Error('Intervallo personalizzato non valido')
    basis = customRange.end - customRange.start <= 48 * hour ? '24h' : '7g'
    note = 'Intervallo personalizzato · campioni originali'
  } else if (mode === 'auto') {
    let first = Infinity
    let last = -Infinity
    for (const row of rows) {
      const time = Date.parse(observationTime(row) ?? '')
      if (!Number.isFinite(time)) continue
      first = Math.min(first, time)
      last = Math.max(last, time)
    }
    if (Number.isFinite(last)) {
      const span = Math.max(last - first, hour)
      basis = span <= 24 * hour ? '24h' : '7g'
      if (span > 168 * hour) {
        const lastDay = dayKey(last)
        range = { start: romeMidnight(shiftCivilDay(lastDay, -6)), end: romeMidnight(shiftCivilDay(lastDay, 1)) }
        note = 'Auto · campioni delle ultime sette date di calendario'
      } else {
        range = { start: last - span, end: last }
        note = 'Auto · campioni originali · intervallo adattato ai dati'
      }
    }
  }

  return { timeline: chartTimeline(basis, until, range, locale), note }
}

/** Ogni punto corrisponde a un campione valido, con il suo orario e la sua provenienza. */
export function prepareChart(rows: Measurement[], metric: Metric, mode: ChartMode, until: string, customRange?: { start: number; end: number }, locale = getLocale()) {
  const { timeline, note } = prepareChartWindow(rows, mode, until, customRange, locale)
  const selected = rows.filter(row => {
    const time = Date.parse(observationTime(row) ?? '')
    return time >= timeline.start && time <= timeline.end
  }).sort((a, b) => compareMeasurements(a, b))
  const segments = chartSegments(selected, metric).map(segment => segment.map((row): ChartPoint => ({
    id: row.ingestion_id,
    time: Date.parse(observationTime(row)!),
    value: row[metric] as number,
    label: sampleLabel(row),
    source: row.acquisition_kind ?? 'unknown',
  })))
  return { segments, timeline, note }
}
