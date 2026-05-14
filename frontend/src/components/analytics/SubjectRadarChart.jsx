import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from 'recharts'

const CustomTooltip = ({ active, payload }) => {
  if (active && payload?.length) {
    return (
      <div className="rounded-xl px-3 py-2 text-xs" style={{ background: '#ffffff', border: '1px solid rgba(15,23,42,0.1)', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}>
        <p className="font-semibold" style={{ color: '#0f172a' }}>{payload[0].value}%</p>
      </div>
    )
  }
  return null
}

export default function SubjectRadarChart({ data }) {
  if (!data || data.length === 0) {
    return <div className="flex items-center justify-center h-48 text-sm" style={{ color: '#94a3b8' }}>No data yet</div>
  }

  const radarData = data.map(s => ({ subject: s.subject_name, score: Math.round(s.avg_score) }))

  return (
    <ResponsiveContainer width="100%" height={220}>
      <RadarChart data={radarData}>
        <PolarGrid stroke="rgba(15,23,42,0.08)" />
        <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: '#64748b' }} />
        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} />
        <Radar name="Score" dataKey="score" stroke="#334155" fill="#475569" fillOpacity={0.15} strokeWidth={2} />
        <Tooltip content={<CustomTooltip />} />
      </RadarChart>
    </ResponsiveContainer>
  )
}
