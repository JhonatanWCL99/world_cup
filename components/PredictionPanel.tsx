import StatCard from '@/components/StatCard'
import { STAT_LABELS } from '@/lib/football-api'
import type { AggregatedStats, Prediction, StatKey } from '@/types/football'

interface PredictionPanelProps {
  teamAName: string
  teamBName: string
  prediction: Prediction
  weightedWfiA: number
  weightedWfiB: number
  lastN: number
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

const CONFIDENCE_CLASSES: Record<Prediction['confidence'], string> = {
  Alta: 'bg-green-700 text-green-100',
  Media: 'bg-yellow-700 text-yellow-100',
  Baja: 'bg-slate-600 text-slate-100',
}

/** Panel principal de predicción: probabilidades de resultado y ventaja por métrica. */
export default function PredictionPanel({
  teamAName,
  teamBName,
  prediction,
  weightedWfiA,
  weightedWfiB,
  lastN,
  aggA,
  aggB,
}: PredictionPanelProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label={`Victoria ${teamAName}`} value={`${Math.round(prediction.winA)}%`} accent="teamA" />
        <StatCard label="Empate" value={`${Math.round(prediction.draw)}%`} accent="neutral" />
        <StatCard label={`Victoria ${teamBName}`} value={`${Math.round(prediction.winB)}%`} accent="teamB" />
      </div>

      <div className="flex items-center gap-3">
        <span className="text-sm text-slate-400">Confianza del modelo:</span>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${CONFIDENCE_CLASSES[prediction.confidence]}`}>
          {prediction.confidence}
        </span>
      </div>

      <p className="rounded-lg border border-slate-700 bg-slate-800/40 p-4 text-sm text-slate-300">
        El <strong>Weighted Form Index (WFI)</strong> ponderado de los últimos {lastN} partidos da{' '}
        <strong className="text-teamA">{weightedWfiA.toFixed(1)}</strong> para {teamAName} frente a{' '}
        <strong className="text-teamB">{weightedWfiB.toFixed(1)}</strong> para {teamBName}. Este índice pesa más los
        partidos recientes y combina eficiencia de remate, presión ofensiva, control del balón y disciplina para
        estimar la forma actual de cada equipo.
      </p>

      <div>
        <h3 className="mb-3 text-sm font-semibold text-slate-200">Predicción por métrica</h3>
        <div className="space-y-2">
          {STAT_ORDER.map((key) => {
            const avgA = aggA[key].average
            const avgB = aggB[key].average
            const max = Math.max(avgA, avgB, 1)
            const diffPct = (Math.abs(avgA - avgB) / max) * 100
            const advantage = avgA === avgB ? 'Igualados' : avgA > avgB ? teamAName : teamBName
            const icon = avgA === avgB ? '⚖️' : avgA > avgB ? '🟢' : '🔴'

            return (
              <div
                key={key}
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-800/30 px-3 py-2 text-sm"
              >
                <span className="text-slate-300">{STAT_LABELS[key]}</span>
                <div className="flex items-center gap-2">
                  <span>{icon}</span>
                  <span className="font-medium text-slate-200">{advantage}</span>
                  <span className="text-xs text-slate-500">({diffPct.toFixed(0)}% dif.)</span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
