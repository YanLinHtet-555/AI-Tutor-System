import { useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { logout, setUser } from '../store/authSlice'
import { getMe } from '../api/users'

export function useAuth() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user, accessToken, loading, error, initialized } = useSelector(s => s.auth)

  useEffect(() => {
    if (accessToken && !user) {
      getMe().then(u => dispatch(setUser(u))).catch(() => {})
    }
  }, [accessToken, user, dispatch])

  const handleLogout = () => {
    dispatch(logout())
    navigate('/login')
  }

  return { user, accessToken, loading, error, initialized, isAuthenticated: !!accessToken, logout: handleLogout }
}
