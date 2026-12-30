# API Documentation — PortoLink

Backend lokal PortoLink menggunakan **JSON Server 0.17.4** dengan sumber data `db.json` dan HTTP client **Axios** (`src/services/api.js`).

- **Base URL:** `http://localhost:3001` (dapat di-override via `VITE_API_BASE_URL` di `.env`)
- **Perintah Menjalankan API:** `npm run api` (`json-server db.json --port 3001 --foreignKeySuffix _fk`)

> **Mengapa `--foreignKeySuffix _fk` digunakan?**
> Pada JSON Server 0.17, fitur auto-cascade `getRemovable` memiliki bug (`TypeError: Cannot read properties of null (reading 'toString')`) ketika ada field berakhiran `Id` bernilai `null` seperti `memberId: null` pada kolaborator eksternal. Menetapkan `--foreignKeySuffix _fk` mencegah crash HTTP 500 pada `DELETE /members/:id` sekaligus menjaga integritas relasi eksternal; penghapusan relasi terkait ditangani secara eksplisit oleh aplikasi di `AdminView.vue`.

---

## Ringkasan Resource

| Resource | Deskripsi | Jumlah Data Saat Ini |
|---|---|---|
| `members` | Data profil individual anggota resmi PortoLink | 6 |
| `projects` | Data proyek (individual maupun collaborative) terpisah dari anggota | 10 |
| `projectMembers` | Tabel relasi many-to-many antara proyek dan kontributor (internal/eksternal) | 18 (12 internal, 6 eksternal) |

---

## 1. Endpoint `members`

| Method | Endpoint | Fungsi di `api.js` | Deskripsi |
|---|---|---|---|
| `GET` | `/members` | `getMembers()` | Mengambil seluruh daftar anggota |
| `GET` | `/members/:id` | `getMember(id)` | Mengambil detail satu anggota berdasarkan ID |
| `POST` | `/members` | `createMember(payload)` | Menambahkan anggota baru |
| `PUT` | `/members/:id` | `updateMember(payload)` | Memperbarui seluruh data anggota |
| `PATCH` | `/members/:id` | `patchMember(id, patch)` | Memperbarui sebagian field anggota (mis. section CV, skills) |
| `DELETE` | `/members/:id` | `deleteMember(id)` | Menghapus anggota berdasarkan ID |

### Contoh Response `GET /members/7`

```json
{
  "id": 7,
  "name": "Reza Mohammad Rifky",
  "role": "System Analyst",
  "category": "System Analyst",
  "headline": "S1 Sistem Informasi | System Analyst",
  "location": "Tangerang, Indonesia",
  "phone": "081382369934",
  "github": "https://github.com/R3ZA2",
  "linkedin": "",
  "email": "rezarifk2@gmail.com",
  "photo": "/reza/foto.png",
  "about": "...",
  "skills": [
    { "name": "Analisis Sistem", "desc": "..." }
  ],
  "experience": [],
  "education": [],
  "certifications": []
}
```

### Contoh Request `POST /members`

```json
{
  "name": "Nama Anggota",
  "role": "Frontend Developer",
  "category": "Frontend",
  "headline": "S1 Sistem Informasi | Vue & Tailwind",
  "location": "Jakarta, Indonesia",
  "email": "anggota@example.com",
  "phone": "081234567890",
  "photo": "",
  "about": "Deskripsi singkat anggota.",
  "github": "https://github.com/username",
  "linkedin": "https://linkedin.com/in/username",
  "skills": [
    { "name": "Vue.js", "level": 85, "endorsements": 0 }
  ],
  "experience": [],
  "education": [],
  "certifications": []
}
```

---

## 2. Endpoint `projects`

| Method | Endpoint | Fungsi di `api.js` | Deskripsi |
|---|---|---|---|
| `GET` | `/projects` | `getProjects()` | Mengambil seluruh daftar proyek |
| `GET` | `/projects/:id` | `getProject(id)` | Mengambil detail satu proyek berdasarkan ID |
| `POST` | `/projects` | `createProject(payload)` | Membuat proyek baru |
| `PUT` | `/projects/:id` | `updateProject(payload)` | Memperbarui seluruh data proyek |
| `PATCH` | `/projects/:id` | `patchProject(id, patch)` | Memperbarui sebagian field proyek |
| `DELETE` | `/projects/:id` | `deleteProject(id)` | Menghapus proyek berdasarkan ID |

### Contoh Response `GET /projects/affan-siar`

```json
{
  "id": "affan-siar",
  "title": "SIAR - Sistem Informasi Arsip & Routing",
  "description": "Platform pengelolaan arsip dan surat untuk Fakultas Psikologi Universitas Indonesia...",
  "category": "Sistem Informasi",
  "meta": "2026 · F.Psi UI",
  "projectType": "individual",
  "status": "",
  "background": "...",
  "goal": "...",
  "features": [
    "Penomoran surat otomatis",
    "Pembuatan naskah"
  ],
  "technologies": [
    "Sistem Informasi",
    "Laravel",
    "SSO Fakultas",
    "Arsip & Routing"
  ],
  "coverImage": "/affan/siar.jpg",
  "gallery": [],
  "demoUrl": "https://siar-psi-ui.vercel.app/",
  "repositoryUrl": "https://github.com/Leitzch/SIAR",
  "documentationUrl": "",
  "color": "#047857",
  "createdAt": "2026"
}
```

- Nilai valid `projectType`: `"individual"` atau `"collaborative"`.
- Nilai `gallery`: array objek `{ "src": "/path/gambar.png", "caption": "Keterangan" }`.

---

## 3. Endpoint `projectMembers` (Many-to-Many)

| Method | Endpoint | Fungsi di `api.js` | Deskripsi |
|---|---|---|---|
| `GET` | `/projectMembers` | `getProjectMembers(params)` | Mengambil seluruh relasi kontributor |
| `GET` | `/projectMembers?projectId=:id` | `getProjectMembersByProject(projectId)` | Mengambil kontributor pada proyek tertentu |
| `GET` | `/projectMembers?memberId=:id` | `getProjectMembersByMember(memberId)` | Mengambil proyek yang melibatkan anggota tertentu |
| `POST` | `/projectMembers` | `createProjectMember(payload)` | Menambahkan kontributor internal atau eksternal |
| `PUT` | `/projectMembers/:id` | `updateProjectMember(payload)` | Memperbarui data & deskripsi kontribusi |
| `PATCH` | `/projectMembers/:id` | `patchProjectMember(id, patch)` | Memperbarui sebagian field relasi |
| `DELETE` | `/projectMembers/:id` | `deleteProjectMember(id)` | Menghapus relasi kontributor dari proyek |

### Contoh Relasi Internal

```json
{
  "id": "pm-4",
  "projectId": "affan-fruvit",
  "memberId": 8,
  "externalName": "",
  "affiliation": "internal",
  "contributionRole": "Web Developer",
  "contributionDescription": "Pengembangan UI/UX dan fitur web menggunakan Laravel dan MySQL.",
  "isLead": true
}
```

### Contoh Relasi Eksternal

```json
{
  "id": "pm-1798639299685",
  "projectId": "company-profile-pt-anugerah-prima-printing-7642",
  "memberId": null,
  "externalName": "Ignatius Kevin Jumantang",
  "affiliation": "external",
  "contributionRole": "Fullstack Developer",
  "contributionDescription": "",
  "isLead": false
}
```

---

## 4. Helper Gabungan

- `getPortfolioBundle()` memanggil `GET /members`, `GET /projects`, dan `GET /projectMembers` secara paralel menggunakan `Promise.all` dan mengembalikan `{ members, projects, projectMembers }`.
- `endorseSkill(id, name, delta)` membaca anggota lalu memanggil `PATCH /members/:id` dengan skill yang diperbarui oleh `applyEndorse`.

---

## 5. Status HTTP & Error Handling

- `200 OK`: permintaan baca/ubah/hapus berhasil.
- `201 Created`: resource baru berhasil dibuat (`POST`).
- `404 Not Found`: ID anggota atau proyek tidak ditemukan (ditampilkan sebagai pesan ramah di `StateBox` / `ErrorState`).
- Timeout / network error (`timeout: 10000` ms): menampilkan pesan error koneksi JSON Server beserta tombol **Coba lagi**.
