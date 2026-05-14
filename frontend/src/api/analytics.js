import client from './client'

export const getMyAnalytics = () => client.get('/analytics/me').then(r => r.data)
export const getStudentAnalytics = (id) => client.get(`/analytics/students/${id}`).then(r => r.data)
