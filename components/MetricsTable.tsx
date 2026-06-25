'use client'

import { useState } from 'react'
import { STAT_DESCRIPTIONS, STAT_LABELS } from '@/lib/football-api'
import type { AggregatedStats, StatKey } from '@/types/football'

interface MetricsTableProps {
  teamAName: string
  teamBName: string
  aggA: AggregatedStats
  aggB: AggregatedStats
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

function fmt(value: number): string {
  return value.toFixed(1)
}

/** Tabla comparativa de Total | Promedio | Mediana | Moda para las 10 métricas rastreadas. */
export default function MetricsTable({ teamAName, teamBName, aggA, aggB }: MetricsTableProps) {
  const [hovered, setHovered] = useState<StatKey | null>(null)

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-700">
      <table className="w-full min-w-[920px] text-sm">
        <thead>
          <tr className="bg-slate-800 text-slate-300">
            <th rowSpan={2} className="border-b border-r border-slate-700 px-3 py-2 text-left">
              Métrica
            </th>
            <th colSpan={4} className="border-b border-r border-slate-700 px-3 py-2 text-teamA">
              {teamAName}
            </th>
            <th colSpan={4} className="border-b border-slate-700 px-3 py-2 text-teamB">
              {teamBName}
            </th>
          </tr>
          <tr className="bg-slate-800/70 text-xs text-slate-400">
            <th className="px-3 py-1">Total</th>
            <th className="px-3 py-1">Promedio</th>
            <th className="px-3 py-1">Mediana</th>
            <th className="border-r border-slate-700 px-3 py-1">Moda</th>
            <th className="px-3 py-1">Total</th>
            <th className="px-3 py-1">Promedio</th>
            <th className="px-3 py-1">Mediana</th>
            <th className="px-3 py-1">Moda</th>
          </tr>
        </thead>
        <tbody>
          {STAT_ORDER.map((key) => {
            const a = aggA[key]
            const b = aggB[key]
            const aIsBetter = a.average >= b.average

            return (
              <tr key={key} className="relative border-b border-slate-800 hover:bg-slate-800/40">
                <td
                  className="relative border-r border-slate-700 px-3 py-2 font-medium text-slate-200"
                  onMouseEnter={() => setHovered(key)}
                  onMouseLeave={() => setHovered(null)}
                >
                  {STAT_LABELS[key]}
                  {hovered === key ? (
                    <div className="absolute left-0 top-full z-10 mt-1 w-64 rounded-md border border-slate-600 bg-slate-900 px-3 py-2 text-xs font-normal text-slate-300 shadow-xl">
                      {STAT_DESCRIPTIONS[key]}
                    </div>
                  ) : null}
                </td>
                <td className="px-3 py-2 text-center text-slate-200">{Math.round(a.total)}</td>
                <td
                  className={`px-3 py-2 text-center font-semibold ${aIsBetter ? 'bg-green-900/40 text-green-400' : 'text-slate-200'}`}
                >
                  {fmt(a.average)}
                </td>
                <td className="px-3 py-2 text-center text-slate-200">{fmt(a.median)}</td>
                <td className="border-r border-slate-700 px-3 py-2 text-center text-slate-200">
                  {fmt(a.mode)}
                </td>
                <td className="px-3 py-2 text-center text-slate-200">{Math.round(b.total)}</td>
                <td
                  className={`px-3 py-2 text-center font-semibold ${!aIsBetter ? 'bg-green-900/40 text-green-400' : 'text-slate-200'}`}
                >
                  {fmt(b.average)}
                </td>
                <td className="px-3 py-2 text-center text-slate-200">{fmt(b.median)}</td>
                <td className="px-3 py-2 text-center text-slate-200">{fmt(b.mode)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
