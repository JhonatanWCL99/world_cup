import { create } from 'zustand'
import { buildTeamStats, getFixtureStatistics, getTeamFixtures } from '@/lib/football-api'
import { aggregateTeamStats } from '@/lib/stats-aggregator'
import { calcDimensionalWFI, calcPrediction, calcWeightedWFI } from '@/lib/wfi'
import type {
  AggregatedStats,
  Fixture,
  Prediction,
  Team,
  TeamStats,
  WFIScores,
} from '@/types/football'

export interface DashboardState {
  teamA: Team | null
  teamB: Team | null
  season: number
  lastN: number

  fixturesA: Fixture[]
  fixturesB: Fixture[]
  matchesA: TeamStats[]
  matchesB: TeamStats[]
  aggA: AggregatedStats | null
  aggB: AggregatedStats | null
  weightedWfiA: number
  weightedWfiB: number
  dimensionalA: WFIScores | null
  dimensionalB: WFIScores | null
  prediction: Prediction | null

  loading: boolean
  error: string | null
  dataLoaded: boolean

  setTeamA: (team: Team | null) => void
  setTeamB: (team: Team | null) => void
  setSeason: (season: number) => void
  setLastN: (lastN: number) => void
  loadData: () => Promise<void>
  reset: () => void
}

/** Carga los últimos N partidos finalizados de un equipo junto a sus estadísticas detalladas. */
async function loadTeamMatchData(teamId: number, season: number, lastN: number) {
  const fixtures = await getTeamFixtures(teamId, season, lastN)
  const orderedFixtures = [...fixtures].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  )

  const matches: TeamStats[] = []
  for (const fixture of orderedFixtures) {
    const fixtureStats = await getFixtureStatistics(fixture)
    matches.push(buildTeamStats(fixture, teamId, fixtureStats))
  }

  return { fixtures: orderedFixtures, matches }
}

export const useDashboardStore = create<DashboardState>((set, get) => ({
  teamA: null,
  teamB: null,
  season: new Date().getFullYear(),
  lastN: 10,

  fixturesA: [],
  fixturesB: [],
  matchesA: [],
  matchesB: [],
  aggA: null,
  aggB: null,
  weightedWfiA: 0,
  weightedWfiB: 0,
  dimensionalA: null,
  dimensionalB: null,
  prediction: null,

  loading: false,
  error: null,
  dataLoaded: false,

  setTeamA: (team) => set({ teamA: team }),
  setTeamB: (team) => set({ teamB: team }),
  setSeason: (season) => set({ season }),
  setLastN: (lastN) => set({ lastN }),

  loadData: async () => {
    const { teamA, teamB, season, lastN } = get()
    if (!teamA || !teamB) {
      set({ error: 'Selecciona ambos equipos antes de cargar datos.' })
      return
    }

    set({ loading: true, error: null })

    try {
      const [dataA, dataB] = await Promise.all([
        loadTeamMatchData(teamA.id, season, lastN),
        loadTeamMatchData(teamB.id, season, lastN),
      ])

      const aggA = aggregateTeamStats(dataA.matches)
      const aggB = aggregateTeamStats(dataB.matches)

      const weightedWfiA = calcWeightedWFI(dataA.matches)
      const weightedWfiB = calcWeightedWFI(dataB.matches)

      const dimensionalA = calcDimensionalWFI(aggA)
      const dimensionalB = calcDimensionalWFI(aggB)

      const prediction = calcPrediction(weightedWfiA, weightedWfiB)

      set({
        fixturesA: dataA.fixtures,
        fixturesB: dataB.fixtures,
        matchesA: dataA.matches,
        matchesB: dataB.matches,
        aggA,
        aggB,
        weightedWfiA,
        weightedWfiB,
        dimensionalA,
        dimensionalB,
        prediction,
        loading: false,
        dataLoaded: true,
      })
    } catch (err) {
      set({
        loading: false,
        error: err instanceof Error ? err.message : 'Error desconocido al cargar los datos.',
      })
    }
  },

  reset: () =>
    set({
      fixturesA: [],
      fixturesB: [],
      matchesA: [],
      matchesB: [],
      aggA: null,
      aggB: null,
      weightedWfiA: 0,
      weightedWfiB: 0,
      dimensionalA: null,
      dimensionalB: null,
      prediction: null,
      dataLoaded: false,
      error: null,
    }),
}))
