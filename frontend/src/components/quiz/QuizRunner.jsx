import { useState, useEffect } from 'react'
import { submitAttempt } from '../../api/quiz'
import { Clock, CheckCircle, XCircle, Loader2, ChevronRight, Sparkles } from 'lucide-react'

function detectType(q) {
  if (!q) return 'mcq'
  if (q.options) return 'mcq'
  if (q.steps) return 'math'
  if (q.starter_code !== undefined) return 'coding'
  if (q.model_answer) return 'short_answer'
  return 'mcq'
}
function normalizeNumber(s) {
  return (s || '').toLowerCase().trim().replace(/^[a-z]\s*=\s*/, '').trim()
}
function checkAnswer(q, sel, text) {
  const type = detectType(q)
  if (type === 'mcq') return q.correct_option === sel
  if (type === 'math') {
    const u = normalizeNumber(text), c = normalizeNumber(String(q.final_answer || ''))
    if (!u) return false
    if (u === c) return true
    try { return Math.abs(parseFloat(u) - parseFloat(c)) < 0.001 } catch { return false }
  }
  const t = (text || '').toLowerCase(), keys = q.key_concepts || []
  if (!t.trim()) return false
  if (!keys.length) return t.trim().length > (type === 'coding' ? 20 : 15)
  const hit = keys.filter(k => t.includes(k.toLowerCase())).length
  return hit / keys.length >= (type === 'coding' ? 0.4 : 0.5)
}

const LABELS = ['A','B','C','D','E']

const textareaBase = {
  background: '#f1f4f9',
  border: '1px solid rgba(15,23,42,0.1)',
  borderRadius: '0.625rem',
  padding: '0.65rem 1rem',
  fontSize: '0.875rem',
  color: '#0f172a',
  width: '100%',
  outline: 'none',
  resize: 'none',
}
const codeBase = {
  background: '#f7f8fc',
  border: '1px solid rgba(15,23,42,0.1)',
  borderRadius: '0.625rem',
  padding: '1rem',
  fontSize: '0.75rem',
  color: '#1e293b',
  fontFamily: 'monospace',
  width: '100%',
  outline: 'none',
  resize: 'vertical',
}

export default function QuizRunner({ quiz, onComplete }) {
  const [qIndex, setQIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [checked, setChecked] = useState(false)
  const [mcqSelected, setMcqSelected] = useState(null)
  const [textInput, setTextInput] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setElapsed(e => e + 1), 1000)
    return () => clearInterval(t)
  }, [])

  const fmt = s => `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`
  const q = quiz.questions[qIndex]
  const type = detectType(q)
  const isLast = qIndex === quiz.questions.length - 1
  const isCorrect = checked ? answers[q.index]?.is_correct : null
  const progress = ((qIndex + (checked ? 1 : 0)) / quiz.questions.length) * 100

  const handleOptionClick = (i) => {
    if (checked) return
    setMcqSelected(i)
    const correct = checkAnswer(q, i, null)
    setAnswers(p => ({ ...p, [q.index]: { selected_option: i, text_answer: null, is_correct: correct } }))
    setChecked(true)
  }
  const handleCheck = () => {
    const correct = checkAnswer(q, -1, textInput)
    setAnswers(p => ({ ...p, [q.index]: { selected_option: -1, text_answer: textInput, is_correct: correct } }))
    setChecked(true)
  }
  const handleNext = async () => {
    if (!isLast) { setQIndex(i => i+1); setChecked(false); setMcqSelected(null); setTextInput(''); return }
    const apiAnswers = quiz.questions.map(q2 => {
      const a = answers[q2.index] || {}
      return { question_index: q2.index, selected_option: a.selected_option ?? -1, text_answer: a.text_answer ?? null }
    })
    setSubmitting(true)
    try {
      const attempt = await submitAttempt({ quiz_id: quiz.id, answers: apiAnswers, time_taken_seconds: elapsed })
      onComplete(attempt, quiz)
    } finally { setSubmitting(false) }
  }

  const canCheck = type !== 'mcq' && textInput.trim().length > 0

  return (
    <div className="space-y-5">
      {/* Progress */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 flex-1">
          <span className="text-sm font-medium" style={{ color: '#0f172a' }}>
            Q{qIndex+1} <span style={{ color: '#94a3b8' }}>/ {quiz.questions.length}</span>
          </span>
          <div className="flex-1 rounded-full h-2 max-w-xs" style={{ background: 'rgba(15,23,42,0.07)' }}>
            <div className="h-2 rounded-full transition-all duration-500"
              style={{ width: `${progress}%`, background: 'linear-gradient(90deg, #1e293b, #475569, #94a3b8)' }}
            />
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg"
          style={{ background: 'rgba(15,23,42,0.05)', border: '1px solid rgba(15,23,42,0.08)', color: '#64748b' }}
        >
          <Clock size={12} />{fmt(elapsed)}
        </div>
      </div>

      {/* Question */}
      <div className="animate-fade-in">
        <div className="mb-5">
          {type === 'math'
            ? <pre className="font-sans text-base font-medium whitespace-pre-wrap leading-relaxed" style={{ color: '#0f172a' }}>{q.question}</pre>
            : <p className="text-base font-medium leading-relaxed" style={{ color: '#0f172a' }}>{q.question}</p>
          }
        </div>

        {/* MCQ */}
        {type === 'mcq' && (
          <div className="space-y-2">
            {q.options.map((opt, i) => {
              let bg = '#f7f8fc', border = 'rgba(15,23,42,0.08)', color = '#334155'
              if (checked) {
                if (i === q.correct_option)     { bg='rgba(22,163,74,0.08)';  border='rgba(22,163,74,0.3)';  color='#15803d' }
                else if (mcqSelected === i)     { bg='rgba(220,38,38,0.06)';  border='rgba(220,38,38,0.25)'; color='#dc2626' }
                else                            { color='#cbd5e1' }
              } else if (mcqSelected === i)     { bg='rgba(15,23,42,0.06)'; border='rgba(15,23,42,0.2)'; color='#0f172a' }
              return (
                <button key={i} onClick={() => handleOptionClick(i)} disabled={checked}
                  className="w-full text-left px-4 py-3 rounded-xl text-sm flex items-center gap-3 transition-all duration-200 hover-lift"
                  style={{ background: bg, border: `1px solid ${border}`, color }}
                >
                  <span className="w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center flex-shrink-0"
                    style={checked && i === q.correct_option ? { background: '#16a34a', color:'#fff' }
                      : checked && mcqSelected === i ? { background: '#dc2626', color:'#fff' }
                      : { background: 'rgba(15,23,42,0.08)', color: '#475569' }}
                  >{LABELS[i]}</span>
                  {opt}
                </button>
              )
            })}
          </div>
        )}

        {/* Math */}
        {type === 'math' && (
          <div>
            <label className="block text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: '#64748b' }}>Your answer</label>
            <input type="text" value={textInput} onChange={e => setTextInput(e.target.value)}
              onKeyDown={e => e.key==='Enter' && canCheck && !checked && handleCheck()}
              disabled={checked} placeholder="Enter your final answer…" className="input-dark w-full" />
          </div>
        )}

        {/* Short answer */}
        {type === 'short_answer' && (
          <div>
            <label className="block text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: '#64748b' }}>Your answer</label>
            <textarea value={textInput} onChange={e => setTextInput(e.target.value)}
              disabled={checked} rows={4} placeholder="Write your answer here…"
              style={{ ...textareaBase, opacity: checked ? 0.6 : 1 }}
            />
          </div>
        )}

        {/* Coding */}
        {type === 'coding' && (
          <div className="space-y-3">
            {q.starter_code && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: '#64748b' }}>Starter code</p>
                <pre style={{ ...codeBase, color: '#059669', resize: 'none', overflow: 'auto' }}>{q.starter_code}</pre>
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wider" style={{ color: '#64748b' }}>Your solution</label>
              <textarea value={textInput} onChange={e => setTextInput(e.target.value)}
                disabled={checked} rows={10} placeholder="Write your code here…"
                style={{ ...codeBase, minHeight: '160px', opacity: checked ? 0.6 : 1 }}
              />
            </div>
          </div>
        )}

        {/* Check button */}
        {type !== 'mcq' && !checked && (
          <button onClick={handleCheck} disabled={!canCheck} className="btn-primary mt-4">
            Check Answer
          </button>
        )}

        {/* Feedback */}
        {checked && (
          <div className="mt-5 rounded-xl p-4 animate-scale-in"
            style={{
              background: isCorrect ? 'rgba(22,163,74,0.06)' : 'rgba(220,38,38,0.05)',
              border: `1px solid ${isCorrect ? 'rgba(22,163,74,0.2)' : 'rgba(220,38,38,0.18)'}`,
            }}
          >
            <div className="flex items-center gap-2 mb-3">
              {isCorrect
                ? <CheckCircle size={17} style={{ color: '#16a34a' }} />
                : <XCircle size={17} style={{ color: '#dc2626' }} />}
              <span className="font-semibold text-sm" style={{ color: isCorrect ? '#15803d' : '#dc2626' }}>
                {isCorrect ? 'Correct!' : 'Not quite right'}
              </span>
            </div>

            {q.steps && (
              <div className="mb-3">
                <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: '#64748b' }}>Step-by-step</p>
                <ol className="space-y-1.5">
                  {q.steps.map((step, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <span className="w-5 h-5 rounded-full text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5"
                        style={{ background: 'rgba(15,23,42,0.08)', color: '#334155' }}>{i+1}</span>
                      <code className="text-xs" style={{ color: '#1e293b', fontFamily: 'monospace' }}>{step}</code>
                    </li>
                  ))}
                </ol>
                {q.final_answer && <p className="mt-2 text-sm font-semibold" style={{ color: '#0f172a' }}>
                  Answer: <code className="px-2 py-0.5 rounded text-xs" style={{ background: 'rgba(15,23,42,0.06)', color: '#334155' }}>{q.final_answer}</code>
                </p>}
              </div>
            )}

            {q.model_answer && !q.steps && (
              <div className="mb-3">
                <p className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: '#64748b' }}>Model answer</p>
                <p className="text-sm px-3 py-2 rounded-lg" style={{ color: '#1e293b', background: '#f7f8fc', border: '1px solid rgba(15,23,42,0.07)' }}>{q.model_answer}</p>
                {q.key_concepts?.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {q.key_concepts.map(k => <span key={k} className="badge badge-silver">{k}</span>)}
                  </div>
                )}
              </div>
            )}

            {q.solution && (
              <div className="mb-3">
                <p className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: '#64748b' }}>Solution</p>
                <pre style={{ ...codeBase, color: '#059669', padding: '0.75rem', overflow: 'auto' }}>{q.solution}</pre>
              </div>
            )}

            {q.explanation && (
              <div className="flex gap-2 mt-2 pt-2 text-sm" style={{ borderTop: '1px solid rgba(15,23,42,0.07)', color: '#64748b' }}>
                <Sparkles size={13} className="flex-shrink-0 mt-0.5" style={{ color: '#475569' }} />
                {q.explanation}
              </div>
            )}
          </div>
        )}
      </div>

      {checked && (
        <button onClick={handleNext} disabled={submitting} className="btn-primary w-full py-3 gap-2 justify-center animate-scale-in">
          {submitting
            ? <><Loader2 size={16} className="animate-spin" /> Saving…</>
            : isLast
              ? <><Sparkles size={15} /> Finish Quiz</>
              : <><span>Next Question</span><ChevronRight size={16} /></>
          }
        </button>
      )}
    </div>
  )
}
