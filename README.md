# PortoLink — Team & Individual Portfolio Website

PortoLink adalah platform portofolio kelompok dan individual milik **Kelompok 6 — Pengembangan UI Lanjut** (S1 Sistem Informasi, Telkom University Jakarta).

Website ini dirancang agar mampu menampilkan portofolio **secara individual dan kolektif sekaligus**:
- Setiap anggota memiliki halaman profil mandiri (`/profile/:id`).
- Satu proyek dapat melibatkan **banyak anggota internal** PortoLink maupun **kolaborator eksternal**.
- Proyek dapat berupa proyek **individual** maupun **collaborative**.
- Daftar proyek pada halaman profil anggota diambil secara dinamis melalui relasi many-to-many (`projectMembers`) dari REST API lokal.

---

## Teknologi yang Digunakan

- **Vue 3** (Composition API)
- **Vite 6**
- **Tailwind CSS 3.4** (Dark & Light Theme dengan palet Deep Plum, Charcoal, & Warm Gold)
- **Vue Router 4**
- **Axios**
- **JSON Server 0.17** (REST API lokal)
- **db.json** (penyimpanan data lokal; cadangan data lama tersimpan di `db.backup.json`)
- **Vitest 3** (unit testing)

---

## Struktur Folder

```text
├── public/
│   ├── affan/                 # Foto & screenshot proyek Affan
│   └── reza/                  # Foto & diagram UML proyek Reza
├── src/
│   ├── assets/
│   │   └── style.css          # Design tokens, Tailwind layers & transisi
│   ├── components/            # Komponen reusable
│   │   ├── AppFooter.vue
│   │   ├── BaseButton.vue
│   │   ├── BaseModal.vue
│   │   ├── CategoryBadge.vue
│   │   ├── ContactModal.vue
│   │   ├── ContributorCard.vue
│   │   ├── ContributorModal.vue
│   │   ├── CvSectionModal.vue
│   │   ├── EmptyState.vue
│   │   ├── ErrorState.vue
│   │   ├── FilterDropdown.vue
│   │   ├── FormModal.vue
│   │   ├── LoadingState.vue
│   │   ├── Navbar.vue
│   │   ├── ProfileCard.vue
│   │   ├── ProjectCard.vue
│   │   ├── ProjectFormModal.vue
│   │   ├── RoleFilter.vue
│   │   ├── SearchInput.vue
│   │   ├── SectionHeading.vue
│   │   ├── SkeletonCard.vue
│   │   ├── StateBox.vue
│   │   ├── TechnologyBadge.vue
│   │   └── ToastHost.vue
│   ├── composables/           # State management (Composition API)
│   │   ├── useAuth.js
│   │   ├── useFilters.js
│   │   ├── useMembers.js
│   │   ├── usePortfolio.js
│   │   ├── useTheme.js
│   │   └── useToast.js
│   ├── router/
│   │   └── index.js           # Konfigurasi routing & route guard /admin
│   ├── services/
│   │   └── api.js             # Axios HTTP client untuk JSON Server
│   ├── views/                 # Halaman utama aplikasi
│   │   ├── AdminView.vue
│   │   ├── ContactView.vue
│   │   ├── HomeView.vue
│   │   ├── LoginView.vue
│   │   ├── ProfileView.vue
│   │   ├── ProjectDetailView.vue
│   │   ├── ProjectsView.vue
│   │   └── TeamView.vue
│   ├── App.vue
│   ├── logic.js               # Pure helper functions (filter, relasi, dll.)
│   └── main.js
├── tests/
│   ├── db.test.js             # Validasi integritas db.json & aset (6 test cases)
│   └── logic.test.js          # Unit test Vitest helper & filter (24 test cases)
├── API_DOCUMENTATION.md       # Dokumentasi lengkap endpoint REST API lokal
├── COMPONENT_ARCHITECTURE.md  # Struktur komponen & aliran data aplikasi
├── db.backup.json             # Cadangan struktur db.json sebelum migrasi
├── db.pre-qa.backup.json      # Cadangan db.json sebelum perbaikan QA
├── db.json                    # Database JSON Server (members, projects, projectMembers)
├── package.json
├── README.md
├── TASK_BREAKDOWN.md          # Usulan pembagian tugas (template Jira/GitHub Projects)
├── TESTING.md                 # Hasil aktual unit, API, functional & manual testing
└── USER_FLOW.md               # Alur navigasi pengguna & admin
```

---

## Cara Menjalankan Proyek Secara Lokal

### 1. Install dependency

```bash
npm install
```

### 2. Jalankan JSON Server (Terminal 1)

```bash
npm run api
```

API lokal akan berjalan di: **http://localhost:3001**

*(Skrip `npm run api` menjalankan `json-server db.json --port 3001 --foreignKeySuffix _fk` agar JSON Server 0.17 tidak mengalami crash HTTP 500 saat menghapus anggota ketika terdapat relasi eksternal dengan `memberId: null`.)*

### 3. Jalankan Frontend Vite (Terminal 2)

```bash
npm run dev
```

Buka alamat localhost yang ditampilkan Vite (umumnya **http://localhost:5173**).

> **Catatan:** Jangan tutup Terminal 1 saat mengakses website karena seluruh data halaman diambil secara langsung melalui HTTP request Axios ke JSON Server.

---

## Kredensial Admin (Demo Tugas)

Halaman login admin dapat diakses melalui `/login` atau tombol **Admin** pada navbar.

- **Username:** `admin`
- **Password:** `admin123`

Login disimpan sementara pada `sessionStorage` browser untuk kebutuhan demonstrasi tugas (bukan autentikasi produksi).

Fitur Admin meliputi:
- Tambah, edit, dan hapus anggota (`members`).
- Edit lengkap CV anggota (profil, skill, tentang, pengalaman, pendidikan, sertifikasi, grup keahlian) langsung dari halaman `/profile/:id` saat login sebagai admin.
- Tambah, edit, dan hapus proyek (`projects`).
- Tambah, edit kontribusi, dan hapus **kontributor internal** (anggota PortoLink) maupun **kolaborator eksternal** pada setiap proyek (`projectMembers`).

---

## Struktur Resource API (JSON Server)

Terdapat tiga resource utama di `db.json` dengan relasi many-to-many:

### 1. `members`
Menyimpan data profil individu anggota PortoLink (`id`, `name`, `role`, `category`, `headline`, `about`, `location`, `email`, `phone`, `github`, `linkedin`, `photo`, `skills`, `skillGroups`, `experience`, `education`, `certifications`, `quickInfo`, `highlights`).

### 2. `projects`
Menyimpan data proyek secara terpisah dari anggota (`id`, `title`, `description`, `category`, `meta`, `projectType`, `status`, `background`, `goal`, `features`, `technologies`, `coverImage`, `gallery`, `demoUrl`, `repositoryUrl`, `documentationUrl`, `color`, `createdAt`).

- `projectType`: `"individual"` atau `"collaborative"`.

### 3. `projectMembers`
Tabel penghubung many-to-many antara proyek dan kontributornya:

```json
{
  "id": "pm-1",
  "projectId": "reza-apsi",
  "memberId": 7,
  "externalName": "",
  "affiliation": "internal",
  "contributionRole": "System Analyst",
  "contributionDescription": "Pemodelan UML...",
  "isLead": true
}
```

- Untuk kolaborator eksternal: `memberId: null`, `affiliation: "external"`, dan isi `externalName`.

### Daftar Endpoint yang Digunakan

| Method | Endpoint | Kegunaan |
|---|---|---|
| `GET` | `/members` | Daftar seluruh anggota |
| `GET` | `/members/:id` | Detail profil satu anggota |
| `POST` / `PUT` / `PATCH` / `DELETE` | `/members`, `/members/:id` | CRUD anggota & endorse skill |
| `GET` | `/projects` | Daftar seluruh proyek |
| `GET` | `/projects/:id` | Detail satu proyek |
| `POST` / `PUT` / `PATCH` / `DELETE` | `/projects`, `/projects/:id` | CRUD proyek |
| `GET` | `/projectMembers` | Seluruh relasi kontributor |
| `GET` | `/projectMembers?projectId=:id` | Kontributor pada proyek tertentu |
| `GET` | `/projectMembers?memberId=:id` | Proyek yang melibatkan anggota tertentu |
| `POST` / `PUT` / `PATCH` / `DELETE` | `/projectMembers`, `/projectMembers/:id` | CRUD relasi kontributor |

---

## Routing Halaman

- `/` — Home / Landing Page
- `/tim` — Daftar & Pencarian Anggota Tim
- `/profile/:id` — Detail Profil Individu & Portofolio Terkait
- `/proyek` — Showcase Seluruh Proyek dengan Multi-Filter
- `/proyek/:id` — Detail Proyek, Dokumentasi, & Kontributor Internal/Eksternal
- `/kontak` — Direktori Kontak Tim & Anggota
- `/login` — Login Demo Admin
- `/admin` — Panel Manajemen Anggota, Proyek, & Kontributor

*(Route lama `/proyek/:memberId/:pid` otomatis diarahkan ke `/proyek/:pid`.)*

---

## Menjalankan Unit Testing & Production Build

```bash
# Jalankan seluruh unit test Vitest
npm test

# Build aplikasi untuk memastikan tidak ada error kompilasi
npm run build
```

## Dokumentasi Pendukung

- [TESTING.md](./TESTING.md) — Rincian skenario & hasil pengujian aktual (unit, API, functional, manual UI).
- [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) — Daftar endpoint, method, parameter, contoh request/response.
- [USER_FLOW.md](./USER_FLOW.md) — Alur navigasi pengguna dan admin.
- [COMPONENT_ARCHITECTURE.md](./COMPONENT_ARCHITECTURE.md) — Arsitektur komponen, composables, services, dan aliran data.
- [TASK_BREAKDOWN.md](./TASK_BREAKDOWN.md) — Usulan pembagian tugas sebagai dasar manajemen proyek.
