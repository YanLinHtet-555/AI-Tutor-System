import client from './client'

export const getSessions = () => client.get('/chat/sessions').then(r => r.data)
export const createSession = (data) => client.post('/chat/sessions', data).then(r => r.data)
export const getSession = (id) => client.get(`/chat/sessions/${id}`).then(r => r.data)
export const deleteSession = (id) => client.delete(`/chat/sessions/${id}`)
