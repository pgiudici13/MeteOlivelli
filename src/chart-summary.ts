import type { ChartPoint } from './chart.ts'

/** Statistiche sui singoli campioni visualizzati. */
export function summarizeChart(points: ChartPoint[]) {
  if (!points.length) return null
  const sorted = [...points].sort((a, b) => a.time - b.time)
  let total = 0
  for (const point of sorted) total += point.value
  return {
    minimum: Math.min(...sorted.map(point => point.value)),
    maximum: Math.max(...sorted.map(point => point.value)),
    average: total / sorted.length,
    change: sorted.length > 1 ? sorted.at(-1)!.value - sorted[sorted.length - 2].value : null,
    samples: sorted.length,
  }
}
