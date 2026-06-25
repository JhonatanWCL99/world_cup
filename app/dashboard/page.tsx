'use client'

import { Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import TeamSearch from '@/components/TeamSearch'
import MetricsTable from '@/components/MetricsTable'
import HistoryChart from '@/components/HistoryChart'
import ComparisonBars from '@/components/ComparisonBars'
import WFIRadar from '@/components/WFIRadar'
import PredictionPanel from '@/components/PredictionPanel'
import InsightsPanel from '@/components/InsightsPanel'
import { useDashboardStore, type DashboardState } from '@/store/dashboardStore'
import type { TeamStats } from '@/types/football'

const TABS = [
  { id: 'config', label: 'Configuración' },
  { id: 'metrics', label: 'Métricas' },
  { id: 'comparison', label: 'Comparativa' },
  { id: 'prediction', label: 'Predicción' },
] as const

type TabId = (typeof TABS)[number]['id']

function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`skeleton ${className}`} />
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })
}

function MatchHistoryTable({ teamName, matches }: { teamName: string; matches: TeamStats[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-700">
      <h4 className="bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-200">{teamName}</h4>
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-slate-800/60 text-xs text-slate-400">
            <th className="px-3 py-2 text-left">Fecha</th>
            <th className="px-3 py-2 text-left">Rival</th>
            <th className="px-3 py-2 text-center">Resultado</th>
            <th className="px-3 py-2 text-center">Marcador</th>
          </tr>
        </thead>
        <tbody>
          {[...matches].reverse().map((m) => {
            const result =
              m.goalsFor === null || m.goalsAgainst === null
                ? '-'
                : m.goalsFor > m.goalsAgainst
                ? 'Victoria'
                : m.goalsFor < m.goalsAgainst
                ? 'Derrota'
                : 'Empate'
            return (
              <tr key={m.fixtureId} className="border-t border-slate-800">
                <td className="px-3 py-2 text-slate-300">{formatDate(m.date)}</td>
                <td className="px-3 py-2 text-slate-300">{m.opponent}</td>
                <td className="px-3 py-2 text-center text-slate-300">{result}</td>
                <td className="px-3 py-2 text-center text-slate-300">
                  {m.goalsFor ?? '-'} - {m.goalsAgainst ?? '-'}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function DashboardContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const activeTab = (searchParams.get('tab') as TabId) || 'config'

  const store = useDashboardStore()

  function setTab(tab: TabId) {
    router.push(`/dashboard?tab=${tab}`)
  }

  return (
    <div className="min-h-screen bg-slate-900 px-4 py-8 text-slate-100">
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-1 text-2xl font-bold">Mundial 2026 — Dashboard de Predicción</h1>
        <p className="mb-6 text-sm text-slate-400">
          Análisis comparativo y predicción de partidos basado en el Weighted Form Index (WFI).
        </p>

        <div className="mb-6 flex gap-2 border-b border-slate-700">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setTab(tab.id)}
              className={`px-4 py-2 text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'border-b-2 border-green-500 text-green-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'config' ? <ConfigTab /> : null}
        {activeTab === 'metrics' ? <MetricsTab store={store} /> : null}
        {activeTab === 'comparison' ? <ComparisonTab store={store} /> : null}
        {activeTab === 'prediction' ? <PredictionTab store={store} /> : null}
      </div>
    </div>
  )
}

function ConfigTab() {
  const { teamA, teamB, season, lastN, loading, error, setTeamA, setTeamB, setSeason, setLastN, loadData } =
    useDashboardStore()

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TeamSearch label="Equipo A" selected={teamA} onSelect={setTeamA} accent="teamA" />
        <TeamSearch label="Equipo B" selected={teamB} onSelect={setTeamB} accent="teamB" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-300">Número de partidos</label>
          <select
            value={lastN}
            onChange={(e) => setLastN(Number(e.target.value))}
            className="w-full rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-slate-100"
          >
            {[5, 10, 15, 20].map((n) => (
              <option key={n} value={n}>
                Últimos {n} partidos
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-300">Temporada</label>
          <input
            type="number"
            value={season}
            onChange={(e) => setSeason(Number(e.target.value))}
            className="w-full rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-slate-100"
          />
        </div>
      </div>

      <button
        type="button"
        onClick={loadData}
        disabled={loading || !teamA || !teamB}
        className="rounded-lg bg-green-700 px-6 py-2 text-sm font-semibold text-white hover:bg-green-600 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? 'Cargando datos...' : 'Cargar datos'}
      </button>

      {error ? (
        <p className="rounded-lg border border-red-700 bg-red-900/30 px-4 py-2 text-sm text-red-300">{error}</p>
      ) : null}
    </div>
  )
}

function MetricsTab({ store }: { store: DashboardState }) {
  const { teamA, teamB, aggA, aggB, matchesA, matchesB, loading, dataLoaded } = store

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-80 w-full" />
      </div>
    )
  }

  if (!dataLoaded || !aggA || !aggB || !teamA || !teamB) {
    return <p className="text-sm text-slate-400">Carga datos desde la pestaña Configuración para ver métricas.</p>
  }

  return (
    <div className="space-y-6">
      <MetricsTable teamAName={teamA.name} teamBName={teamB.name} aggA={aggA} aggB={aggB} />
      <HistoryChart teamAName={teamA.name} teamBName={teamB.name} matchesA={matchesA} matchesB={matchesB} />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <MatchHistoryTable teamName={teamA.name} matches={matchesA} />
        <MatchHistoryTable teamName={teamB.name} matches={matchesB} />
      </div>
    </div>
  )
}

function ComparisonTab({ store }: { store: DashboardState }) {
  const { teamA, teamB, aggA, aggB, dimensionalA, dimensionalB, loading, dataLoaded } = store

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-96 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    )
  }

  if (!dataLoaded || !aggA || !aggB || !dimensionalA || !dimensionalB || !teamA || !teamB) {
    return <p className="text-sm text-slate-400">Carga datos desde la pestaña Configuración para ver la comparativa.</p>
  }

  return (
    <div className="space-y-6">
      <ComparisonBars teamAName={teamA.name} teamBName={teamB.name} aggA={aggA} aggB={aggB} />
      <WFIRadar teamAName={teamA.name} teamBName={teamB.name} dimensionalA={dimensionalA} dimensionalB={dimensionalB} />
    </div>
  )
}

function PredictionTab({ store }: { store: DashboardState }) {
  const {
    teamA,
    teamB,
    aggA,
    aggB,
    dimensionalA,
    dimensionalB,
    prediction,
    weightedWfiA,
    weightedWfiB,
    lastN,
    loading,
    dataLoaded,
  } = store

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  if (!dataLoaded || !aggA || !aggB || !dimensionalA || !dimensionalB || !prediction || !teamA || !teamB) {
    return <p className="text-sm text-slate-400">Carga datos desde la pestaña Configuración para ver la predicción.</p>
  }

  return (
    <div className="space-y-6">
      <PredictionPanel
        teamAName={teamA.name}
        teamBName={teamB.name}
        prediction={prediction}
        weightedWfiA={weightedWfiA}
        weightedWfiB={weightedWfiB}
        lastN={lastN}
        aggA={aggA}
        aggB={aggB}
      />
      <InsightsPanel
        teamAName={teamA.name}
        teamBName={teamB.name}
        aggA={aggA}
        aggB={aggB}
        dimensionalA={dimensionalA}
        dimensionalB={dimensionalB}
        weightedWfiA={weightedWfiA}
        weightedWfiB={weightedWfiB}
        lastN={lastN}
      />
    </div>
  )
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="p-8 text-slate-400">Cargando...</div>}>
      <DashboardContent />
    </Suspense>
  )
}
