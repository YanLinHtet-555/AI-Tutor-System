import { useEffect, useState } from 'react'
import Layout from '../components/layout/Layout'
import { listUsers } from '../api/users'
import { listSubjects, createSubject, createTopic } from '../api/subjects'
import { Users, Plus, BookOpen, Settings } from 'lucide-react'

const card = { background: '#ffffff', border: '1px solid rgba(15,23,42,0.08)', boxShadow: '0 1px 3px rgba(0,0,0,0.05), 0 4px 12px rgba(0,0,0,0.04)' }

const inputStyle = {
  background: '#f1f4f9',
  border: '1px solid rgba(15,23,42,0.1)',
  borderRadius: '0.625rem',
  padding: '0.625rem 0.875rem',
  fontSize: '0.875rem',
  color: '#0f172a',
  width: '100%',
  outline: 'none',
}
const selectStyle = { ...inputStyle, cursor: 'pointer', appearance: 'none' }

export default function AdminPage() {
  const [users, setUsers] = useState([])
  const [subjects, setSubjects] = useState([])
  const [subjectForm, setSubjectForm] = useState({ name: '', description: '' })
  const [topicForm, setTopicForm] = useState({ subject_id: '', name: '', order_index: 0 })
  const [tab, setTab] = useState('users')

  useEffect(() => {
    listUsers().then(setUsers).catch(() => {})
    listSubjects().then(setSubjects).catch(() => {})
  }, [])

  const handleAddSubject = async (e) => {
    e.preventDefault()
    const s = await createSubject(subjectForm)
    setSubjects(prev => [...prev, { ...s, topics: [] }])
    setSubjectForm({ name: '', description: '' })
  }
  const handleAddTopic = async (e) => {
    e.preventDefault()
    await createTopic({ ...topicForm, subject_id: Number(topicForm.subject_id), order_index: Number(topicForm.order_index) })
    listSubjects().then(setSubjects)
    setTopicForm({ subject_id: '', name: '', order_index: 0 })
  }

  const focusStyle = (e) => { e.target.style.borderColor = 'rgba(71,85,105,0.4)'; e.target.style.background = '#ffffff'; e.target.style.boxShadow = '0 0 0 3px rgba(71,85,105,0.1)' }
  const blurStyle  = (e) => { e.target.style.borderColor = 'rgba(15,23,42,0.1)'; e.target.style.background = '#f1f4f9'; e.target.style.boxShadow = '' }

  return (
    <Layout>
      <div className="p-6 max-w-5xl mx-auto animate-fade-in">
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-1">
            <Settings size={15} style={{ color: '#94a3b8' }} />
            <span className="text-xs uppercase tracking-widest" style={{ color: '#94a3b8' }}>Admin</span>
          </div>
          <h1 className="text-2xl font-bold" style={{ color: '#0f172a' }}>Admin Panel</h1>
        </div>

        <div className="flex gap-2 mb-6">
          {['users', 'subjects'].map(t => (
            <button key={t} onClick={() => setTab(t)}
              className="px-4 py-1.5 rounded-full text-sm font-semibold capitalize transition-all"
              style={tab === t ? {
                background: 'linear-gradient(135deg, #1e293b, #334155, #475569)',
                color: '#ffffff',
                boxShadow: '0 4px 10px rgba(15,23,42,0.25)',
              } : {
                background: 'rgba(15,23,42,0.05)',
                color: '#64748b',
                border: '1px solid rgba(15,23,42,0.08)',
              }}
            >{t}</button>
          ))}
        </div>

        {tab === 'users' && (
          <div className="rounded-xl overflow-hidden animate-slide-up" style={card}>
            <div className="flex items-center gap-2 px-5 py-4" style={{ borderBottom: '1px solid rgba(15,23,42,0.07)', background: '#f7f8fc' }}>
              <Users size={15} style={{ color: '#475569' }} />
              <span className="font-semibold text-sm" style={{ color: '#334155' }}>{users.length} Users</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs uppercase tracking-wider" style={{ borderBottom: '1px solid rgba(15,23,42,0.07)', background: '#f7f8fc', color: '#64748b' }}>
                    {['ID','Name','Email','Username','Role','Status'].map(h => (
                      <th key={h} className="px-4 py-3 text-left font-semibold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {users.map((u, idx) => (
                    <tr key={u.id} className="transition-colors animate-slide-up"
                      style={{ borderBottom: '1px solid rgba(15,23,42,0.05)', animationDelay: `${idx * 30}ms` }}
                      onMouseEnter={e => e.currentTarget.style.background='rgba(15,23,42,0.02)'}
                      onMouseLeave={e => e.currentTarget.style.background='transparent'}
                    >
                      <td className="px-4 py-3" style={{ color: '#94a3b8' }}>{u.id}</td>
                      <td className="px-4 py-3 font-medium" style={{ color: '#0f172a' }}>{u.full_name || '—'}</td>
                      <td className="px-4 py-3" style={{ color: '#475569' }}>{u.email}</td>
                      <td className="px-4 py-3" style={{ color: '#475569' }}>@{u.username}</td>
                      <td className="px-4 py-3"><span className="badge badge-grey capitalize">{u.role}</span></td>
                      <td className="px-4 py-3">
                        <span className={`badge ${u.is_active ? 'badge-green' : 'badge-red'}`}>
                          {u.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'subjects' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              {[
                { title: 'Add Subject', icon: Plus, onSubmit: handleAddSubject, fields: [
                  { placeholder: 'Subject name', value: subjectForm.name, onChange: e => setSubjectForm(f => ({ ...f, name: e.target.value })), required: true },
                  { placeholder: 'Description (optional)', value: subjectForm.description, onChange: e => setSubjectForm(f => ({ ...f, description: e.target.value })) },
                ]},
                { title: 'Add Topic', icon: Plus, onSubmit: handleAddTopic, selectField: true },
              ].map(({ title, icon: Icon, onSubmit, fields, selectField }) => (
                <div key={title} className="rounded-xl p-5 animate-slide-up" style={card}>
                  <h2 className="font-semibold text-sm mb-4 flex items-center gap-2" style={{ color: '#1e293b' }}>
                    <Icon size={14} style={{ color: '#475569' }} /> {title}
                  </h2>
                  <form onSubmit={onSubmit} className="space-y-3">
                    {fields?.map((f, i) => (
                      <input key={i} style={inputStyle} placeholder={f.placeholder} value={f.value}
                        onChange={f.onChange} required={f.required}
                        onFocus={focusStyle} onBlur={blurStyle}
                      />
                    ))}
                    {selectField && (
                      <>
                        <select style={selectStyle} value={topicForm.subject_id}
                          onChange={e => setTopicForm(f => ({ ...f, subject_id: e.target.value }))}
                          onFocus={focusStyle} onBlur={blurStyle} required>
                          <option value="">Select subject…</option>
                          {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                        <input style={inputStyle} placeholder="Topic name" value={topicForm.name}
                          onChange={e => setTopicForm(f => ({ ...f, name: e.target.value }))} required
                          onFocus={focusStyle} onBlur={blurStyle}
                        />
                        <input type="number" style={inputStyle} placeholder="Order index" value={topicForm.order_index}
                          onChange={e => setTopicForm(f => ({ ...f, order_index: e.target.value }))}
                          onFocus={focusStyle} onBlur={blurStyle}
                        />
                      </>
                    )}
                    <button type="submit" className="btn-primary w-full">Add {title.replace('Add ','')}</button>
                  </form>
                </div>
              ))}
            </div>

            <div className="rounded-xl p-5 animate-slide-up" style={{ ...card, animationDelay: '100ms' }}>
              <h2 className="font-semibold text-sm mb-4 flex items-center gap-2" style={{ color: '#1e293b' }}>
                <BookOpen size={14} style={{ color: '#475569' }} /> Subjects & Topics
              </h2>
              <div className="space-y-4 max-h-96 overflow-y-auto scrollbar-thin pr-1">
                {subjects.map(s => (
                  <div key={s.id}>
                    <p className="font-semibold text-sm" style={{ color: '#0f172a' }}>{s.name}</p>
                    {s.topics.length > 0 ? (
                      <ul className="mt-1.5 ml-3 space-y-1">
                        {s.topics.map(t => (
                          <li key={t.id} className="flex items-center gap-2 text-xs" style={{ color: '#64748b' }}>
                            <span className="w-1 h-1 rounded-full flex-shrink-0" style={{ backgroundColor: '#94a3b8' }} />{t.name}
                          </li>
                        ))}
                      </ul>
                    ) : <p className="text-xs ml-3 mt-1" style={{ color: '#cbd5e1' }}>No topics yet</p>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  )
}
