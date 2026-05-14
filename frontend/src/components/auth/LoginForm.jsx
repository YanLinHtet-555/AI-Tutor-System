import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, Link } from 'react-router-dom'
import { loginUser, clearError } from '../../store/authSlice'
import { Loader2, BookOpen, Mail, Lock, ArrowRight, AlertCircle } from 'lucide-react'

export default function LoginForm() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { loading, error } = useSelector(s => s.auth)
  const [form, setForm] = useState({ email: '', password: '' })

  const handleSubmit = async (e) => {
    e.preventDefault()
    dispatch(clearError())
    const result = await dispatch(loginUser(form))
    if (!result.error) navigate('/dashboard')
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4"
      style={{ backgroundColor: '#f0f2f7' }}
    >
      <div className="fixed inset-0 pointer-events-none">
        <div className="dot-grid absolute inset-0" />
      </div>

      <div className="relative z-10 w-full max-w-sm animate-scale-in">
        <div className="rounded-xl overflow-hidden"
          style={{
            background: '#ffffff',
            border: '1px solid rgba(15,23,42,0.1)',
            boxShadow: '0 8px 40px rgba(0,0,0,0.1), 0 1px 3px rgba(0,0,0,0.05)',
          }}
        >
          {/* Header */}
          <div className="px-8 pt-8 pb-6" style={{ borderBottom: '1px solid rgba(15,23,42,0.07)', background: '#f7f8fc' }}>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{
                  background: 'linear-gradient(135deg, #1e293b, #334155, #475569)',
                  boxShadow: '0 4px 12px rgba(15,23,42,0.3)',
                }}
              >
                <BookOpen size={18} className="text-white" />
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-widest" style={{ color: '#94a3b8' }}>AI Tutor</p>
                <h1 className="text-lg font-semibold" style={{ color: '#0f172a' }}>Welcome back</h1>
              </div>
            </div>
            <p className="text-sm" style={{ color: '#64748b' }}>Sign in to continue your learning journey</p>
          </div>

          {/* Form */}
          <div className="px-8 py-6 space-y-4">
            <div className="animate-slide-right delay-75">
              <label className="block text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: '#64748b' }}>
                Email
              </label>
              <div className="input-wrap">
                <span className="input-icon"><Mail size={14} /></span>
                <input type="email" required value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  placeholder="you@example.com" />
              </div>
            </div>

            <div className="animate-slide-right delay-150">
              <label className="block text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: '#64748b' }}>
                Password
              </label>
              <div className="input-wrap">
                <span className="input-icon"><Lock size={14} /></span>
                <input type="password" required value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  placeholder="••••••••" />
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2.5 px-3 py-2.5 rounded-lg animate-scale-in"
                style={{ background: 'rgba(220,38,38,0.06)', border: '1px solid rgba(220,38,38,0.2)', color: '#dc2626' }}
              >
                <AlertCircle size={14} className="flex-shrink-0 mt-0.5" />
                <p className="text-sm">{error}</p>
              </div>
            )}

            <div className="pt-1 animate-slide-right delay-225">
              <button type="submit" disabled={loading} className="btn-primary w-full" onClick={handleSubmit}>
                {loading
                  ? <><Loader2 size={15} className="animate-spin" /> Signing in…</>
                  : <><span>Sign In</span><ArrowRight size={15} /></>
                }
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className="px-8 py-4 text-center" style={{ borderTop: '1px solid rgba(15,23,42,0.07)', background: '#f7f8fc' }}>
            <p className="text-sm" style={{ color: '#64748b' }}>
              Don't have an account?{' '}
              <Link to="/register" className="font-semibold transition-colors" style={{ color: '#334155' }}
                onMouseEnter={e => e.target.style.color='#0f172a'}
                onMouseLeave={e => e.target.style.color='#334155'}
              >
                Create account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
