import type { Fixture, FixtureStatistics, StatKey, Team, TeamStats } from '@/types/football'

/** Mapeo de claves internas a los identificadores `key` que usa Sofascore en statisticsItems[] */
export const STAT_KEYS: Record<StatKey, string> = {
  shots: 'totalShotsOnGoal',
  onTarget: 'shotsOnGoal',
  corners: 'cornerKicks',
  offsides: 'offsides',
  passes: 'accuratePasses',
  throwins: 'throwIns',
  fouls: 'fouls',
  yellow: 'yellowCards',
  red: 'redCards',
  goalkicks: 'goalKicks',
}

/** Fallbacks usados cuando Sofascore no reporta la métrica principal (p.ej. partido sin saques de banda registrados) */
const STAT_FALLBACKS: Partial<Record<StatKey, string>> = {
  throwins: 'ballPossession',
  goalkicks: 'goalkeeperSaves',
}

/** Etiquetas legibles en español para cada métrica, usadas en la UI */
export const STAT_LABELS: Record<StatKey, string> = {
  shots: 'Remates totales',
  onTarget: 'Remates al arco',
  corners: 'Tiros de esquina',
  offsides: 'Fueras de juego',
  passes: 'Pases precisos',
  throwins: 'Saques de banda / Posesión',
  fouls: 'Faltas',
  yellow: 'Tarjetas amarillas',
  red: 'Tarjetas rojas',
  goalkicks: 'Saques de meta / Atajadas',
}

/** Descripciones cortas de cada métrica, usadas en tooltips */
export const STAT_DESCRIPTIONS: Record<StatKey, string> = {
  shots: 'Cantidad total de disparos realizados por el equipo.',
  onTarget: 'Disparos que llegaron al arco rival (entre los tres palos).',
  corners: 'Tiros de esquina ejecutados, reflejan presión ofensiva.',
  offsides: 'Veces que el equipo fue marcado en posición adelantada.',
  passes: 'Pases completados con éxito, mide control del balón.',
  throwins: 'Saques de banda ejecutados, o posesión de balón (%) si no está disponible.',
  fouls: 'Faltas cometidas por el equipo.',
  yellow: 'Tarjetas amarillas recibidas.',
  red: 'Tarjetas rojas recibidas.',
  goalkicks: 'Saques desde el fondo, o atajadas del arquero si no está disponible.',
}

const PATH = '/api/football'

/**
 * Lanza una petición GET contra el proxy interno `/api/football/...`,
 * propagando la ruta y los query params, y devuelve el JSON ya tipado.
 */
async function apiGet<T>(path: string, params: Record<string, string | number | undefined> = {}): Promise<T> {
  const url = new URL(`${PATH}${path}`, typeof window === 'undefined' ? 'http://localhost' : window.location.origin)
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) url.searchParams.set(key, String(value))
  })

  const res = await fetch(url.toString())
  if (res.status === 204) {
    return {} as T
  }
  if (!res.ok) {
    throw new Error(`Error ${res.status} al consultar ${path}`)
  }
  return res.json() as Promise<T>
}

/** Construye la URL (vía nuestro proxy) del escudo de un equipo, ya que Sofascore exige el header de auth incluso para imágenes. */
function buildLogoUrl(teamId: number): string {
  return `${PATH}/teams/get-logo?teamId=${teamId}`
}

/** Busca equipos por nombre vía `/search`, filtrando solo resultados de tipo equipo. */
export async function searchTeams(query: string): Promise<Team[]> {
  if (!query.trim()) return []
  const data = await apiGet<{ results: any[] }>('/search', { q: query })
  return (data.results ?? [])
    .filter((item) => item.type === 'team')
    .map((item): Team => ({
      id: item.entity.id,
      name: item.entity.name,
      logo: buildLogoUrl(item.entity.id),
      country: item.entity.country?.name ?? '',
    }))
}

/**
 * Obtiene los últimos N partidos finalizados de un equipo vía
 * `/teams/get-last-matches`. Sofascore no filtra por temporada en este
 * endpoint: siempre devuelve el historial más reciente, lo cual evita la
 * restricción de temporadas de otros planes gratuitos. El recorte a N
 * partidos se hace en el cliente.
 */
export async function getTeamFixtures(teamId: number, _season: number, last: number): Promise<Fixture[]> {
  const data = await apiGet<{ events: any[] }>('/teams/get-last-matches', { teamId, pageIndex: 0 })

  const fixtures = (data.events ?? [])
    .filter((event) => event.status?.type === 'finished')
    .map((event): Fixture => ({
      id: event.id,
      date: new Date(event.startTimestamp * 1000).toISOString(),
      status: 'FT',
      goalsHome: event.homeScore?.current ?? null,
      goalsAway: event.awayScore?.current ?? null,
      homeTeam: {
        id: event.homeTeam.id,
        name: event.homeTeam.name,
        logo: buildLogoUrl(event.homeTeam.id),
        country: '',
      },
      awayTeam: {
        id: event.awayTeam.id,
        name: event.awayTeam.name,
        logo: buildLogoUrl(event.awayTeam.id),
        country: '',
      },
    }))

  return fixtures
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(-last)
}

/**
 * Obtiene las estadísticas de un fixture vía `/matches/get-statistics` y las
 * adapta a la forma interna FixtureStatistics[] (una entrada por equipo),
 * usando los ids de `fixture.homeTeam`/`fixture.awayTeam` para identificar
 * cada lado, ya que la respuesta de Sofascore solo distingue home/away.
 */
export async function getFixtureStatistics(fixture: Fixture): Promise<FixtureStatistics[]> {
  const data = await apiGet<{ statistics: any[] }>('/matches/get-statistics', { matchId: fixture.id })

  const allItems = (data.statistics ?? [])
    .find((period) => period.period === 'ALL')
    ?.groups.flatMap((group: any) => group.statisticsItems) ?? []

  const homeStatistics = allItems.map((item: any) => ({ type: item.key, value: item.homeValue }))
  const awayStatistics = allItems.map((item: any) => ({ type: item.key, value: item.awayValue }))

  return [
    { team: fixture.homeTeam, statistics: homeStatistics },
    { team: fixture.awayTeam, statistics: awayStatistics },
  ]
}

/**
 * Convierte el value crudo de un StatisticItem (puede ser `"45%"`, `null`,
 * número o string numérico) a un float, usando 0 como fallback seguro.
 */
export function parseStatValue(value: string | number | null | undefined): number {
  if (value === null || value === undefined) return 0
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0
  const cleaned = value.replace('%', '').trim()
  if (cleaned === '-' || cleaned === '') return 0
  const parsed = parseFloat(cleaned)
  return Number.isFinite(parsed) ? parsed : 0
}

/** Busca dentro de statistics[] el valor de un tipo, probando el tipo principal y su fallback. */
function extractStat(statistics: { type: string; value: any }[], statKey: StatKey): number {
  const primaryType = STAT_KEYS[statKey]
  const fallbackType = STAT_FALLBACKS[statKey]

  const primary = statistics.find((s) => s.type === primaryType)
  if (primary) return parseStatValue(primary.value)

  if (fallbackType) {
    const fallback = statistics.find((s) => s.type === fallbackType)
    if (fallback) return parseStatValue(fallback.value)
  }

  return 0
}

/**
 * Construye un TeamStats completo para un fixture concreto, extrayendo las
 * 10 métricas rastreadas a partir del FixtureStatistics del equipo objetivo.
 */
export function buildTeamStats(
  fixture: Fixture,
  teamId: number,
  fixtureStats: FixtureStatistics[]
): TeamStats {
  const teamEntry = fixtureStats.find((entry) => entry.team.id === teamId)
  const statistics = teamEntry?.statistics ?? []

  const isHome = fixture.homeTeam.id === teamId
  const opponent = isHome ? fixture.awayTeam.name : fixture.homeTeam.name
  const goalsFor = isHome ? fixture.goalsHome : fixture.goalsAway
  const goalsAgainst = isHome ? fixture.goalsAway : fixture.goalsHome

  const stats = Object.keys(STAT_KEYS).reduce((acc, key) => {
    acc[key as StatKey] = extractStat(statistics, key as StatKey)
    return acc
  }, {} as Record<StatKey, number>)

  return {
    ...stats,
    fixtureId: fixture.id,
    date: fixture.date,
    opponent,
    goalsFor,
    goalsAgainst,
  }
}
