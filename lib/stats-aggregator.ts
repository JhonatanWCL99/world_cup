import { STAT_KEYS } from '@/lib/football-api'
import type { AggregatedStats, MetricSummary, StatKey, TeamStats } from '@/types/football'

/** Media aritmética de un array de números. Devuelve 0 para arrays vacíos. */
function mean(values: number[]): number {
  if (values.length === 0) return 0
  return values.reduce((sum, v) => sum + v, 0) / values.length
}

/** Mediana real: ordena los valores y toma el valor (o promedio de los dos) central. */
function median(values: number[]): number {
  if (values.length === 0) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}

/** Moda: valor que más se repite. Si hay empate entre varios, se toma el menor. */
function mode(values: number[]): number {
  if (values.length === 0) return 0
  const counts = new Map<number, number>()
  values.forEach((v) => counts.set(v, (counts.get(v) ?? 0) + 1))

  let bestValue = values[0]
  let bestCount = 0
  counts.forEach((count, value) => {
    if (count > bestCount || (count === bestCount && value < bestValue)) {
      bestCount = count
      bestValue = value
    }
  })
  return bestValue
}

/**
 * Calcula el resumen estadístico (total, promedio, mediana, moda, min, max,
 * trend) de una métrica concreta a partir de su serie de valores cronológica.
 */
function summarize(values: number[]): MetricSummary {
  if (values.length === 0) {
    return { total: 0, average: 0, median: 0, mode: 0, min: 0, max: 0, trend: [] }
  }
  return {
    total: values.reduce((sum, v) => sum + v, 0),
    average: mean(values),
    median: median(values),
    mode: mode(values),
    min: Math.min(...values),
    max: Math.max(...values),
    trend: values,
  }
}

/**
 * Agrega un array de TeamStats (uno por partido, en orden cronológico) en un
 * AggregatedStats con el resumen de cada una de las 10 métricas rastreadas.
 */
export function aggregateTeamStats(matches: TeamStats[]): AggregatedStats {
  const keys = Object.keys(STAT_KEYS) as StatKey[]

  return keys.reduce((acc, key) => {
    const values = matches.map((match) => match[key])
    acc[key] = summarize(values)
    return acc
  }, {} as AggregatedStats)
}
