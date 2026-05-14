import axios from 'axios'
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import * as authApi from '../api/auth'

const SESSION_KEY = 'sessionActive'

const fetchProfile = async (token) => {
  try {
    const { data } = await axios.get('/api/users/me', {
      headers: { Authorization: `Bearer ${token}` },
      withCredentials: true,
    })
    return data
  } catch {
    return null
  }
}

export const loginUser = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const tokenData = await authApi.login(credentials)
    const user = await fetchProfile(tokenData.access_token)
    return { ...tokenData, user }
  } catch (err) {
    return rejectWithValue(err.response?.data?.detail || 'Login failed')
  }
})

export const registerUser = createAsyncThunk('auth/register', async (data, { rejectWithValue }) => {
  try {
    const tokenData = await authApi.register(data)
    const user = await fetchProfile(tokenData.access_token)
    return { ...tokenData, user }
  } catch (err) {
    return rejectWithValue(err.response?.data?.detail || 'Registration failed')
  }
})

export const initAuth = createAsyncThunk('auth/init', async (_, { rejectWithValue }) => {
  // No sessionActive flag means the tab/browser was closed — force re-login
  if (!sessionStorage.getItem(SESSION_KEY)) {
    return rejectWithValue(null)
  }
  try {
    const tokenData = await authApi.refresh()
    const user = await fetchProfile(tokenData.access_token)
    return { ...tokenData, user }
  } catch {
    return rejectWithValue(null)
  }
})

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    accessToken: null,
    loading: false,
    error: null,
    initialized: false,
  },
  reducers: {
    logout: (state) => {
      state.user = null
      state.accessToken = null
      sessionStorage.removeItem(SESSION_KEY)
      authApi.logout()
    },
    setUser: (state, action) => {
      state.user = action.payload
    },
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => { state.loading = true; state.error = null })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false
        state.accessToken = action.payload.access_token
        state.user = action.payload.user
        sessionStorage.setItem(SESSION_KEY, '1')
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(registerUser.pending, (state) => { state.loading = true; state.error = null })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false
        state.accessToken = action.payload.access_token
        state.user = action.payload.user
        sessionStorage.setItem(SESSION_KEY, '1')
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(initAuth.fulfilled, (state, action) => {
        state.accessToken = action.payload.access_token
        state.user = action.payload.user
        state.initialized = true
      })
      .addCase(initAuth.rejected, (state) => {
        sessionStorage.removeItem(SESSION_KEY)
        state.initialized = true
      })
  },
})

export const { logout, setUser, clearError } = authSlice.actions
export default authSlice.reducer
