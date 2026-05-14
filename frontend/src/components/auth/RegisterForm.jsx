import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, Link } from 'react-router-dom'
import { registerUser, clearError } from '../../store/authSlice'
import { Loader2, BookOpen, Mail, Lock, User, AtSign, ArrowRight, AlertCircle } from 'lucide-react'

const FIELDS = [
  { key: 'full_name', label: 'Full Name',       type: 'text',     placeholder: 'Jane Doe',         Icon: User   },
  { key: 'username',  label: 'Username',         type: 'text',     placeholder: 'janedoe',          Icon: AtSign },
  { key: 'email',     label: 'Email',            type: 'email',    placeholder: 'jane@example.com', Icon: Mail   },
  { key: 'password',  label: 'Password',         type: 'password', placeholder: '••••••••',         Icon: Lock   },
  { key: 'confirm',   label: 'Confirm Password', type: 'password', placeholder: '••••••••',         Icon: Lock   },
]

export default function RegisterForm() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { loading, error } = useSelector(s => s.auth)
  const [form, setForm] = useState({ email: '', username: '', full_name: '', password: '', confirm: '' })
  const [localError, setLocalError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLocalError('')
    dispatch(clearError())
    if (form.password !== form.confirm) { setLocalError('Passwords do not match'); return }
    const { confirm, ...data } = form
    const result = await dispatch(registerUser(data))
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
                style={{ background: 'linear-gradient(135deg, #1e293b, #334155, #475569)', boxShadow: '0 4px 12px rgba(15,23,42,0.3)' }}
              >
                <BookOpen size={18} className="text-white" />
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-widest" style={{ color: '#94a3b8' }}>AI Tutor</p>
                <h1 className="text-lg font-semibold" style={{ color: '#0f172a' }}>Create account</h1>
              </div>
            </div>
            <p className="text-sm" style={{ color: '#64748b' }}>Start your personalized learning journey</p>
          </div>

          {/* Form */}
          <div className="px-8 py-6 space-y-3.5">
            {FIELDS.map(({ key, label, type, placeholder, Icon }, idx) => (
              <div key={key} className="animate-slide-right" style={{ animationDelay: `${idx * 50}ms` }}>
                <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wider" style={{ color: '#64748b' }}>
                  {label}
                </label>
                <div className="input-wrap">
                  <span className="input-icon"><Icon size={14} /></span>
                  <input type={type} required={key !== 'full_name'} value={form[key]}
                    onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                    placeholder={placeholder} />
                </div>
              </div>
            ))}

            {(error || localError) && (
              <div className="flex items-start gap-2.5 px-3 py-2.5 rounded-lg animate-scale-in"
                style={{ background: 'rgba(220,38,38,0.06)', border: '1px solid rgba(220,38,38,0.2)', color: '#dc2626' }}
              >
                <AlertCircle size={14} className="flex-shrink-0 mt-0.5" />
                <p className="text-sm">{error || localError}</p>
              </div>
            )}

            <div className="pt-1">
              <button type="submit" disabled={loading} className="btn-primary w-full" onClick={handleSubmit}>
                {loading
                  ? <><Loader2 size={15} className="animate-spin" /> Creating account…</>
                  : <><span>Create Account</span><ArrowRight size={15} /></>
                }
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className="px-8 py-4 text-center" style={{ borderTop: '1px solid rgba(15,23,42,0.07)', background: '#f7f8fc' }}>
            <p className="text-sm" style={{ color: '#64748b' }}>
              Already have an account?{' '}
              <Link to="/login" className="font-semibold transition-colors" style={{ color: '#334155' }}
                onMouseEnter={e => e.target.style.color='#0f172a'}
                onMouseLeave={e => e.target.style.color='#334155'}
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
