import client from './client'

export const getMyPath = () => client.get('/learning-path/me').then(r => r.data)
export const recalculate = (subjectId) =>
  client.post('/learning-path/recalculate', null, { params: { subject_id: subjectId } }).then(r => r.data)
