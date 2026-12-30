import axios from 'axios'
import { applyEndorse } from '../logic'

// Lokal: json-server (npm run api) pada http://localhost:3001
// Override opsional melalui VITE_API_BASE_URL di file .env
const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001',
  timeout: 10000
})

const data = r => r.data

// --- Members ---
export const getMembers = () => http.get('/members').then(data)
export const getMember = id => http.get(`/members/${id}`).then(data)
export const createMember = payload => http.post('/members', payload).then(data)
export const updateMember = payload => http.put(`/members/${payload.id}`, payload).then(data)
export const patchMember = (id, patch) => http.patch(`/members/${id}`, patch).then(data)
export const deleteMember = id => http.delete(`/members/${id}`)

export const endorseSkill = async (id, name, delta) => {
  const member = await getMember(id)
  return patchMember(member.id, { skills: applyEndorse(member.skills, name, delta) })
}

// --- Projects ---
export const getProjects = () => http.get('/projects').then(data)
export const getProject = id => http.get(`/projects/${id}`).then(data)
export const createProject = payload => http.post('/projects', payload).then(data)
export const updateProject = payload => http.put(`/projects/${payload.id}`, payload).then(data)
export const patchProject = (id, patch) => http.patch(`/projects/${id}`, patch).then(data)
export const deleteProject = id => http.delete(`/projects/${id}`)

// --- Project Contributors (Many-to-Many) ---
export const getProjectMembers = (params = {}) => http.get('/projectMembers', { params }).then(data)
export const getProjectMembersByProject = projectId => http.get('/projectMembers', { params: { projectId } }).then(data)
export const getProjectMembersByMember = memberId => http.get('/projectMembers', { params: { memberId } }).then(data)
export const createProjectMember = payload => http.post('/projectMembers', payload).then(data)
export const updateProjectMember = payload => http.put(`/projectMembers/${payload.id}`, payload).then(data)
export const patchProjectMember = (id, patch) => http.patch(`/projectMembers/${id}`, patch).then(data)
export const deleteProjectMember = id => http.delete(`/projectMembers/${id}`)

// --- Combined Bundle ---
export const getPortfolioBundle = async () => {
  const [members, projects, projectMembers] = await Promise.all([
    getMembers(),
    getProjects(),
    getProjectMembers()
  ])
  return { members, projects, projectMembers }
}
