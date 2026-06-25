import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

export const getForms        = ()     => api.get('/forms')
export const getForm         = (id)   => api.get(`/forms/${id}`)
export const createForm      = (data) => api.post('/forms', data)
export const deleteForm      = (id)   => api.delete(`/forms/${id}`)
export const submitResponse  = (id, data) => api.post(`/forms/${id}/responses`, data)
export const getResponses    = (id)   => api.get(`/forms/${id}/responses`)
export const generateSummary = (id)   => api.post(`/forms/${id}/summary`)

export default api