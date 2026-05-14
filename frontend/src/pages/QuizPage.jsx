import { useState } from 'react'
import Layout from '../components/layout/Layout'
import QuizGenerator from '../components/quiz/QuizGenerator'
import QuizRunner from '../components/quiz/QuizRunner'
import QuizReview from '../components/quiz/QuizReview'
import { ClipboardList, Play, CheckCircle } from 'lucide-react'

const STAGES = [
  { key: 'generate', label: 'Configure', icon: ClipboardList },
  { key: 'run',      label: 'Take Quiz', icon: Play          },
  { key: 'review',   label: 'Review',    icon: CheckCircle   },
]

export default function QuizPage() {
  const [stage, setStage] = useState('generate')
  const [quiz, setQuiz] = useState(null)
  const [attempt, setAttempt] = useState(null)

  const handleQuizReady = (q) => { setQuiz(q); setStage('run') }
  const handleComplete  = (a, q) => { setAttempt(a); setQuiz(q); setStage('review') }
  const handleRetry     = () => { setQuiz(null); setAttempt(null); setStage('generate') }

  return (
    <Layout>
      <div className="p-6 max-w-3xl mx-auto animate-fade-in">
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-1">
            <ClipboardList size={15} style={{ color: '#94a3b8' }} />
            <span className="text-xs uppercase tracking-widest" style={{ color: '#94a3b8' }}>AI-Powered</span>
          </div>
          <h1 className="text-2xl font-bold" style={{ color: '#0f172a' }}>Quizzes</h1>
          <p className="text-sm mt-1" style={{ color: '#64748b' }}>Test your knowledge with adaptive AI-generated questions</p>
        </div>

        {/* Stage pills */}
        <div className="flex gap-2 mb-6">
          {STAGES.map(({ key, label, icon: Icon }, idx) => {
            const stageIdx = STAGES.findIndex(s => s.key === stage)
            const done = idx < stageIdx
            const active = key === stage
            return (
              <div key={key}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all"
                style={active ? {
                  background: 'linear-gradient(135deg, #1e293b, #334155, #475569)',
                  color: '#ffffff',
                  boxShadow: '0 4px 10px rgba(15,23,42,0.25)',
                } : done ? {
                  background: 'rgba(22,163,74,0.1)',
                  color: '#16a34a',
                  border: '1px solid rgba(22,163,74,0.2)',
                } : {
                  background: 'rgba(15,23,42,0.05)',
                  color: '#94a3b8',
                  border: '1px solid rgba(15,23,42,0.08)',
                }}
              >
                <Icon size={12} /> {label}
              </div>
            )
          })}
        </div>

        <div className="rounded-2xl p-6 animate-slide-up"
          style={{ background: '#ffffff', border: '1px solid rgba(15,23,42,0.08)', boxShadow: '0 1px 3px rgba(0,0,0,0.05), 0 4px 12px rgba(0,0,0,0.04)' }}
        >
          {stage === 'generate' && <QuizGenerator onQuizReady={handleQuizReady} />}
          {stage === 'run'      && quiz    && <QuizRunner quiz={quiz} onComplete={handleComplete} />}
          {stage === 'review'   && attempt && quiz && <QuizReview attempt={attempt} quiz={quiz} onRetry={handleRetry} />}
        </div>
      </div>
    </Layout>
  )
}
