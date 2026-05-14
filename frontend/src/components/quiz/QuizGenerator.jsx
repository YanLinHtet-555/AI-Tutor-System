import { useState, useEffect } from 'react'
import { listSubjects } from '../../api/subjects'
import { generateQuiz } from '../../api/quiz'
import { Loader2, Hash, AlignLeft, Calculator, Code2, Sparkles } from 'lucide-react'

const QUESTION_TYPES = [
  { id: 'mcq',          label: 'Multiple Choice', icon: Hash,       desc: 'Pick the correct option'      },
  { id: 'short_answer', label: 'Short Answer',    icon: AlignLeft,  desc: 'Write a brief response'       },
  { id: 'math',         label: 'Math Problems',   icon: Calculator, desc: 'Solve with step-by-step help' },
  { id: 'coding',       label: 'Coding',          icon: Code2,      desc: 'Write or complete code'       },
]

const selectCls = {
  background: '#f1f4f9',
  border: '1px solid rgba(15,23,42,0.1)',
  borderRadius: '0.625rem',
  padding: '0.65rem 1rem',
  fontSize: '0.875rem',
  color: '#0f172a',
  width: '100%',
  outline: 'none',
  cursor: 'pointer',
}

export default function QuizGenerator({ onQuizReady }) {
  const [subjects, setSubjects] = useState([])
  const [form, setForm] = useState({ subject_id: '', topic_id: '', difficulty: 'medium', question_count: 5, question_type: 'mcq' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => { listSubjects().then(setSubjects).catch(() => {}) }, [])

  const selectedSubject = subjects.find(s => s.id === Number(form.subject_id))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.topic_id) return
    setLoading(true); setError('')
    try {
      const quiz = await generateQuiz({
        topic_id: Number(form.topic_id), difficulty: form.difficulty,
        question_count: Number(form.question_count), question_type: form.question_type,
      })
      onQuizReady(quiz)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to generate quiz')
    } finally { setLoading(false) }
  }

  const focusStyle = (e) => { e.target.style.borderColor = 'rgba(71,85,105,0.4)'; e.target.style.background = '#ffffff'; e.target.style.boxShadow = '0 0 0 3px rgba(71,85,105,0.1)' }
  const blurStyle  = (e) => { e.target.style.borderColor = 'rgba(15,23,42,0.1)'; e.target.style.background = '#f1f4f9'; e.target.style.boxShadow = '' }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Question type */}
      <div>
        <label className="block text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: '#64748b' }}>Question Type</label>
        <div className="grid grid-cols-2 gap-2">
          {QUESTION_TYPES.map(({ id, label, icon: Icon, desc }, idx) => {
            const active = form.question_type === id
            return (
              <button key={id} type="button"
                onClick={() => setForm(f => ({ ...f, question_type: id }))}
                className="flex items-start gap-2.5 p-3 rounded-xl text-left transition-all duration-200 hover-lift animate-fade-in"
                style={{
                  background: active ? 'rgba(15,23,42,0.06)' : '#f7f8fc',
                  border: `1px solid ${active ? 'rgba(15,23,42,0.2)' : 'rgba(15,23,42,0.07)'}`,
                  animationDelay: `${idx * 60}ms`,
                }}
              >
                <Icon size={15} className="flex-shrink-0 mt-0.5" style={{ color: active ? '#1e293b' : '#94a3b8' }} />
                <div>
                  <p className="text-xs font-semibold" style={{ color: active ? '#0f172a' : '#334155' }}>{label}</p>
                  <p className="text-[11px] mt-0.5" style={{ color: '#94a3b8' }}>{desc}</p>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Subject */}
      <div>
        <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wider" style={{ color: '#64748b' }}>Subject</label>
        <select style={selectCls} value={form.subject_id}
          onChange={e => setForm(f => ({ ...f, subject_id: e.target.value, topic_id: '' }))}
          onFocus={focusStyle} onBlur={blurStyle}
        >
          <option value="">Select a subject…</option>
          {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      {/* Topic */}
      <div>
        <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wider" style={{ color: '#64748b' }}>Topic</label>
        <select style={{ ...selectCls, opacity: selectedSubject ? 1 : 0.5 }} value={form.topic_id}
          onChange={e => setForm(f => ({ ...f, topic_id: e.target.value }))}
          onFocus={focusStyle} onBlur={blurStyle}
          disabled={!selectedSubject}
        >
          <option value="">Select a topic…</option>
          {selectedSubject?.topics.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      </div>

      {/* Difficulty + count */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wider" style={{ color: '#64748b' }}>Difficulty</label>
          <select style={selectCls} value={form.difficulty}
            onChange={e => setForm(f => ({ ...f, difficulty: e.target.value }))}
            onFocus={focusStyle} onBlur={blurStyle}
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium (adaptive)</option>
            <option value="hard">Hard</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wider" style={{ color: '#64748b' }}>Questions</label>
          <input type="number" min="3" max="15" className="input-dark w-full" value={form.question_count}
            onChange={e => setForm(f => ({ ...f, question_count: e.target.value }))} />
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-sm px-3 py-2.5 rounded-xl animate-fade-in"
          style={{ color: '#dc2626', background: 'rgba(220,38,38,0.06)', border: '1px solid rgba(220,38,38,0.2)' }}
        >
          <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: '#dc2626' }} />
          {error}
        </div>
      )}

      <button type="submit" disabled={!form.topic_id || loading} className="btn-primary w-full">
        {loading ? <><Loader2 size={16} className="animate-spin" /> Generating quiz…</> : <><Sparkles size={15} /> Generate Quiz</>}
      </button>
    </form>
  )
}
