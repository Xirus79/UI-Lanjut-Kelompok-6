import axios from 'axios'
import { applyEndorse } from '../logic'
// Lokal: json-server (npm run api). MockAPI.io: isi VITE_API_BASE_URL di .env
const http = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001', timeout: 10000 })
const data = r => r.data
export const getMembers = () => http.get('/members').then(data)
export const getMember = id => http.get(`/members/${id}`).then(data)
export const createMember = m => http.post('/members', m).then(data)
export const updateMember = m => http.put(`/members/${m.id}`, m).then(data)
export const deleteMember = id => http.delete(`/members/${id}`)
export const endorseSkill = async (id, name, delta) => {
  const m = await getMember(id)
  return updateMember({ ...m, skills: applyEndorse(m.skills, name, delta) })
}
