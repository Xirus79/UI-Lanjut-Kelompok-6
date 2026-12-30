# Component Architecture — PortoLink

PortoLink menggunakan arsitektur **Vue 3 Composition API** dengan pemisahan tanggung jawab yang jelas antara **Views**, **Reusable Components**, **Composables (State)**, **Services (HTTP API)**, dan **Pure Logic Helpers**.

---

## Diagram Aliran Data

```mermaid
flowchart TD
  DB["db.json (JSON Server :3001)"] <--> API["src/services/api.js (Axios)"]
  API <--> Portfolio["src/composables/usePortfolio.js"]
  Logic["src/logic.js (Pure Helpers)"] --> Portfolio
  Logic --> Views["Views (Home, Team, Profile, Projects, ProjectDetail, Contact, Admin)"]
  Portfolio --> Views
  API --> DetailViews["ProfileView & ProjectDetailView & AdminView"]
  Auth["useAuth / useTheme / useToast / useFilters"] --> Views
  Views --> Components["Reusable Components"]
```

---

## 1. Struktur Halaman (`src/views/`)

| File | Route | Tanggung Jawab |
|---|---|---|
| `HomeView.vue` | `/` | Hero, ringkasan statistik API, prinsip portofolio, anggota & proyek unggulan |
| `TeamView.vue` | `/tim` | Direktori anggota, pencarian, dan filter role |
| `ProfileView.vue` | `/profile/:id` | Profil lengkap anggota, about, skills, skill groups, pengalaman, pendidikan, sertifikasi, proyek terkait, edit CV (admin) |
| `ProjectsView.vue` | `/proyek` | Daftar seluruh proyek dengan search, filter kategori, anggota, jenis proyek, dan Clear Filter |
| `ProjectDetailView.vue` | `/proyek/:id` | Detail proyek, galeri + lightbox, overview, fitur, stack, tautan eksternal, kontributor, kelola kontributor (admin) |
| `ContactView.vue` | `/kontak` | Informasi kelompok & direktori kontak anggota dengan salin email |
| `LoginView.vue` | `/login` | Form login demo admin lokal |
| `AdminView.vue` | `/admin` | Panel admin CRUD anggota, proyek, dan kontributor |

---

## 2. Reusable Components (`src/components/`)

### Layout & Navigasi
- `Navbar.vue` — Navigasi desktop & mobile hamburger, toggle tema, indikator login admin.
- `AppFooter.vue` — Informasi akademik, navigasi cepat, tautan kontak.
- `SectionHeading.vue` — Header bagian konsisten dengan eyebrow, judul, deskripsi, dan slot aksi.

### Kartu & Badge
- `ProfileCard.vue` — Kartu anggota dengan foto/inisial, role, kategori, jumlah proyek, skill chips, tautan profil.
- `ProjectCard.vue` — Kartu proyek dengan cover/fallback gradien, badge kategori & tipe, tech stack, avatar kontributor.
- `ContributorCard.vue` — Kartu kontributor yang membedakan label internal vs eksternal & lead badge.
- `CategoryBadge.vue` — Badge warna aksen (`plum`, `gold`, `muted`).
- `TechnologyBadge.vue` — Badge teknologi/skill.

### Kontrol Input & Filter
- `SearchInput.vue` — Input pencarian dengan ikon dan tombol clear.
- `FilterDropdown.vue` — Dropdown select terstandarisasi untuk kategori & anggota.
- `RoleFilter.vue` — Tombol filter kategori/role anggota dengan ikon.
- `BaseButton.vue` — Komponen tombol reusable.

### State & Feedback
- `StateBox.vue` — Pembungkus deklaratif untuk menangani `loading`, `error`, `empty`, dan konten utama.
- `LoadingState.vue` & `SkeletonCard.vue` — Skeleton loading saat request API berjalan.
- `ErrorState.vue` — Pesan error API dengan tombol **Coba lagi**.
- `EmptyState.vue` — Tampilan kosong informatif dengan tombol aksi opsional (mis. reset filter).
- `ToastHost.vue` — Menampilkan notifikasi toast sukses/error.

### Modal
- `BaseModal.vue` — Dialog teleport dengan backdrop blur, scroll lock, dan penutupan tombol `Escape`.
- `ContactModal.vue` — Detail kontak anggota, salin email/nomor, tautan email/WhatsApp/LinkedIn/GitHub.
- `FormModal.vue` — Modal form dinamis untuk tambah/edit info anggota dengan validasi required, email, dan URL.
- `ProjectFormModal.vue` — Modal tambah/edit proyek beserta galeri dan validasi URL.
- `ContributorModal.vue` — Modal kelola kontributor internal/eksternal (tambah, **edit kontribusi**, hapus, cegah duplikat internal, `memberId: null` untuk eksternal).
- `CvSectionModal.vue` — Modal edit section CV anggota pada halaman profil dengan validasi URL.

---

## 3. Composables (`src/composables/`)

- `usePortfolio.js` — Mengambil bundle data (`members`, `projects`, `projectMembers`), menghitung `categories`, `memberRoles`, `stats`, dan menyediakan `projects` hasil `enrichProjects`.
- `useFilters.js` — State filter bersama agar pencarian & filter tetap konsisten selama navigasi.
- `useAuth.js` — State login admin berbasis `sessionStorage`.
- `useTheme.js` — State dark/light mode tersimpan di `localStorage` dan diterapkan ke class `dark` pada `<html>`.
- `useToast.js` — Antrean notifikasi toast reaktif dengan auto-dismiss.
- `useMembers.js` — Composable sederhana pemuat daftar anggota.

---

## 4. Services & Pure Logic

- `src/services/api.js` — Instans Axios terpusat (`VITE_API_BASE_URL || 'http://localhost:3001'`, timeout 10 detik), path segment di-encode dengan `encodeURIComponent`.
- `src/logic.js` — Kumpulan fungsi murni (mudah diuji dengan Vitest): `toList`, `linesToList`, `slugify`, `getInitials`, `formatWhatsAppUrl`, `isValidHttpUrl`, `isExternalRelation`, `filterMembers`, `getProjectContributors`, `resolveProjectType`, `getProjectsForMember`, `enrichProjects`, `filterProjects`, `parseSkills`, `applyEndorse`, `checkLogin`.
