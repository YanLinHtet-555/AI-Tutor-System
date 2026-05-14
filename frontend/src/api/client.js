import axios from 'axios'

export const WS_BASE = import.meta.env.VITE_WS_URL || 'ws://localhost:8000'

const client = axios.create({
  baseURL: '/api',
  withCredentials: true,
})

let storeRef = null
export const injectStore = (store) => { storeRef = store }

client.interceptors.request.use((config) => {
  const token = storeRef?.getState()?.auth?.accessToken
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

client.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true
      try {
        const { data } = await axios.post('/api/auth/refresh', {}, { withCredentials: true })
        if (storeRef) {
          storeRef.dispatch({ type: 'auth/initAuth/fulfilled', payload: data })
        }
        original.headers.Authorization = `Bearer ${data.access_token}`
        return client(original)
      } catch {
        if (storeRef) storeRef.dispatch({ type: 'auth/logout' })
      }
    }
    return Promise.reject(error)
  }
)

export default client
