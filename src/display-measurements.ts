import type { Measurement } from './weather.ts'

/** Copia per la sola pagina pubblica: le letture ricevute restano inalterate. */
export function displayMeasurement(row: Measurement): Measurement {
  if ((row.acquisition_kind !== 'live' && row.acquisition_kind !== 'historical') || row.temperature_c === null) return row
  return { ...row, temperature_c: row.temperature_c - 1.5 }
}
