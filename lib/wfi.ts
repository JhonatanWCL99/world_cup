import type { AggregatedStats, Prediction, TeamStats, WFIScores } from '@/types/football'

/**
 * Calcula el Weighted Form Index (WFI) de un único partido a partir de sus
 * estadísticas: eficiencia de remate, presión ofensiva, control del balón
 * (vía pases) y disciplina (penalizada por tarjetas y faltas).
 */
export function calcMatchWFI(s: TeamStats): number {
  const shotEfficiency = s.shots > 0 ? (s.onTarget / s.shots) * 40 : 0
  const pressure = s.corners * 0.5 + s.offsides * 0.3
  const control = Math.log(s.passes + 1) * 3
  const discipline = 20 - s.yellow * 0.5 - s.red * 2 - s.fouls * 0.1
  return shotEfficiency + pressure + control + Math.max(0, discipline)
}

/**
 * Calcula el WFI ponderado por recencia de un equipo a partir de su histórico
 * de partidos (en orden cronológico ascendente). Los partidos más recientes
 * pesan más: el último partido recibe peso N, el anterior N-1, ..., el más
 * antiguo peso 1. WFI_ponderado = Σ(score_i × weight_i) / Σ(weight_i).
 */
export function calcWeightedWFI(matches: TeamStats[]): number {
  if (matches.length === 0) return 0

  const n = matches.length
  let weightedSum = 0
  let weightTotal = 0

  matches.forEach((match, index) => {
    const weight = index + 1 // el partido más antiguo (index 0) pesa 1, el más reciente pesa n
    const score = calcMatchWFI(match)
    weightedSum += score * weight
    weightTotal += weight
  })

  return weightTotal > 0 ? weightedSum / weightTotal : 0
}

/**
 * Calcula el WFI desagregado en 4 dimensiones (ataque, posesión, disciplina,
 * presión) a partir de las estadísticas agregadas (promedios) de un equipo.
 * `total` se normaliza como el promedio de las 4 dimensiones, acotado a 0-100.
 */
export function calcDimensionalWFI(agg: AggregatedStats): WFIScores {
  const attack = agg.shots.average + agg.onTarget.average * 1.5
  const possession = agg.passes.average * 0.01 + agg.corners.average
  const discipline = 100 - agg.fouls.average * 0.3 - agg.yellow.average * 2 - agg.red.average * 5
  const pressure = agg.corners.average + agg.offsides.average * 0.5

  const clamp = (v: number) => Math.min(100, Math.max(0, v))
  const dimensions = [clamp(attack), clamp(possession), clamp(discipline), clamp(pressure)]
  const total = mean(dimensions)

  return { attack, possession, discipline, pressure, total }
}

function mean(values: number[]): number {
  if (values.length === 0) return 0
  return values.reduce((sum, v) => sum + v, 0) / values.length
}

/**
 * Convierte los WFI ponderados de dos equipos en una predicción de resultado
 * (probabilidad de victoria A, empate, victoria B) usando un reparto
 * proporcional simple acotado, más un nivel de confianza según la diferencia.
 */
export function calcPrediction(wfiA: number, wfiB: number): Prediction {
  const safeA = Math.max(0, wfiA)
  const safeB = Math.max(0, wfiB)
  const totalWfi = safeA + safeB

  let rawWinA = totalWfi > 0 ? (safeA / totalWfi) * 75 : 37.5
  let rawWinB = totalWfi > 0 ? (safeB / totalWfi) * 75 : 37.5

  rawWinA = Math.min(70, rawWinA)
  rawWinB = Math.min(70, rawWinB)

  let draw = 100 - rawWinA - rawWinB
  if (draw < 10) {
    const excess = 10 - draw
    const sumWins = rawWinA + rawWinB
    if (sumWins > 0) {
      rawWinA -= excess * (rawWinA / sumWins)
      rawWinB -= excess * (rawWinB / sumWins)
    }
    draw = 10
  }

  const diff = Math.abs(wfiA - wfiB)
  const confidence: Prediction['confidence'] = diff > 15 ? 'Alta' : diff > 7 ? 'Media' : 'Baja'

  return {
    winA: rawWinA,
    draw,
    winB: rawWinB,
    confidence,
  }
}
