import { useEffect, useRef } from 'react'
import { useSelector } from 'react-redux'
import MessageBubble from './MessageBubble'
import { useSpeech } from '../../hooks/useSpeech'
import { Bot } from 'lucide-react'

export default function ChatWindow({ sessionId }) {
  const bottomRef = useRef(null)
  const messages = useSelector(s => s.chat.messages[sessionId] || [])
  const streamingContent = useSelector(s => s.chat.streamingContent)
  const isStreaming = useSelector(s => s.chat.isStreaming)
  const { speak, cancelSpeech } = useSpeech()

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, streamingContent])

  const handleSpeak = (text, onEnd) => {
    if (!window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const plain = text.replace(/#{1,6}\s/g,'').replace(/\*\*(.+?)\*\*/g,'$1').replace(/\*(.+?)\*/g,'$1').replace(/`(.+?)`/g,'$1').replace(/```[\s\S]*?```/g,'code block').trim()
    const u = new SpeechSynthesisUtterance(plain)
    u.rate = 0.9; u.onend = onEnd; u.onerror = onEnd
    window.speechSynthesis.speak(u)
  }

  return (
    <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4 scrollbar-thin" style={{ background: '#f0f2f7' }}>
      {messages.length === 0 && !isStreaming && (
        <div className="flex flex-col items-center justify-center h-full text-center py-16 animate-scale-in">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
            style={{ background: '#ffffff', border: '1px solid rgba(15,23,42,0.1)', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}
          >
            <Bot size={26} style={{ color: '#94a3b8' }} />
          </div>
          <h3 className="font-semibold mb-2" style={{ color: '#1e293b' }}>Your AI Tutor is ready</h3>
          <p className="text-sm max-w-xs leading-relaxed" style={{ color: '#64748b' }}>
            Ask anything about any subject. I'll explain, quiz you, and adapt to your level.
          </p>
          <p className="text-xs mt-3" style={{ color: '#94a3b8' }}>Hover over replies to read them aloud</p>
        </div>
      )}

      {messages.map((msg, i) => (
        <MessageBubble key={msg.id || i} role={msg.role} content={msg.content}
          onSpeak={msg.role === 'assistant' ? handleSpeak : null} />
      ))}

      {isStreaming && streamingContent && <MessageBubble role="assistant" content={streamingContent} />}

      {isStreaming && !streamingContent && (
        <div className="flex gap-3 animate-fade-in">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: '#ffffff', border: '1px solid rgba(15,23,42,0.1)' }}
          >
            <Bot size={13} style={{ color: '#94a3b8' }} />
          </div>
          <div className="px-4 py-3 rounded-xl" style={{ background: '#ffffff', border: '1px solid rgba(15,23,42,0.08)', borderTopLeftRadius: '4px' }}>
            <div className="flex gap-1.5">
              {[0,150,300].map(d => (
                <span key={d} className="w-1.5 h-1.5 rounded-full animate-pulse-subtle"
                  style={{ backgroundColor: '#94a3b8', animationDelay: `${d}ms` }} />
              ))}
            </div>
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  )
}
