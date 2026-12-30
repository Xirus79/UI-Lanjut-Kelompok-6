import axios from 'axios'
// Lokal: json-server (npm run api). MockAPI.io: isi VITE_API_BASE_URL di .env
const http = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001', timeout: 10000 })
const data = r => r.data

// --- Members ---
export const getMembers = () => http.get('/members').then(data)
export const getMember = id => http.get(`/members/${id}`).then(data)
export const createMember = payload => http.post('/members', payload).then(data)
export const updateMember = payload => http.put(`/members/${payload.id}`, payload).then(data)
export const patchMember = (id, patch) => http.patch(`/members/${id}`, patch).then(data)
export const deleteMember = id => http.delete(`/members/${id}`)
