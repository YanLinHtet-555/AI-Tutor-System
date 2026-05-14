import { useEffect, useState } from 'react'
import Layout from '../components/layout/Layout'
import PerformanceSummary from '../components/analytics/PerformanceSummary'
import ScoreLineChart from '../components/analytics/ScoreLineChart'
import SubjectRadarChart from '../components/analytics/SubjectRadarChart'
import { getMyAnalytics } from '../api/analytics'
import { Loader2, BarChart2 } from 'lucide-react'

const card = {
  background: '#ffffff',
  border: '1px solid rgba(15,23,42,0.08)',
  boxShadow: '0 1px 3px rgba(0,0,0,0.05), 0 4px 12px rgba(0,0,0,0.04)',
}

export default function AnalyticsPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => { getMyAnalytics().then(setData).finally(() => setLoading(false)) }, [])

  if (loading) return (
    <Layout><div className="flex items-center justify-center h-64"><Loader2 size={32} className="animate-spin" style={{ color: '#475569' }} /></div></Layout>
  )
  if (!data) return (
    <Layout><div className="p-6 text-sm" style={{ color: '#64748b' }}>Failed to load analytics.</div></Layout>
  )

  return (
    <Layout>
      <div className="p-6 max-w-5xl mx-auto space-y-8 animate-fade-in">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <BarChart2 size={15} style={{ color: '#94a3b8' }} />
            <span className="text-xs uppercase tracking-widest" style={{ color: '#94a3b8' }}>Your Progress</span>
          </div>
          <h1 className="text-2xl font-bold" style={{ color: '#0f172a' }}>Analytics</h1>
          <p className="text-sm mt-1" style={{ color: '#64748b' }}>Track your learning journey</p>
        </div>

        <PerformanceSummary data={data} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[
            { title: 'Score Over Time', chart: <ScoreLineChart data={data.score_over_time} /> },
            { title: 'Subject Mastery', chart: <SubjectRadarChart data={data.by_subject} /> },
          ].map(({ title, chart }) => (
            <div key={title} className="rounded-xl p-5 animate-slide-up" style={card}>
              <h2 className="font-semibold text-xs uppercase tracking-wider mb-4" style={{ color: '#94a3b8' }}>{title}</h2>
              {chart}
            </div>
          ))}
        </div>

        {data.by_topic.length > 0 && (
          <div className="rounded-xl p-5 animate-slide-up" style={card}>
            <h2 className="font-semibold text-xs uppercase tracking-wider mb-5" style={{ color: '#94a3b8' }}>Topic Performance</h2>
            <div className="space-y-3.5">
              {data.by_topic.map((t, idx) => (
                <div key={t.topic_id} className="flex items-center gap-4 animate-slide-up" style={{ animationDelay: `${idx * 40}ms` }}>
                  <div className="w-36 text-sm truncate font-medium" style={{ color: '#334155' }}>{t.topic_name}</div>
                  <div className="flex-1 rounded-full h-2" style={{ background: 'rgba(15,23,42,0.07)' }}>
                    <div className="h-2 rounded-full transition-all duration-700"
                      style={{
                        width: `${t.mastery_score}%`,
                        background: t.mastery_score >= 70
                          ? 'linear-gradient(90deg,#059669,#34d399)'
                          : t.mastery_score >= 40
                            ? 'linear-gradient(90deg,#d97706,#fbbf24)'
                            : 'linear-gradient(90deg,#dc2626,#f87171)',
                      }}
                    />
                  </div>
                  <div className="text-sm w-12 text-right font-semibold" style={{ color: '#0f172a' }}>{t.mastery_score}%</div>
                  <div className="text-xs w-16" style={{ color: '#94a3b8' }}>{t.attempt_count} attempts</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  )
}
