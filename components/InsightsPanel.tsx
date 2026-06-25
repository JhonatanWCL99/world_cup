import type { AggregatedStats, WFIScores } from '@/types/football'

interface InsightsPanelProps {
  teamAName: string
  teamBName: string
  aggA: AggregatedStats
  aggB: AggregatedStats
  dimensionalA: WFIScores
  dimensionalB: WFIScores
  weightedWfiA: number
  weightedWfiB: number
  lastN: number
}

/**
 * Genera entre 3 y 6 frases de análisis automático comparando ambos equipos,
 * evaluando eficiencia de remate, disciplina, posesión y forma (WFI ponderado).
 */
function generateInsights({
  teamAName,
  teamBName,
  aggA,
  aggB,
  dimensionalA,
  dimensionalB,
  weightedWfiA,
  weightedWfiB,
  lastN,
}: InsightsPanelProps): string[] {
  const insights: string[] = []

  const effA = aggA.shots.average > 0 ? (aggA.onTarget.average / aggA.shots.average) * 100 : 0
  const effB = aggB.shots.average > 0 ? (aggB.onTarget.average / aggB.shots.average) * 100 : 0

  if (effA > effB + 10) {
    insights.push(
      `${teamAName} es más letal frente al arco, convirtiendo el ${effA.toFixed(0)}% de sus remates en disparos certeros frente al ${effB.toFixed(0)}% de ${teamBName}.`
    )
  } else if (effB > effA + 10) {
    insights.push(
      `${teamBName} es más letal frente al arco, convirtiendo el ${effB.toFixed(0)}% de sus remates en disparos certeros frente al ${effA.toFixed(0)}% de ${teamAName}.`
    )
  }

  if (dimensionalB.discipline < dimensionalA.discipline * 0.8) {
    insights.push(
      `${teamBName} acumula ${aggB.fouls.average.toFixed(1)} faltas promedio por partido, con riesgo de sanciones que podrían condicionar el encuentro.`
    )
  } else if (dimensionalA.discipline < dimensionalB.discipline * 0.8) {
    insights.push(
      `${teamAName} acumula ${aggA.fouls.average.toFixed(1)} faltas promedio por partido, con riesgo de sanciones que podrían condicionar el encuentro.`
    )
  }

  if (aggA.passes.average > aggB.passes.average * 1.15) {
    insights.push(
      `${teamAName} domina la pelota con ${aggA.passes.average.toFixed(0)} pases precisos por partido, muy por encima de los ${aggB.passes.average.toFixed(0)} de ${teamBName}.`
    )
  } else if (aggB.passes.average > aggA.passes.average * 1.15) {
    insights.push(
      `${teamBName} domina la pelota con ${aggB.passes.average.toFixed(0)} pases precisos por partido, muy por encima de los ${aggA.passes.average.toFixed(0)} de ${teamAName}.`
    )
  }

  const wfiDiff = weightedWfiA - weightedWfiB
  if (wfiDiff > 10) {
    insights.push(
      `Basado en los últimos ${lastN} partidos, ${teamAName} llega en mejor forma con un WFI ponderado de ${weightedWfiA.toFixed(1)} frente a ${weightedWfiB.toFixed(1)} de ${teamBName}.`
    )
  } else if (wfiDiff < -10) {
    insights.push(
      `Basado en los últimos ${lastN} partidos, ${teamBName} llega en mejor forma con un WFI ponderado de ${weightedWfiB.toFixed(1)} frente a ${weightedWfiA.toFixed(1)} de ${teamAName}.`
    )
  }

  if (Math.abs(wfiDiff) < 5) {
    insights.push(
      `Encuentro estadísticamente equilibrado: la diferencia de forma entre ambos equipos es mínima (${Math.abs(wfiDiff).toFixed(1)} puntos de WFI).`
    )
  }

  if (aggA.corners.average > aggB.corners.average) {
    insights.push(
      `${teamAName} genera más presión ofensiva con ${aggA.corners.average.toFixed(1)} tiros de esquina promedio frente a ${aggB.corners.average.toFixed(1)} de ${teamBName}.`
    )
  } else if (aggB.corners.average > aggA.corners.average) {
    insights.push(
      `${teamBName} genera más presión ofensiva con ${aggB.corners.average.toFixed(1)} tiros de esquina promedio frente a ${aggA.corners.average.toFixed(1)} de ${teamAName}.`
    )
  }

  if (aggA.fouls.average + aggA.yellow.average > aggB.fouls.average + aggB.yellow.average) {
    insights.push(
      `${teamBName} muestra un juego algo más limpio, con menos faltas y tarjetas acumuladas en sus últimos partidos.`
    )
  } else {
    insights.push(
      `${teamAName} muestra un juego algo más limpio, con menos faltas y tarjetas acumuladas en sus últimos partidos.`
    )
  }

  if (aggA.shots.average >= aggB.shots.average) {
    insights.push(
      `${teamAName} genera más volumen ofensivo con ${aggA.shots.average.toFixed(1)} remates promedio frente a ${aggB.shots.average.toFixed(1)} de ${teamBName}.`
    )
  } else {
    insights.push(
      `${teamBName} genera más volumen ofensivo con ${aggB.shots.average.toFixed(1)} remates promedio frente a ${aggA.shots.average.toFixed(1)} de ${teamAName}.`
    )
  }

  return insights.slice(0, 6)
}

/** Panel de frases de análisis automático generadas a partir de las estadísticas agregadas y el WFI. */
export default function InsightsPanel(props: InsightsPanelProps) {
  const insights = generateInsights(props)

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-800/40 p-4">
      <h3 className="mb-3 text-sm font-semibold text-slate-200">Insights del partido</h3>
      <ul className="space-y-2">
        {insights.map((insight, i) => (
          <li key={i} className="flex gap-2 text-sm text-slate-300">
            <span className="text-slate-500">▸</span>
            <span>{insight}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
