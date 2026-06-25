'use client'

import { useMemo, useState } from 'react'
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { STAT_LABELS } from '@/lib/football-api'
import type { StatKey, TeamStats } from '@/types/football'

interface HistoryChartProps {
  teamAName: string
  teamBName: string
  matchesA: TeamStats[]
  matchesB: TeamStats[]
}

const STAT_ORDER: StatKey[] = [
  'shots',
  'onTarget',
  'corners',
  'offsides',
  'passes',
  'throwins',
  'fouls',
  'yellow',
  'red',
  'goalkicks',
]

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })
}

/** Gráfico de evolución histórica de una métrica seleccionable, ambos equipos superpuestos. */
export default function HistoryChart({ teamAName, teamBName, matchesA, matchesB }: HistoryChartProps) {
  const [metric, setMetric] = useState<StatKey>('shots')

  const data = useMemo(() => {
    const maxLen = Math.max(matchesA.length, matchesB.length)
    return Array.from({ length: maxLen }, (_, i) => {
      const matchA = matchesA[i]
      const matchB = matchesB[i]
      return {
        index: `Partido ${i + 1}`,
        [`${teamAName}`]: matchA ? matchA[metric] : null,
        [`${teamBName}`]: matchB ? matchB[metric] : null,
        dateA: matchA ? formatDate(matchA.date) : '',
        dateB: matchB ? formatDate(matchB.date) : '',
      }
    })
  }, [matchesA, matchesB, metric, teamAName, teamBName])

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-800/40 p-4">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-200">Histórico de métrica</h3>
        <select
          value={metric}
          onChange={(e) => setMetric(e.target.value as StatKey)}
          className="rounded-md border border-slate-600 bg-slate-800 px-2 py-1 text-sm text-slate-100"
        >
          {STAT_ORDER.map((key) => (
            <option key={key} value={key}>
              {STAT_LABELS[key]}
            </option>
          ))}
        </select>
      </div>

      <ResponsiveContainer width="100%" height={320}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis dataKey="index" stroke="#94a3b8" fontSize={12} />
          <YAxis stroke="#94a3b8" fontSize={12} />
          <Tooltip
            contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', color: '#e2e8f0' }}
          />
          <Legend />
          <Line type="monotone" dataKey={teamAName} stroke="#1a5f2e" strokeWidth={2} dot={{ r: 3 }} connectNulls />
          <Line type="monotone" dataKey={teamBName} stroke="#c0392b" strokeWidth={2} dot={{ r: 3 }} connectNulls />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
