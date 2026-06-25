import { STAT_LABELS } from '@/lib/football-api'
import type { AggregatedStats, StatKey } from '@/types/football'

interface ComparisonBarsProps {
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

/** Barras horizontales bicolor comparando el promedio de cada métrica entre los dos equipos. */
export default function ComparisonBars({ teamAName, teamBName, aggA, aggB }: ComparisonBarsProps) {
  return (
    <div className="space-y-4 rounded-xl border border-slate-700 bg-slate-800/40 p-4">
      <h3 className="text-sm font-semibold text-slate-200">Comparativa de promedios por métrica</h3>

      {STAT_ORDER.map((key) => {
        const avgA = aggA[key].average
        const avgB = aggB[key].average
        const total = avgA + avgB
        const pctA = total > 0 ? (avgA / total) * 100 : 50
        const pctB = total > 0 ? (avgB / total) * 100 : 50

        return (
          <div key={key} className="space-y-1">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-medium text-teamA">{avgA.toFixed(1)}</span>
              <span className="font-medium text-slate-300">{STAT_LABELS[key]}</span>
              <span className="font-medium text-teamB">{avgB.toFixed(1)}</span>
            </div>
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-900">
              <div className="bg-teamA" style={{ width: `${pctA}%` }} title={`${teamAName}: ${avgA.toFixed(1)}`} />
              <div className="bg-teamB" style={{ width: `${pctB}%` }} title={`${teamBName}: ${avgB.toFixed(1)}`} />
            </div>
          </div>
        )
      })}
    </div>
  )
}
