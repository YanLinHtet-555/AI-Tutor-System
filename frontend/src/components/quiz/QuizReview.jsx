import { CheckCircle, XCircle, RotateCcw, Sparkles, Trophy } from 'lucide-react'

function detectType(q) {
  if (!q) return 'mcq'
  if (q.options) return 'mcq'
  if (q.steps) return 'math'
  if (q.starter_code !== undefined) return 'coding'
  if (q.model_answer) return 'short_answer'
  return 'mcq'
}
const LABELS = ['A','B','C','D','E']
const codeStyle = {
  background: '#f7f8fc',
  border: '1px solid rgba(15,23,42,0.1)',
  borderRadius: '0.625rem',
  padding: '0.75rem',
  fontSize: '0.72rem',
  color: '#059669',
  fontFamily: 'monospace',
  overflow: 'auto',
  whiteSpace: 'pre',
}

export default function QuizReview({ attempt, quiz, onRetry }) {
  const score = Math.round(attempt.score)
  const correct = attempt.answers.filter(a => a.is_correct).length
  const answersMap = Object.fromEntries(attempt.answers.map(a => [a.question_index, a]))

  const scoreColor = score >= 80 ? '#16a34a' : score >= 60 ? '#d97706' : '#dc2626'
  const scoreGrad  = score >= 80
    ? 'linear-gradient(135deg,#059669,#16a34a)'
    : score >= 60
      ? 'linear-gradient(135deg,#d97706,#fbbf24)'
      : 'linear-gradient(135deg,#dc2626,#f87171)'
  const msg = score >= 80 ? 'Excellent work!' : score >= 60 ? 'Good effort — keep going!' : 'Review and try again!'

  const card = { background: '#ffffff', border: '1px solid rgba(15,23,42,0.08)', boxShadow: '0 1px 3px rgba(0,0,0,0.05), 0 4px 12px rgba(0,0,0,0.04)' }

  return (
    <div className="space-y-6">
      {/* Score card */}
      <div className="rounded-2xl p-8 text-center relative overflow-hidden animate-scale-in" style={card}>
        <div className="absolute -top-12 -right-12 w-40 h-40 rounded-full blur-3xl pointer-events-none" style={{ background: `${scoreColor}15` }} />
        <Trophy size={30} className="mx-auto mb-3" style={{ color: '#94a3b8' }} />
        <p className="text-xs uppercase tracking-widest mb-2" style={{ color: '#94a3b8' }}>Your Score</p>
        <p className="text-6xl font-bold"
          style={{ background: scoreGrad, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}
        >
          {score}%
        </p>
        <p className="text-sm mt-3" style={{ color: '#64748b' }}>
          {correct} / {quiz.questions.length} correct · {Math.floor(attempt.time_taken_seconds/60)}m {attempt.time_taken_seconds%60}s
        </p>
        <p className="text-sm mt-1 font-semibold" style={{ color: '#0f172a' }}>{msg}</p>
        <button onClick={onRetry} className="btn-ghost mt-5 mx-auto gap-2 text-sm">
          <RotateCcw size={13} /> Try another quiz
        </button>
      </div>

      {/* Per-question */}
      {quiz.questions.map((q, i) => {
        const ans = answersMap[q.index]
        const ok = ans?.is_correct
        const type = detectType(q)
        return (
          <div key={q.index} className="rounded-xl p-5 animate-slide-up"
            style={{
              background: '#ffffff',
              border: `1px solid ${ok ? 'rgba(22,163,74,0.2)' : 'rgba(220,38,38,0.18)'}`,
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
              animationDelay: `${i * 60}ms`,
            }}
          >
            <div className="flex gap-2.5 items-start mb-4">
              {ok
                ? <CheckCircle size={17} className="flex-shrink-0 mt-0.5" style={{ color: '#16a34a' }} />
                : <XCircle size={17} className="flex-shrink-0 mt-0.5" style={{ color: '#dc2626' }} />}
              <p className="font-medium text-sm" style={{ color: '#0f172a' }}>{q.index+1}. {q.question}</p>
            </div>

            {type === 'mcq' && (
              <div className="space-y-1.5 ml-6">
                {q.options.map((opt, j) => {
                  const isUser = ans?.selected_option === j, isRight = q.correct_option === j
                  return (
                    <div key={j} className="px-3 py-2 rounded-lg text-sm flex items-center gap-2"
                      style={isRight ? { background:'rgba(22,163,74,0.08)', border:'1px solid rgba(22,163,74,0.2)', color:'#15803d' }
                        : isUser ? { background:'rgba(220,38,38,0.06)', border:'1px solid rgba(220,38,38,0.2)', color:'#dc2626' }
                        : { border:'1px solid rgba(15,23,42,0.05)', color:'#cbd5e1' }}
                    >
                      <span className="text-xs font-bold opacity-60">{LABELS[j]}.</span>{opt}
                    </div>
                  )
                })}
              </div>
            )}

            {type === 'math' && (
              <div className="ml-6 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: '#64748b' }}>Step-by-step</p>
                <ol className="space-y-1.5">
                  {q.steps?.map((step, si) => (
                    <li key={si} className="flex items-start gap-2 text-sm">
                      <span className="w-5 h-5 rounded-full text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5"
                        style={{ background:'rgba(15,23,42,0.08)', color:'#334155' }}>{si+1}</span>
                      <code className="text-xs" style={{ color:'#1e293b', fontFamily:'monospace' }}>{step}</code>
                    </li>
                  ))}
                </ol>
                {q.final_answer && <p className="mt-2 text-sm font-semibold" style={{ color:'#0f172a' }}>
                  Answer: <code className="px-2 py-0.5 rounded text-xs" style={{ background:'rgba(15,23,42,0.06)', color:'#334155' }}>{q.final_answer}</code>
                </p>}
              </div>
            )}

            {type === 'short_answer' && (
              <div className="ml-6 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color:'#64748b' }}>Model answer</p>
                <p className="text-sm px-3 py-2 rounded-lg" style={{ color:'#1e293b', background:'#f7f8fc', border:'1px solid rgba(15,23,42,0.07)' }}>{q.model_answer}</p>
                {q.key_concepts?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1">
                    {q.key_concepts.map(k => <span key={k} className="badge badge-silver">{k}</span>)}
                  </div>
                )}
              </div>
            )}

            {type === 'coding' && (
              <div className="ml-6 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color:'#64748b' }}>Solution</p>
                <pre style={codeStyle}>{q.solution}</pre>
                {q.key_concepts?.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {q.key_concepts.map(k => <span key={k} className="badge badge-silver">{k}</span>)}
                  </div>
                )}
              </div>
            )}

            {q.explanation && (
              <div className="flex gap-2 mt-3 ml-6 p-3 rounded-lg text-sm"
                style={{ background:'#f7f8fc', border:'1px solid rgba(15,23,42,0.07)', color:'#64748b' }}
              >
                <Sparkles size={13} className="flex-shrink-0 mt-0.5" style={{ color:'#475569' }} />
                {q.explanation}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
