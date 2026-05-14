import client from './client'

export const listSubjects = () => client.get('/subjects').then(r => r.data)
export const createSubject = (data) => client.post('/subjects', data).then(r => r.data)
export const deleteSubject = (id) => client.delete(`/subjects/${id}`)
export const createTopic = (data) => client.post('/subjects/topics', data).then(r => r.data)
export const deleteTopic = (id) => client.delete(`/subjects/topics/${id}`)
