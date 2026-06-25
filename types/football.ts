/** Equipo de fútbol tal como lo expone api-football.com */
export interface Team {
  id: number
  name: string
  logo: string
  country: string
}

/** Estado posible de un fixture (partido) */
export type FixtureStatus = 'NS' | 'LIVE' | 'FT' | 'PST' | 'CANC' | string

/** Partido normalizado para uso interno */
export interface Fixture {
  id: number
  date: string
  homeTeam: Team
  awayTeam: Team
  goalsHome: number | null
  goalsAway: number | null
  status: FixtureStatus
}

/** Item individual dentro del array statistics[] que retorna la API */
export interface StatisticItem {
  type: string
  value: string | number | null
}

/** Estadísticas de un equipo para un fixture concreto, tal cual las entrega la API */
export interface FixtureStatistics {
  team: Team
  statistics: StatisticItem[]
}

/** Identificadores internos de las 10 métricas que se rastrean por partido */
export type StatKey =
  | 'shots'
  | 'onTarget'
  | 'corners'
  | 'offsides'
  | 'passes'
  | 'throwins'
  | 'fouls'
  | 'yellow'
  | 'red'
  | 'goalkicks'

/** Métricas de un equipo ya parseadas a número para un único partido */
export type TeamStats = Record<StatKey, number> & {
  fixtureId: number
  date: string
  opponent: string
  goalsFor: number | null
  goalsAgainst: number | null
}

/** Resumen estadístico (total, promedio, mediana, moda, min, max, histórico) de una métrica */
export interface MetricSummary {
  total: number
  average: number
  median: number
  mode: number
  min: number
  max: number
  trend: number[]
}

/** Conjunto de MetricSummary, una entrada por cada una de las 10 métricas */
export type AggregatedStats = Record<StatKey, MetricSummary>

/** Puntuaciones del Weighted Form Index por dimensión */
export interface WFIScores {
  attack: number
  possession: number
  discipline: number
  pressure: number
  total: number
}

/** Resultado de la predicción de un enfrentamiento */
export interface Prediction {
  winA: number
  draw: number
  winB: number
  confidence: 'Alta' | 'Media' | 'Baja'
}
