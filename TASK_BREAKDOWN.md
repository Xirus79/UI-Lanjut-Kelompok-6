# Task Breakdown — PortoLink (Kelompok 6 UI Lanjut)

Dokumen ini merupakan usulan pembagian pekerjaan terstruktur berdasarkan fitur dan tanggung jawab sebagai dasar pembuatan board **Jira**, **Trello**, atau **GitHub Projects**. Nilai PIC menggunakan placeholder karena pembagian akhir per anggota belum dikonfirmasi.

> Dokumen ini **tidak mengklaim** board Jira/Trello/GitHub Projects sudah aktif; gunakan daftar task ini sebagai template input manual.

| Task ID | Area | Deskripsi | Prioritas | PIC | Status | Acceptance Criteria |
|---|---|---|---|---|---|---|
| PL-01 | UI/UX Design | Finalisasi design system (palet Deep Plum, Charcoal, Warm Gold), tipografi, dark/light mode | High | [PIC UI/UX] | Done | Seluruh halaman memakai token Tailwind & class `.card`/`.btn`/`.input` yang konsisten |
| PL-02 | UI/UX Design | Pemeriksaan visual & responsivitas mobile (375px) dan desktop (1280px+) | High | [PIC UI/UX] | To Do | Tidak ada overflow horizontal, kontras teks baik, navigasi mobile nyaman |
| PL-03 | Frontend Home | Implementasi hero section, ringkasan statistik API, anggota & proyek unggulan | High | [PIC Home] | Done | Data statistik dan kartu diambil dari API lokal, tombol CTA mengarah ke `/proyek` & `/tim` |
| PL-04 | Frontend Members | Halaman daftar anggota (`/tim`), pencarian, dan filter role | High | [PIC Members] | Done | Filter nama/role/skill dan tombol reset filter berfungsi akurat |
| PL-05 | Frontend Members | Halaman profil anggota (`/profile/:id`) lengkap dengan about, skills, pengalaman, pendidikan, sertifikasi, dan proyek terkait | High | [PIC Members] | Done | Reload otomatis saat parameter `:id` berubah, skills individu tampil, proyek terhubung dari API |
| PL-06 | Frontend Projects | Halaman showcase proyek (`/proyek`) dengan search, filter kategori, anggota, jenis proyek, dan Clear Filter | High | [PIC Projects] | Done | Multi-filter berjalan baik dan menampilkan empty state bila tidak ada kecocokan |
| PL-07 | Frontend Projects | Halaman detail proyek (`/proyek/:id`) dengan galeri/lightbox, fitur, stack, tautan, dan kontributor | High | [PIC Projects] | Done | Reload otomatis saat `:id` berubah, fallback banner muncul bila tanpa gambar, tautan eksternal aktif |
| PL-08 | Backend/API | Layanan REST API lokal (`services/api.js` + JSON Server port 3001) untuk CRUD `members`, `projects`, `projectMembers` | High | [PIC API] | Done | Seluruh endpoint CRUD berjalan normal; `DELETE /members/:id` aman dengan `--foreignKeySuffix _fk` |
| PL-09 | Database | Perbaikan struktur & validasi integritas `db.json` (`reza-apsi`, `affan-wattcare`, key kosong, `memberId: null` eksternal) | High | [PIC Database] | Done | `tests/db.test.js` lulus 6/6, backup tersimpan di `db.pre-qa.backup.json` |
| PL-10 | Database | Konfirmasi & lengkapi data proyek kolaboratif `affan-wattcare` (baru 1 kontributor tercatat) | Medium | [PIC Database / Pemilik Proyek] | Needs Review | Daftar kontributor internal/eksternal `affan-wattcare` terkonfirmasi |
| PL-11 | Database | Lengkapi profil & proyek anggota yang masih memakai data placeholder (`Pricennza`, `Fariel`, `Bryan`) dan highlight `Furqon` (`sassasas`) | High | [PIC Masing-masing Anggota] | To Do | Tidak ada email/URL placeholder atau teks uji di `db.json` |
| PL-12 | Integration | Integrasi Panel Admin (`/admin`) untuk CRUD anggota, proyek, tambah/edit/hapus kontributor, dan validasi form | High | [PIC Integration] | Done | Perubahan tersimpan di JSON Server, validasi URL & duplikat kontributor aktif |
| PL-13 | Testing | Automated unit test (`tests/logic.test.js`) & database integrity test (`tests/db.test.js`) dengan Vitest | High | [PIC QA] | Done | `npm test` lulus 30/30 test case |
| PL-14 | Testing | Pengujian manual end-to-end di browser (desktop & 375px mobile, error state API mati, theme toggle, modal, admin CRUD) | High | [PIC QA] | To Do | Seluruh baris `Not Tested` di `TESTING.md` diperbarui dengan hasil nyata |
| PL-15 | Documentation | Penyusunan & sinkronisasi `README.md`, `TESTING.md`, `API_DOCUMENTATION.md`, `USER_FLOW.md`, `COMPONENT_ARCHITECTURE.md`, `TASK_BREAKDOWN.md` | Medium | [PIC Dokumentasi] | Done | Seluruh dokumentasi akurat dan sesuai kondisi source code terbaru |
