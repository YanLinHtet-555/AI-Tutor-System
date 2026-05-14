import { createSlice } from '@reduxjs/toolkit'

const chatSlice = createSlice({
  name: 'chat',
  initialState: {
    sessions: [],
    activeSessionId: null,
    messages: {},
    streamingContent: '',
    isStreaming: false,
  },
  reducers: {
    setSessions: (state, action) => { state.sessions = action.payload },
    addSession: (state, action) => { state.sessions.unshift(action.payload) },
    removeSession: (state, action) => {
      state.sessions = state.sessions.filter(s => s.id !== action.payload)
      if (state.activeSessionId === action.payload) state.activeSessionId = null
    },
    setActiveSession: (state, action) => { state.activeSessionId = action.payload },
    setMessages: (state, action) => {
      state.messages[action.payload.sessionId] = action.payload.messages
    },
    addMessage: (state, action) => {
      const { sessionId, message } = action.payload
      if (!state.messages[sessionId]) state.messages[sessionId] = []
      state.messages[sessionId].push(message)
    },
    appendDelta: (state, action) => {
      state.streamingContent += action.payload
      state.isStreaming = true
    },
    commitStream: (state, action) => {
      const sessionId = action.payload
      if (state.streamingContent && sessionId) {
        if (!state.messages[sessionId]) state.messages[sessionId] = []
        state.messages[sessionId].push({
          role: 'assistant',
          content: state.streamingContent,
          created_at: new Date().toISOString(),
          id: Date.now(),
        })
      }
      state.streamingContent = ''
      state.isStreaming = false
    },
  },
})

export const { setSessions, addSession, removeSession, setActiveSession, setMessages, addMessage, appendDelta, commitStream } = chatSlice.actions
export default chatSlice.reducer
