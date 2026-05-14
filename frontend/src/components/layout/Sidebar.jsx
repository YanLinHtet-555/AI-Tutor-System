import { NavLink } from 'react-router-dom'
import { LayoutDashboard, MessageSquare, ClipboardList, BarChart2, Map, Settings } from 'lucide-react'
import { useSelector } from 'react-redux'

const navItems = [
  { to: '/dashboard',     icon: LayoutDashboard, label: 'Dashboard'     },
  { to: '/chat',          icon: MessageSquare,   label: 'AI Tutor'      },
  { to: '/quiz',          icon: ClipboardList,   label: 'Quizzes'       },
  { to: '/analytics',     icon: BarChart2,       label: 'Analytics'     },
  { to: '/learning-path', icon: Map,             label: 'Learning Path' },
]

export default function Sidebar({ isOpen, isMobile }) {
  const user = useSelector(s => s.auth.user)

  const sidebarStyle = isMobile
    ? {
        /* Mobile: fixed overlay, slides in from left */
        position: 'fixed',
        top: '56px',
        left: 0,
        bottom: 0,
        width: '208px',
        zIndex: 40,
        transform: isOpen ? 'translateX(0)' : 'translateX(-100%)',
        transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        background: '#f5f7fc',
        borderRight: '1px solid rgba(15,23,42,0.07)',
        boxShadow: isOpen ? '4px 0 24px rgba(0,0,0,0.1)' : 'none',
      }
    : {
        /* Desktop: collapses in the flex flow */
        width: isOpen ? '208px' : '0',
        minWidth: isOpen ? '208px' : '0',
        overflow: 'hidden',
        flexShrink: 0,
        transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1), min-width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        background: '#f5f7fc',
        borderRight: isOpen ? '1px solid rgba(15,23,42,0.07)' : 'none',
      }

  return (
    <aside className="flex flex-col py-4" style={sidebarStyle}>
      {/* Inner wrapper prevents content from squishing during transition */}
      <div className="flex flex-col flex-1 w-[208px]">
        <nav className="flex flex-col gap-0.5 px-2.5 flex-1">
          {navItems.map(({ to, icon: Icon, label }, idx) => (
            <NavLink key={to} to={to}>
              {({ isActive }) => (
                <div
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer transition-all duration-200"
                  style={{
                    background: isActive ? 'rgba(15,23,42,0.07)' : 'transparent',
                    color: isActive ? '#0f172a' : '#64748b',
                    borderLeft: `2px solid ${isActive ? 'rgba(15,23,42,0.4)' : 'transparent'}`,
                    whiteSpace: 'nowrap',
                  }}
                  onMouseEnter={e => { if (!isActive) { e.currentTarget.style.background='rgba(15,23,42,0.04)'; e.currentTarget.style.color='#334155' } }}
                  onMouseLeave={e => { if (!isActive) { e.currentTarget.style.background='transparent'; e.currentTarget.style.color='#64748b' } }}
                >
                  <Icon size={15} className="flex-shrink-0" />
                  <span>{label}</span>
                  {isActive && (
                    <span className="ml-auto w-1.5 h-1.5 rounded-full animate-pulse-subtle flex-shrink-0"
                      style={{ backgroundColor: '#475569' }} />
                  )}
                </div>
              )}
            </NavLink>
          ))}

          {user?.role === 'admin' && (
            <div className="mt-2 pt-2" style={{ borderTop: '1px solid rgba(15,23,42,0.07)' }}>
              <NavLink to="/admin">
                {({ isActive }) => (
                  <div
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer transition-all duration-200 group"
                    style={{
                      background: isActive ? 'rgba(15,23,42,0.07)' : 'transparent',
                      color: isActive ? '#0f172a' : '#64748b',
                      borderLeft: `2px solid ${isActive ? 'rgba(15,23,42,0.4)' : 'transparent'}`,
                      whiteSpace: 'nowrap',
                    }}
                    onMouseEnter={e => { if (!isActive) { e.currentTarget.style.background='rgba(15,23,42,0.04)'; e.currentTarget.style.color='#334155' } }}
                    onMouseLeave={e => { if (!isActive) { e.currentTarget.style.background='transparent'; e.currentTarget.style.color='#64748b' } }}
                  >
                    <Settings size={15} className="flex-shrink-0 transition-transform duration-500 group-hover:rotate-90" />
                    <span>Admin</span>
                  </div>
                )}
              </NavLink>
            </div>
          )}
        </nav>

        {/* Status footer */}
        <div className="px-3 mt-4 pb-1">
          <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg"
            style={{ background: 'rgba(15,23,42,0.04)', border: '1px solid rgba(15,23,42,0.07)', whiteSpace: 'nowrap' }}
          >
            <div className="flex gap-1 flex-shrink-0">
              {[0,1,2].map(i => (
                <span key={i} className="w-1.5 h-1.5 rounded-full animate-pulse-subtle"
                  style={{ backgroundColor: '#475569', animationDelay: `${i * 0.4}s` }}
                />
              ))}
            </div>
            <p className="text-[10px] uppercase tracking-widest" style={{ color: '#64748b' }}>AI Online</p>
          </div>
        </div>
      </div>
    </aside>
  )
}
