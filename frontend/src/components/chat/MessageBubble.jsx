import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import { Bot, User, Volume2, VolumeX } from 'lucide-react'

export default function MessageBubble({ role, content, onSpeak }) {
  const isUser = role === 'user'
  const [speaking, setSpeaking] = useState(false)

  const handleSpeak = () => {
    if (speaking) { window.speechSynthesis?.cancel(); setSpeaking(false); return }
    if (!window.speechSynthesis || !onSpeak) return
    setSpeaking(true)
    onSpeak(content, () => setSpeaking(false))
  }

  return (
    <div className={`flex gap-3 group animate-fade-in ${isUser ? 'flex-row-reverse' : ''}`}>
      <div className="flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center"
        style={isUser
          ? { background: 'linear-gradient(135deg, #334155, #475569)', boxShadow: '0 2px 6px rgba(15,23,42,0.2)' }
          : { background: '#ffffff', border: '1px solid rgba(15,23,42,0.1)', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }
        }
      >
        {isUser ? <User size={13} className="text-white" /> : <Bot size={13} style={{ color: '#64748b' }} />}
      </div>

      <div className={`flex flex-col gap-1 max-w-[78%] ${isUser ? 'items-end' : 'items-start'}`}>
        <div className="px-4 py-3 rounded-xl text-sm leading-relaxed"
          style={isUser ? {
            background: 'linear-gradient(135deg, #334155, #475569)',
            color: '#ffffff',
            borderTopRightRadius: '4px',
            boxShadow: '0 4px 12px rgba(15,23,42,0.2)',
          } : {
            background: '#ffffff',
            border: '1px solid rgba(15,23,42,0.08)',
            color: '#1e293b',
            borderTopLeftRadius: '4px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
          }}
        >
          {isUser
            ? <p>{content}</p>
            : <div className="prose prose-sm max-w-none prose-pre:bg-slate-100 prose-pre:border prose-pre:border-black/10 prose-code:text-slate-700 prose-headings:text-slate-900 prose-p:text-slate-700">
                <ReactMarkdown>{content}</ReactMarkdown>
              </div>
          }
        </div>

        {!isUser && onSpeak && (
          <button onClick={handleSpeak}
            className="flex items-center gap-1 text-[11px] px-2 py-1 rounded-md transition-all opacity-0 group-hover:opacity-100"
            style={speaking
              ? { color: '#334155', background: 'rgba(15,23,42,0.08)', border: '1px solid rgba(15,23,42,0.15)' }
              : { color: '#94a3b8' }
            }
            onMouseEnter={e => { if (!speaking) e.currentTarget.style.color='#475569' }}
            onMouseLeave={e => { if (!speaking) e.currentTarget.style.color='#94a3b8' }}
          >
            {speaking ? <VolumeX size={11} /> : <Volume2 size={11} />}
            {speaking ? 'Stop' : 'Read aloud'}
          </button>
        )}
      </div>
    </div>
  )
}
