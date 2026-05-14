import { useRef, useEffect, useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { appendDelta, commitStream, addMessage } from '../store/chatSlice'
import { WS_BASE } from '../api/client'

export function useChatSocket(sessionId) {
  const dispatch = useDispatch()
  const ws = useRef(null)
  const token = useSelector(s => s.auth.accessToken)

  const connect = useCallback(() => {
    if (!sessionId || !token) return
    if (ws.current?.readyState === WebSocket.OPEN) return

    ws.current = new WebSocket(`${WS_BASE}/chat/ws/${sessionId}?token=${token}`)

    ws.current.onmessage = (event) => {
      const msg = JSON.parse(event.data)
      if (msg.type === 'delta') {
        dispatch(appendDelta(msg.content))
      } else if (msg.type === 'done') {
        dispatch(commitStream(sessionId))
      }
    }

    ws.current.onerror = () => { ws.current = null }
    ws.current.onclose = () => { ws.current = null }
  }, [sessionId, token, dispatch])

  useEffect(() => {
    connect()
    return () => { ws.current?.close(); ws.current = null }
  }, [connect])

  const sendMessage = useCallback((content, mode = null) => {
    dispatch(addMessage({
      sessionId,
      message: { role: 'user', content, created_at: new Date().toISOString(), id: Date.now() },
    }))

    const send = () => ws.current?.send(JSON.stringify({ content, mode }))

    if (!ws.current || ws.current.readyState !== WebSocket.OPEN) {
      connect()
      setTimeout(send, 600)
    } else {
      send()
    }
  }, [sessionId, connect, dispatch])

  return { sendMessage }
}
