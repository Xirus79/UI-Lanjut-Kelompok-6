import { test, expect } from 'vitest'
import { filterMembers, parseSkills, applyEndorse, checkLogin, allProjects, toList } from '../src/logic'
const list = [{ id: 1, name: 'Bima', role: 'Frontend Dev', category: 'Frontend', skills: [{ name: 'Vue', endorsements: 1 }], projects: [{ id: 'a' }] }]
test('TC01 cari berdasarkan skill', () => expect(filterMembers(list, 'vue')).toHaveLength(1))
test('TC02 filter role tanpa hasil', () => expect(filterMembers(list, '', 'Data')).toHaveLength(0))
test('TC03 endorse tambah', () => expect(applyEndorse(list[0].skills, 'Vue', 1)[0].endorsements).toBe(2))
test('TC04 endorse tidak negatif', () => expect(applyEndorse(list[0].skills, 'Vue', -5)[0].endorsements).toBe(0))
test('TC05 login admin', () => { expect(checkLogin('admin', 'admin123')).toBe(true); expect(checkLogin('admin', 'x')).toBe(false) })
test('TC06 parse skill', () => expect(parseSkills('Vue:120', list[0].skills)[0]).toEqual({ name: 'Vue', level: 100, endorsements: 1 }))
test('TC07 gabung proyek', () => expect(allProjects(list)[0].owner).toBe('Bima'))
test('TC08 parse daftar', () => expect(toList('a, ,b')).toEqual(['a', 'b']))
