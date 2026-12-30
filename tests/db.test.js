import { describe, test, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

const dbPath = path.resolve('db.json')
const publicDir = path.resolve('public')
const raw = fs.readFileSync(dbPath, 'utf8')
const db = JSON.parse(raw)

describe('Database integrity (db.json)', () => {
  test('DB01 memiliki resource members, projects, dan projectMembers berupa array', () => {
    expect(Array.isArray(db.members)).toBe(true)
    expect(Array.isArray(db.projects)).toBe(true)
    expect(Array.isArray(db.projectMembers)).toBe(true)
  })

  test('DB02 tidak memiliki properti dengan key kosong ("")', () => {
    expect(raw.match(/""\s*:/)).toBeNull()
  })

  test('DB03 semua ID pada members, projects, dan projectMembers unik', () => {
    const uniqueCheck = items => new Set(items.map(i => String(i.id))).size === items.length
    expect(uniqueCheck(db.members)).toBe(true)
    expect(uniqueCheck(db.projects)).toBe(true)
    expect(uniqueCheck(db.projectMembers)).toBe(true)
  })

  test('DB04 semua projectType valid dan tidak ada field sisa profil di projects', () => {
    const forbidden = ['openToCollab', 'about', 'skills', 'experience', 'education', 'projects']
    for (const p of db.projects) {
      expect(['individual', 'collaborative']).toContain(p.projectType)
      expect(Array.isArray(p.technologies)).toBe(true)
      expect(Array.isArray(p.gallery)).toBe(true)
      for (const key of forbidden) {
        expect(key in p).toBe(false)
      }
    }
  })

  test('DB05 seluruh relasi projectMembers valid (FK internal & memberId:null untuk eksternal)', () => {
    const memberIds = new Set(db.members.map(m => String(m.id)))
    const projectIds = new Set(db.projects.map(p => String(p.id)))

    for (const pm of db.projectMembers) {
      expect(projectIds.has(String(pm.projectId))).toBe(true)
      expect(['internal', 'external']).toContain(pm.affiliation)
      if (pm.affiliation === 'internal') {
        expect(memberIds.has(String(pm.memberId))).toBe(true)
      } else {
        expect(pm.memberId).toBeNull()
        expect(String(pm.externalName || '').trim().length).toBeGreaterThan(0)
      }
    }
  })

  test('DB06 seluruh path gambar lokal pada db.json tersedia di folder public/', () => {
    const assetPaths = []
    for (const m of db.members) {
      if (m.photo && m.photo.startsWith('/')) assetPaths.push(m.photo)
    }
    for (const p of db.projects) {
      if (p.coverImage && p.coverImage.startsWith('/')) assetPaths.push(p.coverImage)
      for (const g of p.gallery || []) {
        if (g.src && g.src.startsWith('/')) assetPaths.push(g.src)
      }
    }
    for (const rel of assetPaths) {
      expect(fs.existsSync(path.join(publicDir, rel.replace(/^\/+/, '')))).toBe(true)
    }
  })
})
