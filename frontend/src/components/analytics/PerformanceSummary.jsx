import { Target, TrendingUp, Flame, BookOpen } from 'lucide-react'

const CARDS = [
  { key: 'overall_avg_score',   label: 'Avg Score',    fmt: v => `${v}%`,  icon: Target     },
  { key: 'total_attempts',      label: 'Total Quizzes', fmt: v => v,        icon: BookOpen   },
  { key: 'current_streak_days', label: 'Day Streak',   fmt: v => `${v}d`,  icon: Flame      },
  { key: 'by_subject',          label: 'Subjects',     fmt: v => v.length,  icon: TrendingUp },
]

const card = {
  background: '#ffffff',
  border: '1px solid rgba(15,23,42,0.08)',
  boxShadow: '0 1px 3px rgba(0,0,0,0.05), 0 4px 12px rgba(0,0,0,0.04)',
}

export default function PerformanceSummary({ data }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {CARDS.map(({ key, label, fmt, icon: Icon }, idx) => (
        <div key={label} className="rounded-xl p-5 card-3d hover-lift cursor-default animate-slide-up"
          style={{ ...card, animationDelay: `${idx * 70}ms` }}
        >
          <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-3"
            style={{ background: 'linear-gradient(135deg, #e2e8f0, #f1f5f9)', border: '1px solid rgba(15,23,42,0.08)' }}
          >
            <Icon size={16} style={{ color: '#475569' }} />
          </div>
          <p className="text-2xl font-bold animate-number-count" style={{ color: '#0f172a' }}>{fmt(data[key])}</p>
          <p className="text-xs uppercase tracking-wider mt-1" style={{ color: '#94a3b8' }}>{label}</p>
        </div>
      ))}
    </div>
  )
}
