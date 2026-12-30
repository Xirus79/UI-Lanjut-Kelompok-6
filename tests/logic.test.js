import { describe, test, expect } from 'vitest'
import {
  filterMembers,
  filterProjects,
  getProjectContributors,
  getProjectsForMember,
  resolveProjectType,
  enrichProjects,
  parseSkills,
  applyEndorse,
  checkLogin,
  toList,
  linesToList,
  getInitials,
  slugify,
  formatWhatsAppUrl,
  isValidHttpUrl,
  isExternalRelation
} from '../src/logic'

const members = [
  {
    id: 1,
    name: 'Andi Saputra',
    role: 'UI/UX Designer',
    category: 'UI/UX',
    headline: 'Product & UI Designer',
    skills: [{ name: 'Figma', level: 90, endorsements: 4 }]
  },
  {
    id: 2,
    name: 'Budi Santoso',
    role: 'Frontend Developer',
    category: 'Frontend',
    headline: 'Vue 3 Specialist',
    skills: [{ name: 'Vue', level: 88, endorsements: 2 }, { name: 'Tailwind', level: 85, endorsements: 1 }]
  },
  {
    id: 3,
    name: 'Citra Lestari',
    role: 'Data Analyst',
    category: 'Data',
    headline: 'SQL & Python',
    skills: [{ name: 'Python', level: 82, endorsements: 0 }]
  }
]

const projects = [
  {
    id: 'proj-a',
    title: 'Design System Kampus',
    description: 'Sistem desain antarmuka terpadu untuk aplikasi akademik.',
    category: 'UI/UX Design',
    projectType: 'collaborative',
    technologies: ['Figma', 'Vue 3']
  },
  {
    id: 'proj-b',
    title: 'Dashboard Analitik Penjualan',
    description: 'Visualisasi KPI harian berbasis data transaksi.',
    category: 'Data Analytics',
    projectType: 'individual',
    technologies: ['Python', 'Power BI']
  },
  {
    id: 'proj-c',
    title: 'Landing Page PortoLink',
    description: 'Website portofolio modern menggunakan Vue dan Tailwind.',
    category: 'Frontend',
    projectType: 'individual',
    technologies: ['Vue 3', 'Tailwind CSS']
  }
]

const projectMembers = [
  {
    id: 'pm-1',
    projectId: 'proj-a',
    memberId: 1,
    externalName: '',
    affiliation: 'internal',
    contributionRole: 'UI/UX Lead',
    contributionDescription: 'Merancang komponen dan panduan desain',
    isLead: true
  },
  {
    id: 'pm-2',
    projectId: 'proj-a',
    memberId: 2,
    externalName: '',
    affiliation: 'internal',
    contributionRole: 'Frontend Developer',
    contributionDescription: 'Implementasi komponen Vue',
    isLead: false
  },
  {
    id: 'pm-3',
    projectId: 'proj-a',
    memberId: null,
    externalName: 'Rudi Hartono',
    affiliation: 'external',
    contributionRole: 'Backend Developer',
    contributionDescription: 'Menyediakan REST API',
    isLead: false
  },
  {
    id: 'pm-4',
    projectId: 'proj-b',
    memberId: 3,
    externalName: '',
    affiliation: 'internal',
    contributionRole: 'Data Analyst',
    contributionDescription: 'Analisis dan dashboard',
    isLead: true
  },
  {
    id: 'pm-5',
    projectId: 'proj-c',
    memberId: 2,
    externalName: '',
    affiliation: 'internal',
    contributionRole: 'Frontend Developer',
    contributionDescription: 'Pengembangan penuh UI',
    isLead: true
  }
]

const enriched = enrichProjects(projects, projectMembers, members)

describe('Member filtering', () => {
  test('TC01 filter anggota berdasarkan nama', () => {
    const res = filterMembers(members, 'andi')
    expect(res).toHaveLength(1)
    expect(res[0].name).toBe('Andi Saputra')
  })

  test('TC02 filter anggota berdasarkan role/kategori', () => {
    const res = filterMembers(members, '', 'Data')
    expect(res).toHaveLength(1)
    expect(res[0].id).toBe(3)
  })

  test('TC03 filter anggota berdasarkan skill', () => {
    const res = filterMembers(members, 'vue')
    expect(res).toHaveLength(1)
    expect(res[0].name).toBe('Budi Santoso')
  })

  test('TC04 filter anggota tanpa hasil', () => {
    expect(filterMembers(members, 'kubernetes', 'Data')).toHaveLength(0)
  })
})

describe('Project filtering & search', () => {
  test('TC05 search proyek berdasarkan judul', () => {
    const res = filterProjects(enriched, { query: 'portolink' }, projectMembers)
    expect(res).toHaveLength(1)
    expect(res[0].id).toBe('proj-c')
  })

  test('TC06 search proyek berdasarkan teknologi', () => {
    const res = filterProjects(enriched, { query: 'python' }, projectMembers)
    expect(res).toHaveLength(1)
    expect(res[0].id).toBe('proj-b')
  })

  test('TC07 filter proyek berdasarkan kategori', () => {
    const res = filterProjects(enriched, { category: 'UI/UX Design' }, projectMembers)
    expect(res).toHaveLength(1)
    expect(res[0].id).toBe('proj-a')
  })

  test('TC08 filter proyek berdasarkan kontributor/anggota', () => {
    const budiProjects = filterProjects(enriched, { memberId: '2' }, projectMembers)
    expect(budiProjects.map(p => p.id)).toEqual(['proj-a', 'proj-c'])
  })

  test('TC09 filter proyek berdasarkan jenis (individual vs collaborative)', () => {
    const collab = filterProjects(enriched, { projectType: 'collaborative' }, projectMembers)
    const solo = filterProjects(enriched, { projectType: 'individual' }, projectMembers)
    expect(collab.map(p => p.id)).toEqual(['proj-a'])
    expect(solo.map(p => p.id)).toEqual(['proj-b', 'proj-c'])
  })
})

describe('Many-to-many relations & project type', () => {
  test('TC10 relasi anggota dengan seluruh proyek yang melibatkan dirinya', () => {
    const res = getProjectsForMember(2, projects, projectMembers)
    expect(res.map(p => p.id)).toEqual(['proj-a', 'proj-c'])
    expect(res[0].memberRelation.contributionRole).toBe('Frontend Developer')
  })

  test('TC11 relasi proyek dengan anggota internal', () => {
    const { internal } = getProjectContributors('proj-a', projectMembers, members)
    expect(internal).toHaveLength(2)
    expect(internal[0].displayName).toBe('Andi Saputra')
    expect(internal[0].isLead).toBe(true)
    expect(internal[1].displayName).toBe('Budi Santoso')
  })

  test('TC12 relasi proyek dengan kolaborator eksternal', () => {
    const { external } = getProjectContributors('proj-a', projectMembers, members)
    expect(external).toHaveLength(1)
    expect(external[0].displayName).toBe('Rudi Hartono')
    expect(external[0].isExternal).toBe(true)
    expect(external[0].memberId).toBeNull()
  })

  test('TC13 penentuan tipe proyek otomatis dan eksplisit', () => {
    const groupA = getProjectContributors('proj-a', projectMembers, members).all
    const groupB = getProjectContributors('proj-b', projectMembers, members).all
    expect(resolveProjectType({ projectType: 'individual' }, groupA)).toBe('collaborative')
    expect(resolveProjectType({ projectType: 'individual' }, groupB)).toBe('individual')
    expect(resolveProjectType({ projectType: 'collaborative' }, groupB)).toBe('collaborative')
  })
})

describe('Helper utilities', () => {
  test('TC14 endorse tambah dan tidak negatif', () => {
    expect(applyEndorse(members[1].skills, 'Vue', 1)[0].endorsements).toBe(3)
    expect(applyEndorse(members[1].skills, 'Vue', -99)[0].endorsements).toBe(0)
  })

  test('TC15 parseSkills mempertahankan endorse lama dan clamp level 0-100', () => {
    const parsed = parseSkills('Vue:120, CSS', members[1].skills)
    expect(parsed[0]).toEqual({ name: 'Vue', level: 100, endorsements: 2 })
    expect(parsed[1]).toEqual({ name: 'CSS', level: 50, endorsements: 0 })
  })

  test('TC16 login admin demo', () => {
    expect(checkLogin('admin', 'admin123')).toBe(true)
    expect(checkLogin('admin', 'salah')).toBe(false)
  })

  test('TC17 helper string (toList, linesToList, getInitials, slugify, formatWhatsAppUrl)', () => {
    expect(toList('a, , b')).toEqual(['a', 'b'])
    expect(linesToList('satu\n\ndua\r\n')).toEqual(['satu', 'dua'])
    expect(getInitials('Reza Mohammad Rifky')).toBe('RM')
    expect(getInitials('Fariel')).toBe('FA')
    expect(slugify('Sistem Informasi Arsip!')).toBe('sistem-informasi-arsip')
    expect(formatWhatsAppUrl('0813-8236-9934')).toBe('https://wa.me/6281382369934')
  })

  test('TC18 validasi URL (isValidHttpUrl)', () => {
    expect(isValidHttpUrl('')).toBe(true)
    expect(isValidHttpUrl('https://github.com/example')).toBe(true)
    expect(isValidHttpUrl('http://localhost:3001')).toBe(true)
    expect(isValidHttpUrl('javascript:alert(1)')).toBe(false)
    expect(isValidHttpUrl('bukan-url')).toBe(false)
  })

  test('TC19 deteksi relasi eksternal (isExternalRelation) dan normalisasi memberId null', () => {
    expect(isExternalRelation({ affiliation: 'external', memberId: null })).toBe(true)
    expect(isExternalRelation({ affiliation: 'internal', memberId: '' })).toBe(true)
    expect(isExternalRelation({ affiliation: 'internal', memberId: 2 })).toBe(false)
    const legacyExt = [{ id: 'pm-x', projectId: 'proj-a', memberId: '', affiliation: 'external', externalName: 'Tamu' }]
    const res = getProjectContributors('proj-a', legacyExt, members)
    expect(res.external[0].memberId).toBeNull()
    expect(res.external[0].displayName).toBe('Tamu')
  })
})

describe('Edge cases & null/empty handling', () => {
  test('TC20 proyek tanpa gambar dan tanpa dokumentasi tetap aman di-enrich', () => {
    const bare = [{ id: 'bare-1', title: 'Tanpa Media', category: 'Web App', projectType: 'individual' }]
    const result = enrichProjects(bare, [], members)
    expect(result).toHaveLength(1)
    expect(result[0].technologies).toEqual([])
    expect(result[0].features).toEqual([])
    expect(result[0].gallery).toEqual([])
    expect(result[0].contributors).toEqual([])
    expect(result[0].resolvedType).toBe('individual')
  })

  test('TC21 handling data kosong dan null pada fungsi filter dan enrich', () => {
    expect(filterMembers(null, 'andi', 'All')).toEqual([])
    expect(filterMembers([], '', 'All')).toEqual([])
    expect(filterMembers([null, members[0]], 'andi', 'All')).toHaveLength(1)
    expect(filterProjects(null, null, null)).toEqual([])
    expect(filterProjects([], { query: 'vue' }, [])).toEqual([])
    expect(enrichProjects(null, null, null)).toEqual([])
    expect(applyEndorse(null, 'Vue', 1)).toEqual([])
    expect(parseSkills('Vue:80', null)).toEqual([{ name: 'Vue', level: 80, endorsements: 0 }])
  })

  test('TC22 invalid ID atau ID kosong mengembalikan hasil kosong', () => {
    expect(getProjectContributors(null, projectMembers, members)).toEqual({ internal: [], external: [], all: [] })
    expect(getProjectContributors('tidak-ada', projectMembers, members)).toEqual({ internal: [], external: [], all: [] })
    expect(getProjectsForMember(null, projects, projectMembers)).toEqual([])
    expect(getProjectsForMember(99999, projects, projectMembers)).toEqual([])
  })

  test('TC23 search proyek berdasarkan nama kontributor internal dan eksternal', () => {
    const byInternal = filterProjects(enriched, { query: 'citra' }, projectMembers)
    const byExternal = filterProjects(enriched, { query: 'rudi hartono' }, projectMembers)
    expect(byInternal.map(p => p.id)).toEqual(['proj-b'])
    expect(byExternal.map(p => p.id)).toEqual(['proj-a'])
  })

  test('TC24 kombinasi filter kategori, anggota, dan tipe proyek', () => {
    const matched = filterProjects(
      enriched,
      { category: 'UI/UX Design', memberId: '2', projectType: 'collaborative' },
      projectMembers
    )
    const empty = filterProjects(
      enriched,
      { category: 'UI/UX Design', memberId: '3', projectType: 'collaborative' },
      projectMembers
    )
    expect(matched.map(p => p.id)).toEqual(['proj-a'])
    expect(empty).toEqual([])
  })
})
