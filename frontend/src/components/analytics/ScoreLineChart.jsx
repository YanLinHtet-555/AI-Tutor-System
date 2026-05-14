import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="rounded-xl px-3 py-2 text-xs" style={{ background: '#ffffff', border: '1px solid rgba(15,23,42,0.1)', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}>
        <p style={{ color: '#64748b' }}>{label}</p>
        <p className="font-semibold mt-0.5" style={{ color: '#0f172a' }}>{payload[0].value}%</p>
      </div>
    )
  }
  return null
}

export default function ScoreLineChart({ data }) {
  if (!data || data.length === 0) {
    return <div className="flex items-center justify-center h-48 text-sm" style={{ color: '#94a3b8' }}>No data yet</div>
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data} margin={{ top: 5, right: 10, bottom: 5, left: -20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.06)" />
        <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
        <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
        <Tooltip content={<CustomTooltip />} />
        <Line type="monotone" dataKey="avg_score" stroke="url(#scoreGrad)" strokeWidth={2.5}
          dot={{ r: 4, fill: '#475569', strokeWidth: 0 }}
          activeDot={{ r: 6, fill: '#1e293b', strokeWidth: 0 }}
        />
        <defs>
          <linearGradient id="scoreGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%"   stopColor="#1e293b" />
            <stop offset="50%"  stopColor="#475569" />
            <stop offset="100%" stopColor="#94a3b8" />
          </linearGradient>
        </defs>
      </LineChart>
    </ResponsiveContainer>
  )
}
