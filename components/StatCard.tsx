interface StatCardProps {
  label: string
  value: string
  accent?: 'teamA' | 'teamB' | 'neutral'
  sublabel?: string
}

const ACCENT_CLASSES: Record<NonNullable<StatCardProps['accent']>, string> = {
  teamA: 'border-teamA text-teamA',
  teamB: 'border-teamB text-teamB',
  neutral: 'border-slate-500 text-slate-200',
}

export default function StatCard({ label, value, accent = 'neutral', sublabel }: StatCardProps) {
  return (
    <div className={`flex flex-col items-center justify-center gap-1 rounded-xl border-2 bg-slate-800/60 px-6 py-8 ${ACCENT_CLASSES[accent]}`}>
      <span className="text-4xl font-bold">{value}</span>
      <span className="text-sm font-medium uppercase tracking-wide text-slate-300">{label}</span>
      {sublabel ? <span className="text-xs text-slate-400">{sublabel}</span> : null}
    </div>
  )
}
