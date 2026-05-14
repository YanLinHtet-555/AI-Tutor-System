import { useEffect, useState, useMemo } from 'react'
import Layout from '../components/layout/Layout'
import TopicCard from '../components/learning-path/TopicCard'
import { getMyPath, recalculate } from '../api/learningPath'
import { Loader2, RefreshCw, Map, CheckCircle, Lock } from 'lucide-react'

function getLevel(name) {
  if (name.startsWith('Kid ')) return 'Kid'
  if (name.startsWith('High School ')) return 'High School'
  if (name.startsWith('University ') || ['Calculus','Linear Algebra','Economics','Psychology'].includes(name)) return 'University'
  return 'Graduate'
}

const selectStyle = {
  background: '#f1f4f9',
  border: '1px solid rgba(15,23,42,0.1)',
  borderRadius: '0.625rem',
  padding: '0.45rem 0.875rem',
  fontSize: '0.8rem',
  color: '#1e293b',
  outline: 'none',
  cursor: 'pointer',
  appearance: 'none',
}

export default function LearningPathPage() {
  const [path, setPath] = useState(null)
  const [loading, setLoading] = useState(true)
  const [recalcing, setRecalcing] = useState(false)
  const [subjectFilter, setSubjectFilter] = useState('all')

  const loadPath = () => getMyPath().then(setPath).finally(() => setLoading(false))
  useEffect(() => { loadPath() }, [])

  const handleRecalculate = async () => {
    setRecalcing(true)
    try { setPath(await recalculate()) } finally { setRecalcing(false) }
  }

  const subjects = useMemo(() => {
    if (!path?.items?.length) return []
    return [...new Set(path.items.map(i => i.subject_name))].sort()
  }, [path])

  const filtered = useMemo(() => {
    if (!path?.items?.length) return []
    return subjectFilter === 'all' ? path.items : path.items.filter(i => i.subject_name === subjectFilter)
  }, [path, subjectFilter])

  const ready   = filtered.filter(i => !i.has_prereq_gap)
  const blocked = filtered.filter(i =>  i.has_prereq_gap)

  const card = { background: '#ffffff', border: '1px solid rgba(15,23,42,0.08)', boxShadow: '0 1px 3px rgba(0,0,0,0.05), 0 4px 12px rgba(0,0,0,0.04)' }

  return (
    <Layout>
      <div className="p-6 max-w-3xl mx-auto animate-fade-in">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Map size={15} style={{ color: '#94a3b8' }} />
              <span className="text-xs uppercase tracking-widest" style={{ color: '#94a3b8' }}>Personalized</span>
            </div>
            <h1 className="text-2xl font-bold" style={{ color: '#0f172a' }}>Learning Path</h1>
            <p className="text-sm mt-1" style={{ color: '#64748b' }}>Your AI-curated study roadmap</p>
          </div>
          <button onClick={handleRecalculate} disabled={recalcing} className="btn-ghost flex items-center gap-2 text-sm">
            <RefreshCw size={14} className={recalcing ? 'animate-spin' : ''} />
            Recalculate
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 size={32} className="animate-spin" style={{ color: '#475569' }} />
          </div>
        ) : !path?.items?.length ? (
          <div className="flex flex-col items-center justify-center py-16 text-center rounded-2xl animate-scale-in" style={card}>
            <Map size={48} className="mb-3" style={{ color: '#cbd5e1' }} />
            <p className="font-semibold" style={{ color: '#0f172a' }}>No learning path yet</p>
            <p className="text-sm mt-1 max-w-xs" style={{ color: '#64748b' }}>Click Recalculate to generate your personalized study roadmap</p>
            <button onClick={handleRecalculate} disabled={recalcing} className="btn-primary mt-5 gap-2">
              {recalcing && <Loader2 size={14} className="animate-spin" />}
              Generate Path
            </button>
          </div>
        ) : (
          <>
            {subjects.length > 1 && (
              <div className="flex items-center gap-3 mb-5">
                <label className="text-xs font-semibold uppercase tracking-wider whitespace-nowrap" style={{ color: '#64748b' }}>Subject:</label>
                <select style={selectStyle} value={subjectFilter} onChange={e => setSubjectFilter(e.target.value)}>
                  <option value="all">All subjects ({path.items.length})</option>
                  {subjects.map(s => (
                    <option key={s} value={s}>{s} ({path.items.filter(i => i.subject_name === s).length})</option>
                  ))}
                </select>
              </div>
            )}

            {ready.length > 0 && (
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle size={14} style={{ color: '#16a34a' }} />
                  <h2 className="text-xs font-bold uppercase tracking-widest" style={{ color: '#16a34a' }}>
                    Ready to Learn ({ready.length})
                  </h2>
                </div>
                <div className="space-y-3">
                  {ready.map((item, idx) => (
                    <div key={item.topic_id} style={{ animationDelay: `${idx * 50}ms` }}>
                      <TopicCard item={item} level={getLevel(item.subject_name)} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {blocked.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Lock size={14} style={{ color: '#94a3b8' }} />
                  <h2 className="text-xs font-bold uppercase tracking-widest" style={{ color: '#94a3b8' }}>
                    Prerequisites Needed ({blocked.length})
                  </h2>
                </div>
                <div className="space-y-3">
                  {blocked.map((item, idx) => (
                    <div key={item.topic_id} style={{ animationDelay: `${idx * 50}ms` }}>
                      <TopicCard item={item} level={getLevel(item.subject_name)} blocked />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  )
}
