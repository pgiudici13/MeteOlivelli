import type { ChartMode, Metric } from './weather.ts'

const periods: ChartMode[] = ['auto', '24h', '7g', '14g', '30g']
const maxRangeMs = 30 * 24 * 60 * 60 * 1000
const minute = 60_000
const day = 24 * 60 * minute
const romeClock = new Intl.DateTimeFormat('it-IT', {
  timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
})

export function readChartLink(search: string, now = Date.now()): { period: ChartMode; customRange: { start: number; end: number } | null; showAverage?: true } {
  const params = new URLSearchParams(search)
  const period = params.get('period')
  const view = params.get('view') === 'average' ? { showAverage: true as const } : {}
  if (period === 'custom') {
    const start = Date.parse(params.get('from') ?? '')
    const end = Date.parse(params.get('to') ?? '')
    if (Number.isFinite(start) && Number.isFinite(end) && start < end && end <= now && now - start <= maxRangeMs) {
      return { period: '30g', customRange: { start, end }, ...view }
    }
  }
  return { period: periods.find(value => value === period) ?? 'auto', customRange: null, ...view }
}

export function createChartLink(origin: string, period: ChartMode, metric: Metric, range?: { start: number; end: number } | null, showAverage = false) {
  const url = new URL('/home', origin)
  if (range) {
    url.searchParams.set('period', 'custom')
    url.searchParams.set('from', new Date(range.start).toISOString())
    url.searchParams.set('to', new Date(range.end).toISOString())
  } else url.searchParams.set('period', period)
  if (showAverage) url.searchParams.set('view', 'average')
  url.hash = `chart-${metric}`
  return url.toString()
}

export function romeDateTimeValue(timestamp: number) {
  const parts = Object.fromEntries(romeClock.formatToParts(timestamp).map(({ type, value }) => [type, value]))
  return `${parts.year.padStart(4, '0')}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`
}

function romeMinuteInstants(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return []
  const wallTime = Date.parse(`${value}Z`)
  if (!Number.isFinite(wallTime)) return []
  // Gli offset ai lati della data coprono anche le due occorrenze dell'ora ripetuta.
  return [wallTime - day, wallTime + day].map(reference => {
    const offset = Date.parse(`${romeDateTimeValue(reference)}Z`) - reference
    return wallTime - offset
  }).filter(instant => romeDateTimeValue(instant) === value)
}

export function readRomeChartRange(from: string, to: string, now = Date.now()) {
  const start = Math.min(...romeMinuteInstants(from))
  const lastMinute = Math.max(...romeMinuteInstants(to))
  if (!Number.isFinite(start) || !Number.isFinite(lastMinute) || lastMinute < start || lastMinute > now || now - start > maxRangeMs) return null
  const end = Math.min(lastMinute + minute - 1, now)
  return start < end ? { start, end } : null
}
