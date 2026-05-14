import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import Layout from '../components/layout/Layout'
import { getMyAnalytics } from '../api/analytics'
import { getMyPath } from '../api/learningPath'
import { MessageSquare, ClipboardList, Map, BarChart2, TrendingUp, Flame, ChevronRight, Activity } from 'lucide-react'

const ACTIONS = [
  { label: 'Ask AI Tutor',  desc: 'Get personalized explanations', icon: MessageSquare, to: '/chat' },
  { label: 'Take a Quiz',   desc: 'Test your knowledge',           icon: ClipboardList,  to: '/quiz' },
  { label: 'View Progress', desc: 'Track your learning',           icon: BarChart2,      to: '/analytics' },
  { label: 'Learning Path', desc: 'What to study next',            icon: Map,            to: '/learning-path' },
]

const STATS = [
  { key: 'overall_avg_score',   label: 'Avg Score',    fmt: v => `${v}%`, icon: TrendingUp },
  { key: 'total_attempts',      label: 'Quizzes Done', fmt: v => v,       icon: ClipboardList },
  { key: 'current_streak_days', label: 'Day Streak',   fmt: v => `${v}d`, icon: Flame },
]

const card = {
  background: '#ffffff',
  border: '1px solid rgba(15,23,42,0.08)',
  boxShadow: '0 1px 3px rgba(0,0,0,0.05), 0 4px 12px rgba(0,0,0,0.04)',
}

export default function DashboardPage() {
  const navigate = useNavigate()
  const user = useSelector(s => s.auth.user)
  const [analytics, setAnalytics] = useState(null)
  const [path, setPath] = useState(null)

  useEffect(() => {
    getMyAnalytics().then(setAnalytics).catch(() => {})
    getMyPath().then(setPath).catch(() => {})
  }, [])

  const name = user?.full_name || user?.username || 'Learner'

  return (
    <Layout>
      <div className="p-6 max-w-5xl mx-auto space-y-6 animate-fade-in">

        {/* Greeting */}
        <div className="rounded-xl p-6 animate-slide-up" style={card}>
          <div className="flex items-center gap-2 mb-1">
            <Activity size={13} style={{ color: '#94a3b8' }} />
            <span className="text-xs uppercase tracking-widest" style={{ color: '#94a3b8' }}>Dashboard</span>
          </div>
          <h1 className="text-xl font-semibold mt-1" style={{ color: '#0f172a' }}>
            Good day, <span className="text-gradient-silver">{name}</span>
          </h1>
          <p className="text-sm mt-1" style={{ color: '#64748b' }}>Here's your learning overview for today.</p>
        </div>

        {/* Stats */}
        {analytics && (
          <div className="grid grid-cols-3 gap-4">
            {STATS.map(({ key, label, fmt, icon: Icon }, idx) => (
              <div key={key} className="rounded-xl p-5 card-3d animate-slide-up" style={{ ...card, animationDelay: `${idx * 80}ms` }}>
                <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-3"
                  style={{ background: 'linear-gradient(135deg, #e2e8f0, #f1f5f9)', border: '1px solid rgba(15,23,42,0.08)' }}
                >
                  <Icon size={16} style={{ color: '#475569' }} />
                </div>
                <p className="text-2xl font-bold animate-number-count" style={{ color: '#0f172a' }}>{fmt(analytics[key])}</p>
                <p className="text-xs uppercase tracking-wider mt-1" style={{ color: '#94a3b8' }}>{label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Quick Actions */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: '#94a3b8' }}>Quick Actions</p>
          <div className="grid grid-cols-2 gap-3">
            {ACTIONS.map(({ label, desc, icon: Icon, to }, idx) => (
              <button
                key={to}
                onClick={() => navigate(to)}
                className="group flex items-center gap-4 p-4 rounded-xl text-left hover-lift animate-slide-up transition-all duration-200"
                style={{ ...card, animationDelay: `${idx * 60}ms` }}
                onMouseEnter={e => e.currentTarget.style.borderColor='rgba(15,23,42,0.16)'}
                onMouseLeave={e => e.currentTarget.style.borderColor='rgba(15,23,42,0.08)'}
              >
                <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: 'linear-gradient(135deg, #e2e8f0, #f1f5f9)', border: '1px solid rgba(15,23,42,0.08)' }}
                >
                  <Icon size={17} style={{ color: '#475569' }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm" style={{ color: '#1e293b' }}>{label}</p>
                  <p className="text-xs mt-0.5" style={{ color: '#64748b' }}>{desc}</p>
                </div>
                <ChevronRight size={14} className="flex-shrink-0 transition-transform duration-200 group-hover:translate-x-1" style={{ color: '#cbd5e1' }} />
              </button>
            ))}
          </div>
        </div>

        {/* Recommended */}
        {path?.items?.length > 0 && (
          <div className="animate-slide-up" style={{ animationDelay: '280ms' }}>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#94a3b8' }}>Recommended Next</p>
              <button onClick={() => navigate('/learning-path')}
                className="text-xs flex items-center gap-1 transition-colors"
                style={{ color: '#94a3b8' }}
                onMouseEnter={e => e.currentTarget.style.color='#334155'}
                onMouseLeave={e => e.currentTarget.style.color='#94a3b8'}
              >
                View all <ChevronRight size={11} />
              </button>
            </div>
            <div className="space-y-2">
              {path.items.filter(i => !i.has_prereq_gap).slice(0, 3).map((item, idx) => (
                <div key={item.topic_id} className="flex items-center gap-4 p-4 rounded-xl transition-all animate-slide-right"
                  style={{ ...card, animationDelay: `${idx * 60}ms` }}
                  onMouseEnter={e => e.currentTarget.style.borderColor='rgba(15,23,42,0.14)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor='rgba(15,23,42,0.08)'}
                >
                  <span className="w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg, #334155, #475569)', color: '#ffffff' }}
                  >{idx + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate" style={{ color: '#1e293b' }}>{item.topic_name}</p>
                    <p className="text-xs" style={{ color: '#64748b' }}>{item.subject_name} · {Math.round(item.mastery_score)}% mastery</p>
                  </div>
                  <button onClick={() => navigate(`/quiz?topic_id=${item.topic_id}`)} className="btn-primary flex-shrink-0"
                    style={{ padding: '0.35rem 0.875rem', fontSize: '0.75rem' }}>
                    Practice
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  )
}
