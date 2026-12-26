export const filterMembers = (list, q = '', role = 'All') => {
  const k = q.trim().toLowerCase()
  return list.filter(m => (role === 'All' || m.category === role) &&
    [m.name, m.role, ...m.skills.map(s => s.name)].some(t => t.toLowerCase().includes(k)))
}
export const allProjects = list => list.flatMap(m => m.projects.map(p => ({ ...p, owner: m.name, memberId: m.id })))
export const toList = s => String(s || '').split(',').map(x => x.trim()).filter(Boolean)
// "Vue:90, CSS" -> skill; jumlah endorse lama dipertahankan
export const parseSkills = (text, old = []) => toList(text).map(t => {
  const [name, lv] = t.split(':').map(x => x.trim())
  const desc = old.find(s => s.name === name)?.desc
  return { ...(desc && { desc }), name, level: Math.min(100, Math.max(0, Number(lv) || 50)), endorsements: old.find(s => s.name === name)?.endorsements || 0 }
})
export const applyEndorse = (skills, name, delta) =>
  skills.map(s => s.name === name ? { ...s, endorsements: Math.max(0, s.endorsements + delta) } : s)
export const checkLogin = (u, p) => u === 'admin' && p === 'admin123'
