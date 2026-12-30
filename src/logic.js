export const toList = s =>
  String(s || '')
    .split(',')
    .map(x => x.trim())
    .filter(Boolean)

export const linesToList = s =>
  String(s || '')
    .split(/\r?\n/)
    .map(x => x.trim())
    .filter(Boolean)

export const slugify = s =>
  String(s || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

export const getInitials = name => {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (!parts.length) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

export const formatWhatsAppUrl = phone => {
  const digits = String(phone || '').replace(/\D/g, '')
  if (!digits) return ''
  const normalized = digits.startsWith('0') ? `62${digits.slice(1)}` : digits
  return `https://wa.me/${normalized}`
}

export const isValidHttpUrl = value => {
  const trimmed = String(value || '').trim()
  if (!trimmed) return true
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

export const isExternalRelation = pm =>
  !pm ||
  pm.affiliation === 'external' ||
  pm.memberId === null ||
  pm.memberId === undefined ||
  pm.memberId === ''

export const filterMembers = (list = [], query = '', role = 'All') => {
  if (!Array.isArray(list)) return []
  const q = String(query || '').trim().toLowerCase()
  const activeRole = role || 'All'
  return list.filter(m => {
    if (!m) return false
    const matchRole =
      activeRole === 'All' ||
      m.category === activeRole ||
      String(m.role || '').toLowerCase() === String(activeRole).toLowerCase()
    if (!matchRole) return false
    if (!q) return true
    const haystack = [
      m.name,
      m.role,
      m.category,
      m.headline,
      ...(Array.isArray(m.skills) ? m.skills : []).map(s => (typeof s === 'string' ? s : s?.name))
    ]
    return haystack.some(item => String(item || '').toLowerCase().includes(q))
  })
}

export const getProjectContributors = (projectId, projectMembers = [], members = []) => {
  if (projectId === null || projectId === undefined || projectId === '') {
    return { internal: [], external: [], all: [] }
  }
  const targetId = String(projectId)
  const memberMap = new Map((Array.isArray(members) ? members : []).filter(Boolean).map(m => [String(m.id), m]))
  const related = (Array.isArray(projectMembers) ? projectMembers : []).filter(
    pm => pm && String(pm.projectId) === targetId
  )

  const enriched = related.map(pm => {
    const isExternal = isExternalRelation(pm)
    const member = !isExternal ? memberMap.get(String(pm.memberId)) || null : null
    return {
      ...pm,
      memberId: isExternal ? null : pm.memberId,
      isExternal,
      displayName: isExternal
        ? (pm.externalName || 'Kolaborator Eksternal')
        : (member?.name || pm.externalName || 'Anggota PortoLink'),
      photo: member?.photo || '',
      memberRole: member?.role || '',
      memberCategory: member?.category || '',
      member
    }
  })

  // Sort leads first, then alphabetically
  const sortFn = (a, b) => {
    if (Boolean(a.isLead) !== Boolean(b.isLead)) return a.isLead ? -1 : 1
    return String(a.displayName).localeCompare(String(b.displayName))
  }

  const internal = enriched.filter(c => !c.isExternal).sort(sortFn)
  const external = enriched.filter(c => c.isExternal).sort(sortFn)
  return { internal, external, all: [...internal, ...external] }
}

export const resolveProjectType = (project = {}, contributors = []) => {
  if (Array.isArray(contributors) && contributors.length > 1) return 'collaborative'
  return project?.projectType === 'collaborative' ? 'collaborative' : 'individual'
}

export const getProjectsForMember = (memberId, projects = [], projectMembers = []) => {
  if (memberId === null || memberId === undefined || memberId === '') return []
  const targetId = String(memberId)
  const relations = (Array.isArray(projectMembers) ? projectMembers : []).filter(
    pm => pm && !isExternalRelation(pm) && String(pm.memberId) === targetId
  )
  const relationMap = new Map(relations.map(r => [String(r.projectId), r]))
  return (Array.isArray(projects) ? projects : [])
    .filter(p => p && relationMap.has(String(p.id)))
    .map(p => ({
      ...p,
      memberRelation: relationMap.get(String(p.id))
    }))
}

export const enrichProjects = (projects = [], projectMembers = [], members = []) => {
  return (Array.isArray(projects) ? projects : []).filter(Boolean).map(p => {
    const contributors = getProjectContributors(p.id, projectMembers, members)
    const computedType = resolveProjectType(p, contributors.all)
    return {
      ...p,
      technologies: Array.isArray(p.technologies) ? p.technologies : (Array.isArray(p.stack) ? p.stack : []),
      features: Array.isArray(p.features) ? p.features : [],
      gallery: Array.isArray(p.gallery) ? p.gallery : (Array.isArray(p.images) ? p.images : []),
      contributors: contributors.all,
      internalContributors: contributors.internal,
      externalContributors: contributors.external,
      resolvedType: computedType
    }
  })
}

export const filterProjects = (
  projects = [],
  filters = {},
  projectMembers = []
) => {
  if (!Array.isArray(projects)) return []
  const { query = '', category = 'All', memberId = 'All', projectType = 'All' } = filters || {}
  const q = String(query || '').trim().toLowerCase()
  const activeCategory = category || 'All'
  const activeMember = memberId === null || memberId === undefined || memberId === '' ? 'All' : String(memberId)
  const activeType = projectType || 'All'

  const memberProjectIds =
    activeMember === 'All'
      ? null
      : new Set(
          (Array.isArray(projectMembers) ? projectMembers : [])
            .filter(pm => pm && !isExternalRelation(pm) && String(pm.memberId) === activeMember)
            .map(pm => String(pm.projectId))
        )

  return projects.filter(p => {
    if (!p) return false
    if (activeCategory !== 'All' && p.category !== activeCategory) return false

    if (memberProjectIds) {
      const hasRelationInProject =
        Array.isArray(p.internalContributors) && p.internalContributors.length
          ? p.internalContributors.some(c => String(c.memberId) === activeMember)
          : false
      if (!memberProjectIds.has(String(p.id)) && !hasRelationInProject) return false
    }

    const pType = p.resolvedType || resolveProjectType(p, p.contributors || [])
    if (activeType !== 'All' && pType !== activeType) return false

    if (!q) return true
    const techList = Array.isArray(p.technologies) ? p.technologies : (Array.isArray(p.stack) ? p.stack : [])
    const contributorNames = Array.isArray(p.contributors) ? p.contributors.map(c => c?.displayName) : []
    const haystack = [p.title, p.description || p.desc, p.category, p.meta, ...techList, ...contributorNames]
    return haystack.some(item => String(item || '').toLowerCase().includes(q))
  })
}

// "Vue:90, CSS" -> skill; jumlah endorse & deskripsi lama dipertahankan
export const parseSkills = (text, old = []) => {
  const safeOld = Array.isArray(old) ? old : []
  return toList(text).map(t => {
    const [name, lv] = t.split(':').map(x => x.trim())
    const existing = safeOld.find(s => s?.name === name)
    return {
      ...(existing?.desc && { desc: existing.desc }),
      name,
      level: Math.min(100, Math.max(0, Number(lv) || 50)),
      endorsements: existing?.endorsements || 0
    }
  })
}

export const applyEndorse = (skills = [], name, delta) =>
  (Array.isArray(skills) ? skills : []).map(s =>
    s?.name === name ? { ...s, endorsements: Math.max(0, (s.endorsements || 0) + delta) } : s
  )

export const checkLogin = (u, p) => u === 'admin' && p === 'admin123'
