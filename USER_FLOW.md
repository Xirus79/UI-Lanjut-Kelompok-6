# User Flow — PortoLink

Dokumen ini menjelaskan alur navigasi utama pengunjung dan admin pada website PortoLink.

---

## Diagram Alur Utama

```mermaid
flowchart LR
  Home["Home (/)"] --> Team["Tim (/tim)"]
  Home --> Projects["Proyek (/proyek)"]
  Home --> Contact["Kontak (/kontak)"]
  Home --> Admin["Admin (/admin)"]

  Team --> Profile["Profil Anggota (/profile/:id)"]
  Profile --> ProjectDetail["Detail Proyek (/proyek/:id)"]
  Profile --> Team

  Projects --> ProjectDetail
  ProjectDetail --> Projects

  Admin --> Login["Login (/login)"]
  Login --> Admin
```

---

## 1. Home ke Members (`/ → /tim`)
1. Pengunjung membuka halaman utama `/` (`HomeView.vue`).
2. Sistem memuat data `members`, `projects`, dan `projectMembers` dari API (`usePortfolio`).
3. Pengunjung melihat ringkasan statistik tim, anggota unggulan, dan proyek unggulan.
4. Pengunjung mengklik **Kenali Anggota Tim**, **Lihat Semua Anggota →**, atau menu **Tim** di Navbar/Footer.
5. Aplikasi berpindah ke `/tim` (`TeamView.vue`) dan menampilkan seluruh anggota beserta filter role dan pencarian.

## 2. Members ke Member Profile (`/tim → /profile/:id`)
1. Di halaman `/tim`, pengunjung dapat mencari berdasarkan nama/role/skill atau memfilter berdasarkan kategori role.
2. Pengunjung mengklik tombol **Lihat Profil →** pada `ProfileCard`.
3. Router mengarahkan ke `/profile/:id` (`ProfileView.vue`).
4. `ProfileView` mereset state lama, menampilkan loading state, lalu memuat detail anggota dan seluruh relasi proyeknya melalui API.
5. Pengunjung dapat melihat Tentang, Portofolio Proyek terkait, Keahlian Utama, Grup Keahlian, Pengalaman, Pendidikan, Sertifikasi, dan tombol **Hubungi** (membuka `ContactModal`).

## 3. Member Profile ke Project Detail (`/profile/:id → /proyek/:id`)
1. Pada bagian **Portofolio Proyek** di `/profile/:id`, ditampilkan seluruh proyek yang terhubung dengan anggota tersebut beserta peran kontribusinya.
2. Pengunjung mengklik kartu proyek atau tautan **Detail →** pada `ProjectCard`.
3. Router berpindah ke `/proyek/:id` (`ProjectDetailView.vue`).
4. Sistem menampilkan overview, latar belakang, tujuan, fitur utama, technology stack, dokumentasi galeri (dengan lightbox), tautan eksternal jika tersedia, serta kontributor proyek.

## 4. Home ke Projects (`/ → /proyek`)
1. Dari halaman utama `/`, pengunjung mengklik **Jelajahi Proyek →**, **Lihat Semua Proyek →**, atau menu **Proyek** di Navbar/Footer.
2. Aplikasi berpindah ke `/proyek` (`ProjectsView.vue`).
3. Pengunjung dapat menggunakan pencarian, dropdown kategori, dropdown anggota, tab jenis proyek (`Semua Jenis`, `Individual`, `Collaborative`), serta tombol **✕ Clear Filter**.

## 5. Projects ke Project Detail (`/proyek → /proyek/:id`)
1. Pada halaman `/proyek`, pengunjung mengklik gambar cover, judul proyek, atau tautan **Detail →** pada `ProjectCard`.
2. Router berpindah ke `/proyek/:id` (`ProjectDetailView.vue`).
3. Route lama `/proyek/:memberId/:pid` secara otomatis di-redirect ke `/proyek/:pid`.
4. Jika ID tidak ditemukan, `StateBox` menampilkan pesan error 404.

## 6. Project Detail kembali ke Projects (`/proyek/:id → /proyek`)
1. Di bagian kiri atas `ProjectDetailView.vue`, tersedia tombol **← Kembali ke semua proyek**.
2. Mengklik tombol tersebut mengarahkan kembali ke `/proyek`.
3. State filter sebelumnya tetap tersimpan melalui `useFilters` sehingga pengunjung dapat melanjutkan penjelajahan.

## 7. Navigasi menuju Contact (`/ → /kontak`)
1. Dari halaman mana pun, pengunjung dapat mengklik menu **Kontak** di Navbar atau tautan **Hubungi tim →** di Footer.
2. Aplikasi berpindah ke `/kontak` (`ContactView.vue`).
3. Halaman menampilkan informasi Kelompok 6 dan direktori kartu kontak seluruh anggota (tombol Salin Email dengan toast notification, tautan `mailto:`, WhatsApp, GitHub, dan LinkedIn hanya jika data tersedia).

## 8. Alur Admin (Tambahan)
1. Pengunjung mengklik **Admin** di Navbar/Footer menuju `/admin`.
2. Jika belum login, route guard di `src/router/index.js` mengarahkan ke `/login`.
3. Setelah login dengan kredensial demo (`admin` / `admin123`), admin dapat mengelola **Anggota**, **Proyek**, dan **Relasi Kontributor** (tambah, edit kontribusi, hapus) serta mengedit CV langsung di `/profile/:id`.
