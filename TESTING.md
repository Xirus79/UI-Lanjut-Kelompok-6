# Dokumentasi Pengujian PortoLink

Ringkasan eksekusi otomatis terakhir:
- **`npm test` (Vitest v3.2.7):** `17 passed (17)` — 1 test file passed (`tests/logic.test.js`).
- **`npm run build` (Vite v6.4.6):** Build berhasil (`dist/` terbuat tanpa error).
- **Verifikasi Endpoint JSON Server (in-process terhadap `db.json`):** Seluruh endpoint `GET` utama merespons HTTP `200` dengan jumlah data sesuai (`members`: 8, `projects`: 19, `projectMembers`: 19).

---

## 1. Unit Testing Otomatis (`npm test` — `tests/logic.test.js`)

| ID | Skenario Pengujian | Langkah Pengujian | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| TC01 | Filter anggota berdasarkan nama | Memanggil `filterMembers(members, 'andi')` | Mengembalikan 1 anggota: `Andi Saputra` | Mengembalikan 1 anggota (`Andi Saputra`) | Pass |
| TC02 | Filter anggota berdasarkan role/kategori | Memanggil `filterMembers(members, '', 'Data')` | Mengembalikan 1 anggota dengan `id: 3` | Mengembalikan 1 anggota dengan `id: 3` | Pass |
| TC03 | Filter anggota berdasarkan skill | Memanggil `filterMembers(members, 'vue')` | Mengembalikan 1 anggota: `Budi Santoso` | Mengembalikan 1 anggota (`Budi Santoso`) | Pass |
| TC04 | Filter anggota tanpa hasil | Memanggil `filterMembers(members, 'kubernetes', 'Data')` | Mengembalikan array kosong `[]` | Array kosong `[]` | Pass |
| TC05 | Search proyek berdasarkan judul | Memanggil `filterProjects(enriched, { query: 'portolink' }, projectMembers)` | Mengembalikan 1 proyek: `proj-c` | Mengembalikan `['proj-c']` | Pass |
| TC06 | Search proyek berdasarkan teknologi | Memanggil `filterProjects(enriched, { query: 'python' }, projectMembers)` | Mengembalikan 1 proyek: `proj-b` | Mengembalikan `['proj-b']` | Pass |
| TC07 | Filter proyek berdasarkan kategori | Memanggil `filterProjects(enriched, { category: 'UI/UX Design' }, projectMembers)` | Mengembalikan 1 proyek: `proj-a` | Mengembalikan `['proj-a']` | Pass |
| TC08 | Filter proyek berdasarkan kontributor/anggota | Memanggil `filterProjects(enriched, { memberId: '2' }, projectMembers)` | Mengembalikan `['proj-a', 'proj-c']` | Mengembalikan `['proj-a', 'proj-c']` | Pass |
| TC09 | Filter proyek berdasarkan jenis (`individual` / `collaborative`) | Memanggil `filterProjects` dengan `projectType: 'collaborative'` dan `'individual'` | Collaborative: `['proj-a']`; Individual: `['proj-b', 'proj-c']` | Sesuai ekspektasi | Pass |
| TC10 | Relasi anggota dengan seluruh proyek terkait | Memanggil `getProjectsForMember(2, projects, projectMembers)` | Mengembalikan `['proj-a', 'proj-c']` beserta `memberRelation.contributionRole` | Sesuai ekspektasi | Pass |
| TC11 | Relasi proyek dengan anggota internal | Memanggil `getProjectContributors('proj-a', projectMembers, members).internal` | Mengembalikan 2 anggota internal, lead tampil pertama (`Andi Saputra`) | 2 anggota internal, lead pertama | Pass |
| TC12 | Relasi proyek dengan kolaborator eksternal | Memanggil `getProjectContributors('proj-a', projectMembers, members).external` | Mengembalikan 1 eksternal (`Rudi Hartono`, `isExternal: true`, `memberId: null`) | Sesuai ekspektasi | Pass |
| TC13 | Penentuan tipe proyek otomatis & eksplisit | Memanggil `resolveProjectType` untuk grup >1 kontributor, 1 kontributor individual, dan 1 kontributor bertipe collaborative | Mengembalikan `'collaborative'`, `'individual'`, `'collaborative'` | Sesuai ekspektasi | Pass |
| TC14 | Endorse tambah dan tidak negatif | Memanggil `applyEndorse` dengan delta `+1` dan `-99` | Nilai menjadi `3` lalu dibatasi minimum `0` | Sesuai ekspektasi | Pass |
| TC15 | Parse skills menjaga endorse & clamp level | Memanggil `parseSkills('Vue:120, CSS', oldSkills)` | `Vue` level `100` dengan endorse lama `2`; `CSS` level `50` endorse `0` | Sesuai ekspektasi | Pass |
| TC16 | Validasi login admin demo | Memanggil `checkLogin('admin', 'admin123')` dan `checkLogin('admin', 'salah')` | `true` lalu `false` | Sesuai ekspektasi | Pass |
| TC17 | Helper string & utilitas | Menguji `toList`, `linesToList`, `getInitials`, `slugify`, `formatWhatsAppUrl` | Output terformat sesuai spesifikasi | Sesuai ekspektasi | Pass |

---

## 2. Verifikasi Endpoint REST API (`db.json` via `json-server`)

| ID | Endpoint | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| API01 | `GET /members` | HTTP 200, 8 anggota | HTTP 200, 8 anggota | Pass |
| API02 | `GET /members/8` | HTTP 200, `Muhamad Affan Febryan Tanjung` | HTTP 200, `Muhamad Affan Febryan Tanjung` | Pass |
| API03 | `GET /projects` | HTTP 200, 19 proyek | HTTP 200, 19 proyek | Pass |
| API04 | `GET /projects/affan-wattcare` | HTTP 200, `WattCare - Aplikasi Monitoring Konsumsi Listrik`, `projectType: collaborative` | HTTP 200, sesuai | Pass |
| API05 | `GET /projectMembers` | HTTP 200, 19 relasi | HTTP 200, 19 relasi | Pass |
| API06 | `GET /projectMembers?projectId=affan-wattcare` | HTTP 200, 1 relasi awal | HTTP 200, 1 relasi | Pass |
| API07 | `GET /projectMembers?memberId=8` | HTTP 200, 4 relasi | HTTP 200, 4 relasi | Pass |

---

## 3. Daftar Uji Manual UI (Untuk Verifikasi Browser oleh Tim)

> Belum dijalankan secara otomatis di browser headless pada sesi ini; silakan uji langsung setelah menjalankan `npm run api` dan `npm run dev`.

| ID | Skenario | Langkah Pengujian | Expected Result | Status |
|---|---|---|---|---|
| MAN01 | Proteksi route `/admin` | Buka `/admin` sebelum login | Otomatis diarahkan ke `/login` | Pending |
| MAN02 | Login & logout admin | Login dengan `admin` / `admin123`, lalu klik Keluar | Masuk ke panel admin; keluar kembali ke `/` | Pending |
| MAN03 | CRUD anggota & proyek | Tambah, edit, hapus anggota dan proyek di `/admin` | Data berubah di `db.json` dan tetap ada setelah refresh | Pending |
| MAN04 | Tambah kontributor internal & eksternal | Pada `/admin` → Proyek → Kontributor, tambahkan 1 anggota internal & 1 kolaborator eksternal | Keduanya tampil terpisah pada `/proyek/:id` dan proyek tampil di `/profile/:id` anggota internal | Pending |
| MAN05 | Endorse skill | Di `/profile/:id`, klik Endorse lalu klik lagi | Angka naik lalu turun dan bertahan setelah refresh | Pending |
| MAN06 | Error state saat API mati | Hentikan `npm run api`, lalu muat ulang `/proyek` | Muncul `ErrorState` jelas beserta tombol **Coba lagi** | Pending |
| MAN07 | Theme toggle | Klik ikon matahari/bulan di navbar lalu refresh | Beralih dark/light theme dan preferensi tersimpan di `localStorage` | Pending |
| MAN08 | Responsivitas mobile 375px | Buka DevTools mode mobile 375px di semua halaman | Tidak ada horizontal overflow, menu hamburger berfungsi | Pending |
| MAN09 | Lightbox galeri dokumentasi | Buka `/proyek/affan-wattcare` lalu klik salah satu gambar | Modal zoom terbuka dan bisa ditutup dengan `Esc` | Pending |
