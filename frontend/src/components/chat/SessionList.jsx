import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { removeSession, setActiveSession } from '../../store/chatSlice'
import { deleteSession } from '../../api/chat'
import { Plus, Trash2, MessageSquare } from 'lucide-react'

export default function SessionList({ onNewChat }) {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const sessions = useSelector(s => s.chat.sessions)
  const activeId = useSelector(s => s.chat.activeSessionId)

  const handleDelete = async (e, id) => {
    e.stopPropagation()
    await deleteSession(id)
    dispatch(removeSession(id))
  }

  const handleSelect = (session) => {
    dispatch(setActiveSession(session.id))
    navigate(`/chat/${session.id}`)
  }

  return (
    <div className="w-56 flex-shrink-0 flex flex-col"
      style={{ background: '#f5f7fc', borderRight: '1px solid rgba(15,23,42,0.07)' }}
    >
      <div className="p-3">
        <button onClick={onNewChat} className="btn-primary w-full gap-2 text-sm" style={{ padding: '0.55rem 1rem' }}>
          <Plus size={14} /> New Chat
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-2 space-y-0.5 scrollbar-thin">
        {sessions.length === 0 && (
          <p className="text-xs text-center py-8 px-3 leading-relaxed" style={{ color: '#cbd5e1' }}>
            No chats yet. Start a conversation.
          </p>
        )}
        {sessions.map((session, idx) => (
          <div key={session.id} onClick={() => handleSelect(session)}
            className="group flex items-center gap-2 px-3 py-2.5 rounded-lg cursor-pointer text-xs transition-all duration-150 animate-slide-right"
            style={{
              animationDelay: `${idx * 30}ms`,
              background: activeId === session.id ? 'rgba(15,23,42,0.07)' : 'transparent',
              color: activeId === session.id ? '#0f172a' : '#64748b',
              borderLeft: `2px solid ${activeId === session.id ? 'rgba(15,23,42,0.35)' : 'transparent'}`,
            }}
            onMouseEnter={e => { if (activeId !== session.id) { e.currentTarget.style.background='rgba(15,23,42,0.04)'; e.currentTarget.style.color='#334155' } }}
            onMouseLeave={e => { if (activeId !== session.id) { e.currentTarget.style.background='transparent'; e.currentTarget.style.color='#64748b' } }}
          >
            <MessageSquare size={12} className="flex-shrink-0 opacity-60" />
            <span className="flex-1 truncate">{session.title}</span>
            <button onClick={e => handleDelete(e, session.id)}
              className="opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ color: '#94a3b8' }}
              onMouseEnter={e => e.currentTarget.style.color='#dc2626'}
              onMouseLeave={e => e.currentTarget.style.color='#94a3b8'}
            >
              <Trash2 size={12} />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
