import { useEffect, useState } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import Layout from '../components/layout/Layout'
import SessionList from '../components/chat/SessionList'
import ChatWindow from '../components/chat/ChatWindow'
import ChatInput from '../components/chat/ChatInput'
import { useChatSocket } from '../hooks/useChatSocket'
import { getSessions, createSession, getSession } from '../api/chat'
import { getMyAnalytics } from '../api/analytics'
import { setSessions, addSession, setActiveSession, setMessages } from '../store/chatSlice'
import { MessageSquare, Plus, TrendingUp, AlertCircle, Flame, GraduationCap } from 'lucide-react'

const LEVEL_LABELS = { kid: 'Kid', high_school: 'High School', university: 'University', graduate: 'Graduate' }
const LEVEL_BADGE = { kid: 'badge-green', high_school: 'badge-blue', university: 'badge-grey', graduate: 'badge-amber' }

function detectLevel(bySubject) {
  if (!bySubject?.length) return null
  const top = [...bySubject].sort((a, b) => b.attempt_count - a.attempt_count)[0]
  const name = top.subject_name
  if (name.startsWith('Kid ')) return 'kid'
  if (name.startsWith('High School ')) return 'high_school'
  if (name.startsWith('University ')) return 'university'
  return 'graduate'
}

function StudentContextBar({ profile }) {
  if (!profile) return null
  const { level, avgScore, streak, weakCount } = profile

  return (
    <div className="flex items-center gap-3 px-4 py-2 flex-wrap"
      style={{
        background: 'rgba(15,23,42,0.03)',
        borderBottom: '1px solid rgba(15,23,42,0.06)',
      }}
    >
      <div className="flex items-center gap-1.5">
        <GraduationCap size={11} style={{ color: '#64748b' }} />
        <span className="text-[10px] uppercase tracking-widest font-semibold" style={{ color: '#94a3b8' }}>AI adapts to:</span>
      </div>

      {level && (
        <span className={`badge ${LEVEL_BADGE[level] || 'badge-grey'} text-[10px]`}>
          {LEVEL_LABELS[level]}
        </span>
      )}

      {avgScore !== null && avgScore !== undefined && (
        <div className="flex items-center gap-1">
          <TrendingUp size={10} style={{ color: '#64748b' }} />
          <span className="text-[10px] font-semibold" style={{ color: '#475569' }}>{avgScore.toFixed(0)}% avg</span>
        </div>
      )}

      {streak >= 2 && (
        <div className="flex items-center gap-1">
          <Flame size={10} style={{ color: '#d97706' }} />
          <span className="text-[10px] font-semibold" style={{ color: '#d97706' }}>{streak}d streak</span>
        </div>
      )}

      {weakCount > 0 && (
        <div className="flex items-center gap-1">
          <AlertCircle size={10} style={{ color: '#dc2626' }} />
          <span className="text-[10px] font-semibold" style={{ color: '#dc2626' }}>{weakCount} weak topic{weakCount !== 1 ? 's' : ''}</span>
        </div>
      )}
    </div>
  )
}

export default function ChatPage() {
  const { sessionId } = useParams()
  const [searchParams] = useSearchParams()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const activeSessionId = useSelector(s => s.chat.activeSessionId)
  const isStreaming = useSelector(s => s.chat.isStreaming)
  const { sendMessage } = useChatSocket(activeSessionId)
  const [studentProfile, setStudentProfile] = useState(null)

  useEffect(() => {
    getSessions().then(sessions => {
      dispatch(setSessions(sessions))
      if (sessionId) {
        dispatch(setActiveSession(Number(sessionId)))
        getSession(Number(sessionId)).then(s => {
          dispatch(setMessages({ sessionId: s.id, messages: s.messages }))
        }).catch(() => {})
      }
    }).catch(() => {})
  }, [dispatch, sessionId])

  useEffect(() => {
    getMyAnalytics().then(data => {
      const level = detectLevel(data.by_subject)
      const weakTopics = (data.by_topic || []).filter(t => t.mastery_score < 60)
      setStudentProfile({
        level,
        avgScore: data.overall_avg_score,
        streak: data.current_streak_days,
        weakCount: weakTopics.length,
      })
    }).catch(() => {})
  }, [])

  const handleNewChat = async () => {
    const topicId = searchParams.get('topic_id')
    const session = await createSession({ topic_id: topicId ? Number(topicId) : null })
    dispatch(addSession(session))
    dispatch(setActiveSession(session.id))
    navigate(`/chat/${session.id}`)
  }

  return (
    <Layout>
      <div className="flex h-[calc(100vh-56px)]">
        <SessionList onNewChat={handleNewChat} />
        <div className="flex-1 flex flex-col min-w-0" style={{ background: '#f0f2f7' }}>
          {activeSessionId ? (
            <>
              <StudentContextBar profile={studentProfile} />
              <ChatWindow sessionId={activeSessionId} />
              <ChatInput onSend={sendMessage} disabled={isStreaming} />
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-5 animate-scale-in">
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center"
                style={{
                  background: 'linear-gradient(135deg, #e2e8f0, #f1f5f9)',
                  border: '1px solid rgba(15,23,42,0.1)',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                }}
              >
                <MessageSquare size={32} style={{ color: '#64748b' }} />
              </div>
              <div>
                <p className="text-lg font-semibold" style={{ color: '#0f172a' }}>Start a conversation</p>
                <p className="text-sm mt-1" style={{ color: '#64748b' }}>Select a chat or create a new one</p>
              </div>
              <button onClick={handleNewChat} className="btn-primary gap-2">
                <Plus size={15} /> New Chat
              </button>
            </div>
          )}
        </div>
      </div>
    </Layout>
  )
}
