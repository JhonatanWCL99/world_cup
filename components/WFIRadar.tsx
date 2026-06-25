import {
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from 'recharts'
import type { WFIScores } from '@/types/football'

interface WFIRadarProps {
  teamAName: string
  teamBName: string
  dimensionalA: WFIScores
  dimensionalB: WFIScores
}

const clamp = (v: number) => Math.min(100, Math.max(0, v))

/** Radar comparando las 4 dimensiones del WFI (ataque, posesión, disciplina, presión) de ambos equipos. */
export default function WFIRadar({ teamAName, teamBName, dimensionalA, dimensionalB }: WFIRadarProps) {
  const data = [
    { dimension: 'Ataque', [teamAName]: clamp(dimensionalA.attack), [teamBName]: clamp(dimensionalB.attack) },
    { dimension: 'Posesión', [teamAName]: clamp(dimensionalA.possession), [teamBName]: clamp(dimensionalB.possession) },
    { dimension: 'Disciplina', [teamAName]: clamp(dimensionalA.discipline), [teamBName]: clamp(dimensionalB.discipline) },
    { dimension: 'Presión', [teamAName]: clamp(dimensionalA.pressure), [teamBName]: clamp(dimensionalB.pressure) },
  ]

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-800/40 p-4">
      <h3 className="mb-2 text-sm font-semibold text-slate-200">Perfil WFI por dimensión</h3>
      <ResponsiveContainer width="100%" height={340}>
        <RadarChart data={data}>
          <PolarGrid stroke="#334155" />
          <PolarAngleAxis dataKey="dimension" stroke="#94a3b8" fontSize={12} />
          <PolarRadiusAxis stroke="#475569" domain={[0, 100]} />
          <Radar
            name={teamAName}
            dataKey={teamAName}
            stroke="#1a5f2e"
            fill="#1a5f2e"
            fillOpacity={0.3}
          />
          <Radar
            name={teamBName}
            dataKey={teamBName}
            stroke="#c0392b"
            fill="#c0392b"
            fillOpacity={0.3}
          />
          <Legend />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  )
}
