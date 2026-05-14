import { useState, useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import Sidebar from './Sidebar'

const MOBILE_BP = 768

export default function Layout({ children }) {
  const location = useLocation()
  const [autoMobile, setAutoMobile]       = useState(() => window.innerWidth < MOBILE_BP)
  const [forcedView, setForcedView]       = useState(null) // null | 'mobile' | 'desktop'
  const [sidebarOpen, setSidebarOpen]     = useState(() => window.innerWidth >= MOBILE_BP)
  const forcedViewRef = useRef(null)
  forcedViewRef.current = forcedView

  const isMobile = forcedView === 'mobile' ? true
                 : forcedView === 'desktop' ? false
                 : autoMobile

  /* Auto-adjust on resize — only when not in forced mode */
  useEffect(() => {
    let prev = window.innerWidth < MOBILE_BP
    const onResize = () => {
      const mobile = window.innerWidth < MOBILE_BP
      setAutoMobile(mobile)
      if (mobile !== prev && !forcedViewRef.current) {
        setSidebarOpen(!mobile)
        prev = mobile
      }
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  /* Close sidebar on navigation in mobile mode */
  useEffect(() => {
    if (isMobile) setSidebarOpen(false)
  }, [location.pathname]) // eslint-disable-line

  const toggleSidebar = () => setSidebarOpen(p => !p)

  /* View mode toggle: flip between mobile ↔ desktop layout */
  const toggleViewMode = () => {
    const nextMobile = !isMobile
    setForcedView(nextMobile ? 'mobile' : 'desktop')
    setSidebarOpen(!nextMobile)
  }

  return (
    <div className="flex flex-col min-h-screen" style={{ backgroundColor: '#f0f2f7' }}>
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="dot-grid absolute inset-0" />
      </div>

      <Navbar
        onToggle={toggleSidebar}
        sidebarOpen={sidebarOpen}
        isMobile={isMobile}
        forcedView={forcedView}
        onToggleView={toggleViewMode}
      />

      <div className="flex flex-1 relative z-10 overflow-hidden">
        {isMobile && (
          <div
            className="fixed inset-0 z-30 transition-all duration-300"
            style={{
              background: 'rgba(15,23,42,0.4)',
              backdropFilter: 'blur(2px)',
              opacity: sidebarOpen ? 1 : 0,
              pointerEvents: sidebarOpen ? 'auto' : 'none',
            }}
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <Sidebar isOpen={sidebarOpen} isMobile={isMobile} />
        <main className="flex-1 overflow-auto min-w-0">{children}</main>
      </div>
    </div>
  )
}
