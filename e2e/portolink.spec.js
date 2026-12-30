import { test, expect } from '@playwright/test'

const API_URL = process.env.PLAYWRIGHT_API_URL || 'http://127.0.0.1:3002'

test.describe('PortoLink — Functional dan Browser Testing', () => {
  test('FT-01 — Home dapat dibuka dan menampilkan identitas PortoLink', async ({ page }) => {
    await page.goto('/')

    await expect(page.getByRole('heading', { name: /Different Minds\./ })).toBeVisible()
    await expect(page.getByText('PortoLink · Kelompok 6 UI Lanjut')).toBeVisible()
    await expect(page.getByRole('link', { name: /Jelajahi Proyek/ })).toBeVisible()
  })

  test('FT-02 — Navigasi utama dapat membuka Tim, Proyek, dan Kontak', async ({ page }) => {
    await page.goto('/')
    const nav = page.getByRole('navigation', { name: 'Navigasi utama' })

    await nav.getByRole('link', { name: 'Tim', exact: true }).click()
    await expect(page).toHaveURL(/\/tim$/)
    await expect(page.getByRole('heading', { name: 'Tim kami' })).toBeVisible()

    await page.getByRole('navigation', { name: 'Navigasi utama' })
      .getByRole('link', { name: 'Proyek', exact: true }).click()
    await expect(page).toHaveURL(/\/proyek$/)
    await expect(page.getByRole('heading', { name: 'Semua Proyek' })).toBeVisible()

    await page.getByRole('navigation', { name: 'Navigasi utama' })
      .getByRole('link', { name: 'Kontak', exact: true }).click()
    await expect(page).toHaveURL(/\/kontak$/)
    await expect(page.getByRole('heading', { name: 'Hubungi Tim PortoLink' })).toBeVisible()
  })

  test('FT-03 — Search anggota menampilkan hasil yang sesuai', async ({ page }) => {
    await page.goto('/tim')
    const search = page.getByRole('searchbox', { name: 'Cari anggota tim' })

    await search.fill('Furqon Arif Fadillah')
    await expect(page.getByRole('heading', { name: 'Furqon Arif Fadillah', exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Reza Mohammad Rifky', exact: true })).toHaveCount(0)

    await page.getByRole('button', { name: 'Bersihkan pencarian' }).click()
    await expect(page.getByRole('heading', { name: 'Reza Mohammad Rifky', exact: true })).toBeVisible()
  })

  test('FT-04 — Filter role anggota menampilkan anggota sesuai kategori', async ({ page }) => {
    await page.goto('/tim')
    const roleFilter = page.getByRole('group', { name: 'Filter role anggota' })

    await roleFilter.getByRole('button', { name: 'Backend', exact: true }).click()
    await expect(page.getByRole('heading', { name: /Affan|Fariel/i }).first()).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Reza Mohammad Rifky', exact: true })).toHaveCount(0)

    await page.getByRole('button', { name: 'Reset filter' }).click()
    await expect(page.getByRole('heading', { name: 'Reza Mohammad Rifky', exact: true })).toBeVisible()
  })

  test('FT-05 — Member Profile dapat dibuka dari ID anggota', async ({ page }) => {
    await page.goto('/profile/7')
    await expect(page.getByRole('heading', { name: 'Reza Mohammad Rifky', exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Portofolio Proyek' })).toBeVisible()
  })

  test('FT-06 — Search proyek dapat menemukan proyek berdasarkan judul', async ({ page }) => {
    await page.goto('/proyek')
    const search = page.getByRole('searchbox', { name: 'Cari proyek' })

    await search.fill('WattCare')
    await expect(page.getByRole('heading', { name: /WattCare - Aplikasi Monitoring Konsumsi Listrik/ })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Gatherly (belajar-vue)', exact: true })).toHaveCount(0)
  })

  test('FT-07 — Filter jenis Collaborative membatasi daftar proyek', async ({ page }) => {
    await page.goto('/proyek')
    await page.getByRole('group', { name: 'Filter jenis proyek' })
      .getByRole('button', { name: 'Collaborative', exact: true }).click()

    await expect(page.getByRole('heading', { name: 'Learn Everything', exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Gatherly (belajar-vue)', exact: true })).toHaveCount(0)

    await page.getByRole('button', { name: /Clear Filter/ }).click()
    await expect(page.getByRole('heading', { name: 'Gatherly (belajar-vue)', exact: true })).toBeVisible()
  })

  test('FT-08 — Project Detail menampilkan informasi proyek dan kontributor', async ({ page }) => {
    await page.goto('/proyek/learn-evrything-5070')

    await expect(page.getByRole('heading', { name: 'Learn Everything', exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Siapa yang terlibat?' })).toBeVisible()
    await expect(page.getByText('Anggota PortoLink').first()).toBeVisible()
    await expect(page.getByText('Kolaborator Eksternal').first()).toBeVisible()
    await expect(page.getByText('Prana Ichlasul Kautsar', { exact: true })).toBeVisible()
  })

  test('FT-09 — Halaman Kontak menampilkan direktori anggota', async ({ page }) => {
    await page.goto('/kontak')
    await expect(page.getByRole('heading', { name: 'Hubungi Tim PortoLink' })).toBeVisible()
    await expect(page.getByText('6 anggota terdaftar di direktori')).toBeVisible()
  })

  test('FT-10 — Route Admin mengarahkan pengunjung yang belum login ke halaman Login', async ({ page }) => {
    await page.goto('/admin')

    await expect(page).toHaveURL(/\/login$/)
    await expect(page.getByRole('heading', { name: 'Masuk Admin' })).toBeVisible()
    await page.getByPlaceholder('admin').fill('admin')
    await page.getByPlaceholder('••••••••').fill('admin123')
    await page.getByRole('button', { name: 'Masuk ke Panel Admin' }).click()

    await expect(page).toHaveURL(/\/admin$/)
    await expect(page.getByRole('heading', { name: 'Ringkasan Data' })).toBeVisible()
  })

  test('FT-11 — Theme toggle mengubah mode tampilan', async ({ page }) => {
    await page.goto('/')
    const html = page.locator('html')

    await expect(html).toHaveClass(/dark/)
    await page.getByRole('button', { name: 'Aktifkan mode terang' }).click()
    await expect(html).not.toHaveClass(/dark/)

    await page.getByRole('button', { name: 'Aktifkan mode gelap' }).click()
    await expect(html).toHaveClass(/dark/)
  })

  test('FT-12 — API gagal diakses menampilkan pesan error dan tombol retry', async ({ page }) => {
    await page.route(`${API_URL}/**`, route => route.abort())
    await page.goto('/tim')

    const alert = page.getByRole('alert')
    await expect(alert).toContainText('Gagal memuat data')
    await expect(alert.getByRole('button', { name: 'Coba lagi' })).toBeVisible()
  })

  test('FT-13 — API mengembalikan data kosong dan halaman menampilkan empty state', async ({ page }) => {
    await page.route(`${API_URL}/members`, route => route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: '[]'
    }))
    await page.goto('/tim')

    await expect(page.getByRole('heading', { name: 'Anggota tidak ditemukan' })).toBeVisible()
  })

  test('UI-01 — Mobile navbar dapat dibuka dan digunakan', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto('/')

    const menuButton = page.getByRole('button', { name: 'Toggle menu navigasi' })
    await expect(menuButton).toBeVisible()
    await menuButton.click()
    await expect(menuButton).toHaveAttribute('aria-expanded', 'true')

    await page.getByRole('banner').getByRole('link', { name: 'Tim', exact: true }).click()
    await expect(page).toHaveURL(/\/tim$/)
    await expect(page.getByRole('heading', { name: 'Tim kami' })).toBeVisible()
  })

  test('UI-02 — Halaman Proyek tidak memiliki horizontal overflow pada viewport mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto('/proyek')
    await expect(page.getByRole('heading', { name: 'Semua Proyek' })).toBeVisible()

    const dimensions = await page.evaluate(() => ({
      viewportWidth: document.documentElement.clientWidth,
      documentWidth: document.documentElement.scrollWidth
    }))
    expect(dimensions.documentWidth).toBeLessThanOrEqual(dimensions.viewportWidth)
  })
})

test.describe('PortoLink — API Testing pada database salinan', () => {
  test('API-01 — GET mengembalikan resource members, projects, dan projectMembers', async ({ request }) => {
    const [membersResponse, projectsResponse, relationsResponse] = await Promise.all([
      request.get(`${API_URL}/members`),
      request.get(`${API_URL}/projects`),
      request.get(`${API_URL}/projectMembers`)
    ])

    expect(membersResponse.status()).toBe(200)
    expect(projectsResponse.status()).toBe(200)
    expect(relationsResponse.status()).toBe(200)

    expect((await membersResponse.json()).length).toBeGreaterThan(0)
    expect((await projectsResponse.json()).length).toBeGreaterThan(0)
    expect((await relationsResponse.json()).length).toBeGreaterThan(0)
  })

  test('API-02 — POST, PUT, PATCH, dan DELETE bekerja pada database sementara', async ({ request }) => {
    const id = `pw-e2e-${Date.now()}`
    const url = `${API_URL}/members/${encodeURIComponent(id)}`
    let created = false

    try {
      const postResponse = await request.post(`${API_URL}/members`, {
        data: {
          id,
          name: 'Playwright Test Member',
          role: 'QA Tester',
          category: 'Testing',
          skills: []
        }
      })
      expect(postResponse.status()).toBe(201)
      created = true

      const putResponse = await request.put(url, {
        data: {
          id,
          name: 'Playwright Test Member Updated',
          role: 'QA Tester',
          category: 'Testing',
          skills: []
        }
      })
      expect(putResponse.status()).toBe(200)
      expect((await putResponse.json()).name).toBe('Playwright Test Member Updated')

      const patchResponse = await request.patch(url, {
        data: { role: 'Automation Tester' }
      })
      expect(patchResponse.status()).toBe(200)
      expect((await patchResponse.json()).role).toBe('Automation Tester')

      const deleteResponse = await request.delete(url)
      expect(deleteResponse.status()).toBe(200)
      created = false

      const missingResponse = await request.get(url)
      expect(missingResponse.status()).toBe(404)
    } finally {
      if (created) await request.delete(url).catch(() => {})
    }
  })
})
