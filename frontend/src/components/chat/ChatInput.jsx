import { useState, useRef, useEffect } from 'react'
import { Send, Mic, MicOff, BookOpen, ClipboardList, Code2, ListOrdered } from 'lucide-react'
import { useSpeech } from '../../hooks/useSpeech'

const MODES = [
  { id: 'explain',       label: 'Explain',      Icon: BookOpen,       title: 'Subject Explanation' },
  { id: 'homework',      label: 'Homework',     Icon: ClipboardList,  title: 'Homework Help' },
  { id: 'coding',        label: 'Coding',       Icon: Code2,          title: 'Coding Assistance' },
  { id: 'step_by_step',  label: 'Step-by-step', Icon: ListOrdered,    title: 'Step-by-step Solving' },
]

export default function ChatInput({ onSend, disabled }) {
  const [text, setText] = useState('')
  const [mode, setMode] = useState('explain')
  const textareaRef = useRef(null)
  const { isListening, startListening, stopListening } = useSpeech()

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`
    }
  }, [text])

  const handleSend = () => {
    const msg = text.trim()
    if (!msg || disabled) return
    onSend(msg, mode)
    setText('')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() }
  }

  const handleMic = () => {
    if (isListening) stopListening()
    else startListening(t => setText(p => p ? `${p} ${t}` : t))
  }

  return (
    <div className="p-4" style={{ background: '#f5f7fc', borderTop: '1px solid rgba(15,23,42,0.07)' }}>
      {/* Mode selector */}
      <div className="flex items-center gap-1.5 mb-3 flex-wrap">
        <span className="text-[10px] uppercase tracking-widest font-semibold flex-shrink-0" style={{ color: '#94a3b8' }}>Mode:</span>
        {MODES.map(({ id, label, Icon, title }) => {
          const active = mode === id
          return (
            <button
              key={id}
              onClick={() => setMode(id)}
              title={title}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all duration-200"
              style={active ? {
                background: 'linear-gradient(135deg, #1e293b, #334155)',
                color: '#ffffff',
                boxShadow: '0 2px 6px rgba(15,23,42,0.2)',
              } : {
                background: 'rgba(15,23,42,0.04)',
                border: '1px solid rgba(15,23,42,0.08)',
                color: '#64748b',
              }}
              onMouseEnter={e => { if (!active) { e.currentTarget.style.background='rgba(15,23,42,0.08)'; e.currentTarget.style.color='#334155' } }}
              onMouseLeave={e => { if (!active) { e.currentTarget.style.background='rgba(15,23,42,0.04)'; e.currentTarget.style.color='#64748b' } }}
            >
              <Icon size={11} />
              <span className="hidden sm:inline">{label}</span>
            </button>
          )
        })}
      </div>

      {/* Text input */}
      <div className="flex items-end gap-2 rounded-xl px-3 py-2 transition-all duration-200"
        style={{
          background: isListening ? 'rgba(220,38,38,0.04)' : '#ffffff',
          border: isListening ? '1px solid rgba(220,38,38,0.25)' : '1px solid rgba(15,23,42,0.1)',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        }}
        onFocus={e => { if (!isListening) { e.currentTarget.style.borderColor='rgba(71,85,105,0.35)'; e.currentTarget.style.boxShadow='0 0 0 3px rgba(71,85,105,0.08)' } }}
        onBlur={e => { if (!isListening) { e.currentTarget.style.borderColor='rgba(15,23,42,0.1)'; e.currentTarget.style.boxShadow='0 1px 3px rgba(0,0,0,0.05)' } }}
      >
        <textarea
          ref={textareaRef}
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={isListening ? 'Listening…' : `Ask your tutor anything…`}
          rows={1}
          className="flex-1 bg-transparent resize-none outline-none text-sm"
          style={{ color: '#0f172a', padding: '0.25rem 0' }}
          disabled={disabled}
        />
        <div className="flex items-center gap-1.5 pb-0.5 flex-shrink-0">
          <button onClick={handleMic} className="p-1.5 rounded-lg transition-all"
            style={isListening ? { background:'rgba(220,38,38,0.1)', color:'#dc2626' } : { color:'#94a3b8' }}
            onMouseEnter={e => { if (!isListening) e.currentTarget.style.color='#475569' }}
            onMouseLeave={e => { if (!isListening) e.currentTarget.style.color='#94a3b8' }}
          >
            {isListening ? <MicOff size={16} /> : <Mic size={16} />}
          </button>
          <button onClick={handleSend} disabled={!text.trim() || disabled}
            className="p-1.5 rounded-lg transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            style={{ background: 'linear-gradient(135deg, #1e293b, #334155, #475569)', boxShadow: '0 2px 6px rgba(15,23,42,0.25)' }}
          >
            <Send size={15} className="text-white" />
          </button>
        </div>
      </div>
      <p className="text-center mt-1.5 text-[10px] uppercase tracking-wider" style={{ color: '#cbd5e1' }}>
        Enter to send · Shift+Enter for new line
      </p>
    </div>
  )
}
