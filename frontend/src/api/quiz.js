import client from './client'

export const generateQuiz = (data) => client.post('/quizzes/generate', data).then(r => r.data)
export const getQuiz = (id) => client.get(`/quizzes/${id}`).then(r => r.data)
export const listQuizzes = (topicId) => client.get('/quizzes', { params: { topic_id: topicId } }).then(r => r.data)
export const submitAttempt = (data) => client.post('/attempts', data).then(r => r.data)
export const listAttempts = (quizId) => client.get('/attempts', { params: { quiz_id: quizId } }).then(r => r.data)
export const getAttempt = (id) => client.get(`/attempts/${id}`).then(r => r.data)
