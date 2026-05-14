import { useNavigate } from 'react-router-dom'
import { ChevronRight, BookOpen, Lock } from 'lucide-react'

const LEVEL_BADGES = {
  Kid:           'badge-green',
  'High School': 'badge-blue',
  University:    'badge-grey',
  Graduate:      'badge-amber',
}

export default function TopicCard({ item, level, blocked }) {
  const navigate = useNavigate()

  const barColor = item.mastery_score >= 70
    ? 'linear-gradient(90deg,#059669,#34d399)'
    : item.mastery_score >= 40
      ? 'linear-gradient(90deg,#d97706,#fbbf24)'
      : 'linear-gradient(90deg,#dc2626,#f87171)'

  return (
    <div
      className="rounded-xl p-5 transition-all duration-200 animate-slide-up"
      style={{
        background: '#ffffff',
        border: `1px solid ${blocked ? 'rgba(15,23,42,0.05)' : 'rgba(15,23,42,0.08)'}`,
        boxShadow: '0 1px 3px rgba(0,0,0,0.05), 0 4px 12px rgba(0,0,0,0.04)',
        opacity: blocked ? 0.65 : 1,
      }}
      onMouseEnter={e => { if (!blocked) { e.currentTarget.style.borderColor='rgba(15,23,42,0.16)'; e.currentTarget.style.boxShadow='0 4px 20px rgba(0,0,0,0.1)' } }}
      onMouseLeave={e => { if (!blocked) { e.currentTarget.style.borderColor='rgba(15,23,42,0.08)'; e.currentTarget.style.boxShadow='0 1px 3px rgba(0,0,0,0.05), 0 4px 12px rgba(0,0,0,0.04)' } }}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 flex-1">
          <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0"
            style={blocked
              ? { background: 'rgba(15,23,42,0.05)', color: '#94a3b8' }
              : { background: 'linear-gradient(135deg, #334155, #475569)', color: '#ffffff', boxShadow: '0 2px 8px rgba(15,23,42,0.2)' }
            }
          >
            {blocked ? <Lock size={12} /> : item.order}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-0.5">
              <p className="font-semibold text-sm" style={{ color: '#0f172a' }}>{item.topic_name}</p>
              {level && <span className={`badge ${LEVEL_BADGES[level] || 'badge-grey'}`}>{level}</span>}
            </div>
            <p className="text-xs" style={{ color: '#64748b' }}>{item.subject_name}</p>
            <p className="text-xs mt-1" style={{ color: blocked ? '#94a3b8' : '#475569' }}>{item.reason}</p>

            <div className="mt-3">
              <div className="flex justify-between text-xs mb-1" style={{ color: '#94a3b8' }}>
                <span>Mastery</span>
                <span className="font-semibold" style={{ color: '#334155' }}>{Math.round(item.mastery_score)}%</span>
              </div>
              <div className="w-full rounded-full h-1.5" style={{ background: 'rgba(15,23,42,0.07)' }}>
                <div className="h-1.5 rounded-full transition-all duration-700" style={{ width: `${item.mastery_score}%`, background: barColor }} />
              </div>
            </div>
          </div>
        </div>

        {!blocked && (
          <div className="flex flex-col gap-2 flex-shrink-0">
            <button onClick={() => navigate(`/quiz?topic_id=${item.topic_id}`)}
              className="btn-primary flex items-center gap-1 whitespace-nowrap"
              style={{ padding: '0.35rem 0.75rem', fontSize: '0.72rem' }}
            >
              <BookOpen size={11} /> Practice
            </button>
            <button onClick={() => navigate(`/chat?topic_id=${item.topic_id}`)}
              className="btn-ghost flex items-center gap-1 whitespace-nowrap"
              style={{ padding: '0.35rem 0.75rem', fontSize: '0.72rem' }}
            >
              <ChevronRight size={11} /> Explain
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
