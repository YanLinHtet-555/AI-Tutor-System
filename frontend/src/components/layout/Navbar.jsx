import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { BookOpen, LogOut, User, Cpu, Menu, X, Smartphone, Monitor } from 'lucide-react'

export default function Navbar({ onToggle, sidebarOpen, isMobile, forcedView, onToggleView }) {
  const { user, logout } = useAuth()

  return (
    <header className="sticky top-0 z-50 px-4 py-3 flex items-center justify-between"
      style={{
        background: 'rgba(255,255,255,0.92)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(15,23,42,0.08)',
        boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
        minHeight: '56px',
      }}
    >
      {/* Left: sidebar toggle + logo */}
      <div className="flex items-center gap-2">
        <button
          onClick={onToggle}
          className="p-2 rounded-lg transition-all duration-200 flex-shrink-0"
          style={{ color: '#64748b' }}
          onMouseEnter={e => { e.currentTarget.style.background='rgba(15,23,42,0.06)'; e.currentTarget.style.color='#334155' }}
          onMouseLeave={e => { e.currentTarget.style.background=''; e.currentTarget.style.color='#64748b' }}
          title={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
        >
          {sidebarOpen && !isMobile ? <X size={18} /> : <Menu size={18} />}
        </button>

        <Link to="/dashboard" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-300 group-hover:scale-105"
            style={{
              background: 'linear-gradient(135deg, #1e293b, #334155, #475569)',
              boxShadow: '0 4px 10px rgba(15,23,42,0.3), inset 0 1px 0 rgba(255,255,255,0.15)',
            }}
          >
            <BookOpen size={15} className="text-white" />
          </div>
          <span className="font-semibold text-base tracking-tight text-gradient-silver hidden sm:inline">AI Tutor</span>
        </Link>
      </div>

      {/* Right: view toggle + model badge + user + logout */}
      <div className="flex items-center gap-2 sm:gap-3">

        {/* View mode toggle button */}
        <div className="flex items-center gap-1 rounded-lg p-1"
          style={{ background: 'rgba(15,23,42,0.04)', border: '1px solid rgba(15,23,42,0.08)' }}
        >
          {/* Desktop view */}
          <button
            onClick={() => !isMobile ? null : onToggleView()}
            className="flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-semibold transition-all duration-200"
            style={!isMobile ? {
              background: 'linear-gradient(135deg, #1e293b, #334155)',
              color: '#ffffff',
              boxShadow: '0 2px 6px rgba(15,23,42,0.2)',
            } : {
              color: '#94a3b8',
            }}
            onMouseEnter={e => { if (isMobile) { e.currentTarget.style.color='#334155'; e.currentTarget.style.background='rgba(15,23,42,0.06)' } }}
            onMouseLeave={e => { if (isMobile) { e.currentTarget.style.color='#94a3b8'; e.currentTarget.style.background='' } }}
            title="Desktop view"
          >
            <Monitor size={13} />
            <span className="hidden sm:inline">Desktop</span>
          </button>

          {/* Mobile view */}
          <button
            onClick={() => isMobile ? null : onToggleView()}
            className="flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-semibold transition-all duration-200"
            style={isMobile ? {
              background: 'linear-gradient(135deg, #1e293b, #334155)',
              color: '#ffffff',
              boxShadow: '0 2px 6px rgba(15,23,42,0.2)',
            } : {
              color: '#94a3b8',
            }}
            onMouseEnter={e => { if (!isMobile) { e.currentTarget.style.color='#334155'; e.currentTarget.style.background='rgba(15,23,42,0.06)' } }}
            onMouseLeave={e => { if (!isMobile) { e.currentTarget.style.color='#94a3b8'; e.currentTarget.style.background='' } }}
            title="Mobile view"
          >
            <Smartphone size={13} />
            <span className="hidden sm:inline">Mobile</span>
          </button>
        </div>

        {/* Forced mode indicator */}
        {forcedView && (
          <button
            onClick={() => onToggleView()}
            className="hidden md:flex items-center gap-1 text-[10px] px-2 py-1 rounded-md font-semibold uppercase tracking-wider transition-all"
            style={{ background: 'rgba(217,119,6,0.1)', color: '#d97706', border: '1px solid rgba(217,119,6,0.2)' }}
            title="Click to reset to auto"
          >
            forced · reset
          </button>
        )}

        {/* Model badge */}
        <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-md"
          style={{ background: 'rgba(15,23,42,0.04)', border: '1px solid rgba(15,23,42,0.08)' }}
        >
          <Cpu size={11} className="animate-pulse-subtle" style={{ color: '#64748b' }} />
          <span className="text-xs" style={{ color: '#64748b' }}>Groq LLaMA 3.3</span>
        </div>

        {user && (
          <div className="flex items-center gap-2 px-2 sm:px-3 py-1.5 rounded-lg"
            style={{ background: 'rgba(15,23,42,0.04)', border: '1px solid rgba(15,23,42,0.08)' }}
          >
            <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #334155, #475569)' }}
            >
              <User size={11} className="text-white" />
            </div>
            <span className="text-sm font-medium hidden sm:inline" style={{ color: '#1e293b' }}>{user.username}</span>
            <span className="badge badge-grey capitalize hidden sm:inline">{user.role}</span>
          </div>
        )}

        <button
          onClick={logout}
          className="flex items-center gap-1.5 text-sm px-2 sm:px-3 py-1.5 rounded-lg transition-all duration-200"
          style={{ color: '#64748b' }}
          onMouseEnter={e => { e.currentTarget.style.color='#dc2626'; e.currentTarget.style.background='rgba(220,38,38,0.06)'; e.currentTarget.style.border='1px solid rgba(220,38,38,0.15)' }}
          onMouseLeave={e => { e.currentTarget.style.color='#64748b'; e.currentTarget.style.background=''; e.currentTarget.style.border='' }}
        >
          <LogOut size={14} />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  )
}
