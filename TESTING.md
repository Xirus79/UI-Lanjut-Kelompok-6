# Dokumentasi Pengujian — PortoLink

Seluruh hasil **Unit Testing** dan **API Testing** di bawah ini dicatat berdasarkan eksekusi aktual pada lingkungan lokal. Pengujian yang memerlukan interaksi browser langsung (klik UI, responsivitas visual, tema gelap/terang) belum dijalankan pada browser otomatis dan ditandai **Not Tested**.

- **Unit Test Command:** `npm test` (Vitest v3.2.7) — **2 test files passed, 30/30 tests passed** (durasi ±2.44s)
- **Production Build Command:** `npm run build` (Vite v6.4.6) — **Berhasil** (125 modules transformed)
- **API Probe Command:** JSON Server v0.17.4 pada port 3001 dengan flag `--foreignKeySuffix _fk` (CRUD diuji pada salinan database sementara agar `db.json` tidak berubah) — **11/11 skenario passed**

---

## 1. Unit Testing (`tests/logic.test.js` & `tests/db.test.js`)

| Test ID | Skenario | Langkah Pengujian | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| TC01 | Filter anggota berdasarkan nama | Panggil `filterMembers(members, 'andi')` | 1 anggota: `Andi Saputra` | Sesuai (`PASS`) | Pass |
| TC02 | Filter anggota berdasarkan role/kategori | Panggil `filterMembers(members, '', 'Data')` | 1 anggota: `id = 3` | Sesuai (`PASS`) | Pass |
| TC03 | Filter anggota berdasarkan skill | Panggil `filterMembers(members, 'vue')` | 1 anggota: `Budi Santoso` | Sesuai (`PASS`) | Pass |
| TC04 | Filter anggota tanpa hasil | Panggil `filterMembers(members, 'kubernetes', 'Data')` | Array kosong (`length = 0`) | Sesuai (`PASS`) | Pass |
| TC05 | Search proyek berdasarkan judul | Panggil `filterProjects(enriched, { query: 'portolink' }, projectMembers)` | 1 proyek: `proj-c` | Sesuai (`PASS`) | Pass |
| TC06 | Search proyek berdasarkan teknologi | Panggil `filterProjects(enriched, { query: 'python' }, projectMembers)` | 1 proyek: `proj-b` | Sesuai (`PASS`) | Pass |
| TC07 | Filter proyek berdasarkan kategori | Panggil `filterProjects(enriched, { category: 'UI/UX Design' }, projectMembers)` | 1 proyek: `proj-a` | Sesuai (`PASS`) | Pass |
| TC08 | Filter proyek berdasarkan kontributor/anggota | Panggil `filterProjects(enriched, { memberId: '2' }, projectMembers)` | Proyek `['proj-a', 'proj-c']` | Sesuai (`PASS`) | Pass |
| TC09 | Filter proyek berdasarkan jenis (`individual` vs `collaborative`) | Panggil `filterProjects` dengan `projectType` `'collaborative'` dan `'individual'` | Collab: `['proj-a']`; Solo: `['proj-b', 'proj-c']` | Sesuai (`PASS`) | Pass |
| TC10 | Relasi anggota dengan seluruh proyeknya | Panggil `getProjectsForMember(2, projects, projectMembers)` | Proyek `['proj-a', 'proj-c']` beserta `memberRelation` | Sesuai (`PASS`) | Pass |
| TC11 | Relasi proyek dengan anggota internal | Panggil `getProjectContributors('proj-a', projectMembers, members).internal` | 2 anggota, lead di urutan pertama | Sesuai (`PASS`) | Pass |
| TC12 | Relasi proyek dengan kolaborator eksternal | Panggil `getProjectContributors('proj-a', projectMembers, members).external` | 1 eksternal (`Rudi Hartono`, `isExternal: true`, `memberId: null`) | Sesuai (`PASS`) | Pass |
| TC13 | Penentuan tipe proyek otomatis & eksplisit | Panggil `resolveProjectType` untuk >1 kontributor, 1 individual, dan 1 collaborative | `'collaborative'`, `'individual'`, `'collaborative'` | Sesuai (`PASS`) | Pass |
| TC14 | Endorse tambah dan tidak negatif | Panggil `applyEndorse` dengan delta `+1` dan `-99` | Hasil `3` dan `0` | Sesuai (`PASS`) | Pass |
| TC15 | `parseSkills` mempertahankan endorse lama & clamp level 0–100 | Panggil `parseSkills('Vue:120, CSS', oldSkills)` | `Vue` level 100 endorsements 2; `CSS` level 50 endorsements 0 | Sesuai (`PASS`) | Pass |
| TC16 | Login admin demo | Panggil `checkLogin('admin', 'admin123')` dan `('admin', 'salah')` | `true` lalu `false` | Sesuai (`PASS`) | Pass |
| TC17 | Helper string (`toList`, `linesToList`, `getInitials`, `slugify`, `formatWhatsAppUrl`) | Panggil masing-masing fungsi dengan input uji | Output sesuai format yang diharapkan | Sesuai (`PASS`) | Pass |
| TC18 | Validasi URL (`isValidHttpUrl`) | Uji string kosong, `https://`, `http://`, `javascript:`, dan teks acak | `true`, `true`, `true`, `false`, `false` | Sesuai (`PASS`) | Pass |
| TC19 | Deteksi relasi eksternal & normalisasi `memberId: null` | Panggil `isExternalRelation` dan `getProjectContributors` dengan `memberId: ''` | Eksternal terdeteksi dan `memberId` dinormalisasi ke `null` | Sesuai (`PASS`) | Pass |
| TC20 | Proyek tanpa gambar dan tanpa dokumentasi | Panggil `enrichProjects` pada proyek minimal | `technologies`, `features`, `gallery`, `contributors` default `[]` | Sesuai (`PASS`) | Pass |
| TC21 | Handling data kosong dan `null` | Panggil helper filter/enrich/skill dengan `null`, `[]`, dan item `null` | Tidak melempar error, mengembalikan array aman | Sesuai (`PASS`) | Pass |
| TC22 | Invalid ID atau ID kosong | Panggil `getProjectContributors` dan `getProjectsForMember` dengan `null` / ID tidak ada | `{ internal: [], external: [], all: [] }` / `[]` | Sesuai (`PASS`) | Pass |
| TC23 | Search proyek berdasarkan nama kontributor internal & eksternal | Panggil `filterProjects` dengan query `'citra'` dan `'rudi hartono'` | `['proj-b']` dan `['proj-a']` | Sesuai (`PASS`) | Pass |
| TC24 | Kombinasi filter kategori, anggota, dan tipe proyek | Panggil `filterProjects` dengan 3 filter sekaligus (kasus cocok & kosong) | `['proj-a']` lalu `[]` | Sesuai (`PASS`) | Pass |
| DB01 | Struktur resource `db.json` | Cek `members`, `projects`, `projectMembers` bertipe array | Ketiganya berupa array | Sesuai (`PASS`) | Pass |
| DB02 | Tidak ada key kosong `""` di `db.json` | Cek regex `/""\s*:/` pada teks mentah `db.json` | `null` (0 key kosong) | Sesuai (`PASS`) | Pass |
| DB03 | Keunikan ID seluruh resource | Bandingkan ukuran `Set` ID dengan panjang array | Semua ID unik | Sesuai (`PASS`) | Pass |
| DB04 | Validitas `projectType` & kebersihan field `projects` | Cek enum `individual`/`collaborative` dan tidak adanya field sisa profil | Semua valid & bersih | Sesuai (`PASS`) | Pass |
| DB05 | Validitas foreign key `projectMembers` | Cek `projectId` ada, internal `memberId` ada, eksternal `memberId === null` & `externalName` terisi | Semua 18 relasi valid | Sesuai (`PASS`) | Pass |
| DB06 | Keberadaan file gambar lokal di `public/` | Cek `fs.existsSync` untuk semua `photo`, `coverImage`, `gallery[].src` | Semua file gambar tersedia di `public/` | Sesuai (`PASS`) | Pass |

---

## 2. API Testing (JSON Server lokal port 3001)

| Test ID | Skenario | Langkah Pengujian | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| API01 | Ambil daftar anggota | `GET /members` | HTTP 200, array 6 anggota | HTTP 200, 6 members | Pass |
| API02 | Ambil detail anggota valid | `GET /members/7` | HTTP 200, data Reza Mohammad Rifky | HTTP 200, `name=Reza Mohammad Rifky` | Pass |
| API03 | Ambil anggota tidak ada | `GET /members/99999` | HTTP 404 | HTTP 404 | Pass |
| API04 | Ambil daftar proyek | `GET /projects` | HTTP 200, array 10 proyek | HTTP 200, 10 projects | Pass |
| API05 | Ambil proyek yang dipulihkan | `GET /projects/affan-wattcare` | HTTP 200 dengan `technologies` dan `gallery` lengkap | HTTP 200, `techs=4, gallery=4` | Pass |
| API06 | Ambil proyek tidak ada | `GET /projects/invalid-id` | HTTP 404 | HTTP 404 | Pass |
| API07 | Ambil seluruh relasi kontributor | `GET /projectMembers` | HTTP 200, 18 relasi | HTTP 200, 18 relations | Pass |
| API08 | Filter kontributor berdasarkan proyek | `GET /projectMembers?projectId=learn-evrything-5070` | HTTP 200, 7 kontributor | HTTP 200, 7 contributors | Pass |
| API09 | Filter proyek berdasarkan anggota | `GET /projectMembers?memberId=8` | HTTP 200, 4 proyek | HTTP 200, 4 projects | Pass |
| API10 | CRUD anggota (salinan DB sementara) | `POST` → `PUT` → `PATCH` → `DELETE /members/:id` | Semua berhasil tanpa menghapus eksternal / error 500 | `id=9, POST/PUT/PATCH/DELETE OK` (dengan `--foreignKeySuffix _fk`) | Pass |
| API11 | CRUD proyek & relasi eksternal (salinan DB sementara) | `POST` proyek & `projectMembers` (`memberId: null`) → `PUT` → `DELETE` | Semua berhasil & `memberId` tetap `null` | `project=qa-proj, pm=pm-qa (memberId: null), POST/PUT/DELETE OK` | Pass |

> **Temuan Bug Penting saat API Testing:** Pada pengujian awal tanpa `--foreignKeySuffix _fk`, `DELETE /members/:id` mengembalikan **HTTP 500** (`TypeError: Cannot read properties of null (reading 'toString')` pada `lodash-id`) karena `json-server` 0.17 mencoba memanggil `.toString()` pada `memberId: null`. Masalah telah diperbaiki pada skrip `npm run api` di `package.json` dengan menambahkan `--foreignKeySuffix _fk` sehingga data `memberId: null` tetap terjaga dan seluruh operasi CRUD berjalan normal.

---

## 3. Functional Testing

| Test ID | Skenario | Langkah Pengujian | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| FN01 | Proteksi route `/admin` tanpa login | Akses `/admin` sebelum login | Diarahkan otomatis ke `/login` | Belum diuji di browser | Not Tested |
| FN02 | Perpindahan route dinamis `/profile/:id` antar anggota | Buka profil A lalu navigasi ke profil B | Loading tampil, data lama dibersihkan, data B tampil | Belum diuji di browser (`watch` & reset state sudah diterapkan di kode) | Not Tested |
| FN03 | Perpindahan route dinamis `/proyek/:id` antar proyek | Buka proyek A lalu navigasi ke proyek B | Loading tampil, data lama dibersihkan, data B tampil | Belum diuji di browser (`watch` & reset state sudah diterapkan di kode) | Not Tested |
| FN04 | CRUD anggota & proyek di Panel Admin lalu refresh | Login admin, tambah/ubah/hapus data, muat ulang halaman | Perubahan tersimpan permanen di `db.json` | Belum diuji di browser | Not Tested |
| FN05 | Tambah, edit, dan hapus kontributor internal/eksternal | Buka modal kontributor, tambah/edit kontribusi/hapus | Relasi tersimpan, duplikat internal ditolak, eksternal `memberId: null` | Belum diuji di browser | Not Tested |
| FN06 | Error state & tombol Coba lagi saat API dimatikan | Hentikan `npm run api` lalu muat halaman utama / detail | Muncul pesan error koneksi & tombol retry berfungsi | Belum diuji di browser | Not Tested |
| FN07 | Search, multi-filter, dan Clear Filter pada Tim & Proyek | Kombinasikan kata kunci, kategori, anggota, jenis proyek lalu klik reset | Hasil sesuai filter dan kembali penuh saat di-reset | Belum diuji di browser (logika filter sudah lulus TC01–TC09, TC23–TC24) | Not Tested |

---

## 4. Manual UI Testing

| Test ID | Skenario | Langkah Pengujian | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| UI01 | Responsivitas desktop (1280px+) | Periksa Home, Tim, Profil, Proyek, Detail Proyek, Kontak, Admin | Grid rapi, tidak ada teks bertabrakan atau overflow | Belum diuji di browser | Not Tested |
| UI02 | Responsivitas mobile (375px) | Buka semua halaman pada lebar viewport 375px | Tidak ada horizontal scroll, hamburger navbar berfungsi | Belum diuji di browser | Not Tested |
| UI03 | Theme toggle (Dark / Light Mode) | Klik tombol ganti tema di navbar dan admin sidebar | Seluruh halaman berubah kontras dengan terbaca & tersimpan di `localStorage` | Belum diuji di browser | Not Tested |
| UI04 | Modal, Lightbox & Toast notification | Buka modal kontak, modal lightbox galeri, simpan/hapus data | Modal tertutup dengan `Esc`/klik backdrop, toast muncul & hilang otomatis | Belum diuji di browser | Not Tested |
| UI05 | Fallback gambar proyek tanpa cover | Buka proyek tanpa `coverImage` (mis. `reza-vue`, `reza-cv`) | Tampil banner gradien cadangan tanpa broken image | Belum diuji di browser | Not Tested |
