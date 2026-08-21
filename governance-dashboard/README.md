# Governance Dashboard — Data Governance Registry (BPJS Ketenagakerjaan)

## Gambaran Umum

Governance Dashboard adalah aplikasi web **read-only reporting** yang menyajikan performa tata kelola data (data governance) BPJS Ketenagakerjaan dalam bentuk dashboard eksekutif. Aplikasi ini **tidak menggantikan** proses kerja yang sudah ada di Google Sheets — sheet tetap menjadi single source of truth, dan tim tetap menginput data seperti biasa di sana. Aplikasi ini hanya membaca (read), membersihkan (clean), dan memvisualisasikan data tersebut.

Masalah yang diselesaikan:
- Data permintaan data (data requests) dan data kualitas (data quality/IGI) tersebar di beberapa Google Sheets yang sulit dibaca cepat oleh pihak eksekutif/manajemen.
- Tidak ada satu angka ringkas yang menggambarkan "kesehatan" tata kelola data secara keseluruhan.
- Tidak ada visualisasi tren, ranking antar Kanwil, dan status SLA yang mudah dipantau.

Aplikasi ini dibangun dengan Next.js (App Router), sudah mendukung dwibahasa (English/Bahasa Indonesia), dan tetap bisa dijalankan tanpa konfigurasi Google Sheets apa pun karena disertai **sample data** nyata (snapshot data 2026 yang sudah dibersihkan).

## Fitur Utama

Berdasarkan source code saat ini, fitur yang benar-benar tersedia:

- **Dashboard utama (`/`)** — skor "Governance Health" (rata-rata tertimbang antar domain), breakdown per domain, tren bulanan, ranking Kanwil berdasarkan skor IGI, daftar "Top Governance Issues", dan bagian "Needs Attention".
- **Halaman Data Requests (`/data-requests`)** — KPI (total, in progress, on hold, disposed, done, overdue), grafik tren permintaan per bulan, grafik per kategori, grafik beban kerja per PIC, grafik topik permintaan (klasterisasi berbasis keyword), kartu "Top Senders", tabel permintaan dengan filter (status, kategori, overdue-only), pencarian, sorting per kolom, pagination, dan panel detail per permintaan.
- **Halaman Data Quality (`/data-quality`)** — Executive Summary otomatis (Kanwil terbaik/terlemah, sub-metrik terkuat/terlemah), KPI skor IGI nasional, tabel ranking IGI per Kanwil (sortable), dan dua tabel validitas NIK (TK Baru & TK Aktif) lengkap dengan perbandingan vs bulan lalu.
- **Dwibahasa (English/Bahasa Indonesia)** — toggle bahasa di top bar, pilihan bahasa disimpan di `localStorage`, seluruh teks UI berasal dari satu kamus terjemahan terpusat.
- **Sumber data ganda dengan fallback otomatis** — aplikasi mencoba membaca dari Google Sheets; jika kredensial belum diatur atau gagal, aplikasi otomatis jatuh ke sample data bawaan tanpa membuat aplikasi error/blank.
- **Refresh manual** — tombol "Refresh" di setiap halaman untuk menarik data terbaru tanpa reload penuh (memanggil API route internal dengan `cache: "no-store"`).
- **Perbandingan "vs kemarin" dan "vs bulan lalu"** — disimpan secara lokal di file JSON di server (lihat bagian Data dan Database).
- **Setup Google OAuth satu kali** — route khusus (`/api/auth/google`) untuk mengotorisasi akun Google pemilik sheet dan mendapatkan refresh token.
- Fitur navigasi sidebar lain (Data Catalog, Business Glossary, Data Privacy, Policy & SOP, AI Insights) **sudah tampil di menu tetapi berlabel "coming soon" dan belum memiliki halaman/route** — ini bukan bug, memang belum diimplementasikan.

## Teknologi yang Digunakan

| Kategori | Teknologi | Versi (package.json) |
|---|---|---|
| Framework | Next.js (App Router) | 14.2.5 |
| Bahasa | TypeScript | 5.5.4 |
| UI Library | React | 18.3.1 |
| Styling | Tailwind CSS + PostCSS + Autoprefixer | 3.4.6 |
| Chart | Recharts | 2.12.7 |
| Icon | lucide-react | 0.383.0 |
| Integrasi Google Sheets | googleapis, google-auth-library | 140.0.1 / 9.11.0 |
| Font | next/font/google (Space Grotesk, Inter, IBM Plex Mono) | bawaan Next.js |
| Package manager | npm (ada `package-lock.json`) | — |

Tidak ada database sungguhan (SQL/NoSQL) yang digunakan — lihat bagian **Data dan Database**.

## Struktur Project

```
governance-dashboard/
├── app/                        # Next.js App Router: halaman & API routes
│   ├── layout.tsx              # Root layout: font, Sidebar, TopBar, Footer, semua context provider
│   ├── page.tsx                # Halaman Dashboard utama ("/")
│   ├── globals.css             # Tailwind directives + sedikit custom CSS
│   ├── data-requests/page.tsx  # Halaman "/data-requests"
│   ├── data-quality/page.tsx   # Halaman "/data-quality"
│   └── api/
│       ├── governance-dashboard/route.ts   # GET, dipakai tombol Refresh di "/"
│       ├── data-requests/route.ts          # GET, dipakai tombol Refresh di "/data-requests"
│       ├── data-quality/route.ts           # GET, dipakai tombol Refresh di "/data-quality"
│       └── auth/google/route.ts            # dan auth/google/callback/route.ts — setup OAuth satu kali
├── components/                 # Semua React component (satu file per component)
│   ├── *Client.tsx              # Client component per halaman (state: filter, sort, pagination, refresh)
│   ├── *Chart.tsx                # Component chart berbasis Recharts
│   ├── KpiCard.tsx, StatusBadge.tsx, Pagination.tsx, InfoTooltip.tsx  # Component kecil yang reusable
│   └── Sidebar.tsx, TopBar.tsx, Footer.tsx, LanguageToggle.tsx        # Shell/layout UI
├── lib/                         # Seluruh logic non-UI (data access, parsing, business logic, context)
│   ├── google-sheets.ts         # Client Google Sheets API + OAuth2
│   ├── get-data-requests.ts     # Orkestrasi: fetch sheet → parse → fallback ke sample data
│   ├── get-data-quality.ts      # Sama seperti di atas, untuk domain Data Quality
│   ├── get-governance-dashboard.ts  # Menggabungkan semua domain + menghitung skor Governance Health
│   ├── parse-data-requests.ts   # Baris mentah Google Sheets → objek DataRequest yang bersih
│   ├── parse-data-quality.ts    # Baris mentah Google Sheets → RegionQuality / NikValidity
│   ├── governance-health.ts     # Rumus skor Governance Health (bobot per domain, status, dsb.)
│   ├── igi-summary.ts           # Executive Summary IGI (Kanwil terbaik/terlemah, dsb.)
│   ├── sla.ts                   # Logic status SLA (ok/warn/over) & deteksi overdue
│   ├── home-insights.ts         # Perhitungan turunan untuk halaman Dashboard (SLA %, dsb.)
│   ├── history-snapshot.ts      # Penyimpanan snapshot "hari ini/kemarin" ke file JSON lokal
│   ├── health-history.ts        # Riwayat skor Governance Health bulanan (append-only, file JSON lokal)
│   ├── sender-reference.ts      # Mapping kode unit pengirim → nama unit lengkap
│   ├── sender-insights.ts       # Agregasi "Top Senders"
│   ├── subject-topics.ts        # Klasterisasi topik permintaan berbasis keyword
│   ├── category-colors.ts       # Warna tetap per kategori requester
│   ├── i18n.ts                  # Kamus terjemahan EN/ID terpusat
│   ├── language-context.tsx, search-context.tsx, sidebar-context.tsx  # React Context (state global ringan)
│   ├── current-user.ts          # Identitas pengguna placeholder (belum ada auth sungguhan)
│   └── types.ts                 # Semua TypeScript interface/type domain data
├── data/
│   ├── sample-data.json         # Snapshot nyata data Data Requests (dipakai saat sheet tidak tersedia)
│   └── sample-data-quality.json # Snapshot nyata data Data Quality (dipakai saat sheet tidak tersedia)
│   # history-snapshot.json & health-history.json dibuat otomatis saat runtime, di-gitignore
├── public/
│   └── logo-bpjstk-white.png
├── .env.example                 # Daftar environment variable yang dibutuhkan (tanpa nilai)
├── tailwind.config.ts           # Design token (warna, font, radius) khusus dashboard ini
├── next.config.mjs               # Konfigurasi Next.js (minimal: reactStrictMode)
└── package.json
```

## Instalasi

Prasyarat: Node.js (Next.js 14 mensyaratkan Node.js 18.17 atau lebih baru menurut dokumentasi resmi Next.js; project ini sendiri tidak mengunci versi Node tertentu — tidak ada field `engines` di `package.json` maupun file `.nvmrc`, jadi **perlu verifikasi** versi Node yang dipakai tim).

```bash
git clone <url-repository-ini>
cd governance-dashboard
npm install
```

Aplikasi **bisa langsung dijalankan setelah `npm install`** tanpa konfigurasi environment variable apa pun, karena akan otomatis menggunakan sample data. Konfigurasi Google Sheets bersifat opsional (lihat bagian **Konfigurasi Environment**).

## Menjalankan Aplikasi

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Menjalankan development server di `http://localhost:3000` dengan hot reload |
| `npm run build` | Build production (`next build`) |
| `npm run start` | Menjalankan hasil build production (`next start`) — jalankan `npm run build` terlebih dahulu |
| `npm run lint` | Menjalankan `next lint` |

Catatan penting soal `npm run lint`: repository ini **belum memiliki file konfigurasi ESLint** (tidak ada `.eslintrc*` di root project). Saat pertama kali dijalankan, `next lint` akan menampilkan prompt interaktif untuk membuat konfigurasi (Strict/Base/Cancel) alih-alih langsung melakukan pengecekan. Perlu verifikasi apakah ini memang belum sempat diatur oleh tim atau memang belum menjadi prioritas.

## Konfigurasi Environment

Salin `.env.example` menjadi `.env.local`, lalu isi sesuai kebutuhan. **Hanya nama variable yang didokumentasikan di sini — jangan pernah mengisi nilai rahasia ke dalam dokumentasi ini atau ke commit apa pun.**

| Environment Variable | Kegunaan |
|---|---|
| `GOOGLE_CLIENT_ID` | OAuth Client ID dari Google Cloud Console, untuk otorisasi akses ke Google Sheets |
| `GOOGLE_CLIENT_SECRET` | OAuth Client Secret pasangan dari `GOOGLE_CLIENT_ID` |
| `GOOGLE_REDIRECT_URI` | Redirect URI OAuth, harus persis sama dengan yang didaftarkan di Google Cloud Console (default lokal: `http://localhost:3000/api/auth/google/callback`) |
| `GOOGLE_REFRESH_TOKEN` | Refresh token hasil otorisasi satu kali lewat `/api/auth/google` — dipakai server untuk membaca sheet tanpa login ulang |
| `GOOGLE_SHEET_ID` | ID spreadsheet utama (Data Requests), diambil dari URL sheet |
| `GOOGLE_SHEET_RANGE` | Nama tab/range yang dibaca dari sheet utama (default: `2026`) |
| `GOOGLE_DQ_SHEET_ID` | ID spreadsheet Data Quality (terpisah dari sheet utama) |

Jika salah satu variable yang dibutuhkan untuk suatu domain belum diisi, aplikasi **tidak error** — domain terkait otomatis jatuh ke sample data bawaan (lihat log server: `[data-requests] Falling back to sample data: ...` atau `[data-quality] Falling back to sample data: ...`).

## Arsitektur Aplikasi

Aplikasi ini adalah **Next.js App Router monolith** — satu aplikasi Next.js yang berperan sekaligus sebagai frontend (React Server & Client Components) dan backend tipis (API routes) yang menjadi proxy read-only ke Google Sheets API. Tidak ada layanan backend terpisah.

Lapisan utama:
1. **Halaman (Server Component)** — `app/*/page.tsx`, mengambil data di server saat request (dengan `revalidate = 300` detik, mekanisme ISR bawaan Next.js) lalu mengoper data awal (`initial`) ke Client Component.
2. **Client Component per halaman** — `components/*Client.tsx`, memegang seluruh interactive state (filter, sort, pagination, item terpilih) dan bisa memicu refresh manual lewat `fetch()` ke API route miliknya sendiri.
3. **API routes** — `app/api/**/route.ts`, endpoint tipis yang hanya memanggil fungsi `lib/get-*.ts` yang sama dengan yang dipakai Server Component, lalu mengembalikannya sebagai JSON. Endpoint ini dipakai tombol "Refresh" di UI (client-side `fetch`), bukan dipanggil pihak eksternal.
4. **Lapisan data/business logic (`lib/`)** — orkestrasi fetch ke Google Sheets, parsing, perhitungan skor, dan fallback ke sample data. Lapisan ini murni TypeScript, tidak bergantung pada React.
5. **Komponen presentasional (`components/`)** — menerima data lewat props, menampilkan UI, menggunakan `useLanguage()` untuk teks.

Tidak ada database eksternal; "penyimpanan" hanya berupa dua file JSON kecil di filesystem server (lihat bagian **Data dan Database**).

## Alur Aplikasi

Contoh alur untuk halaman Data Requests:

```
Google Sheets ("2026" tab)
  → lib/google-sheets.ts (fetchSheetValues, via googleapis + OAuth2)
  → lib/parse-data-requests.ts (baris mentah → DataRequest[] yang tervalidasi)
  → lib/get-data-requests.ts (try live fetch; jika gagal → data/sample-data.json)
  → app/data-requests/page.tsx (Server Component, initial fetch, revalidate 300s)
  → components/DashboardClient.tsx (Client Component: filter, sort, pagination, state UI)
  → KpiCard / TrendChart / CategoryChart / PicWorkloadChart / RequestTopicsChart /
    TopSendersCard / RequestsTable / RequestDetailPanel / Pagination (presentasi)
```

Alur "Refresh" (tanpa reload halaman):

```
User klik tombol Refresh
  → fetch("/api/data-requests", { cache: "no-store" })
  → app/api/data-requests/route.ts
  → lib/get-data-requests.ts (fetch ulang / fallback)
  → response JSON → setState di DashboardClient → UI ter-update
```

Alur skor Governance Health (halaman "/"):

```
lib/get-data-requests.ts + lib/get-data-quality.ts (ambil kedua domain, paralel)
  → lib/home-insights.ts, lib/sla.ts (hitung % SLA, hari overdue terlama, dsb.)
  → lib/igi-summary.ts (ringkasan & statistik per metrik IGI)
  → lib/governance-health.ts (gabungkan jadi satu skor tertimbang per domain)
  → lib/history-snapshot.ts + lib/health-history.ts (baca/simpan histori lokal)
  → GovernanceDashboard object → app/page.tsx → GovernanceDashboardClient.tsx
```

## API dan Integrasi Eksternal

**Google Sheets API** (via package `googleapis` + `google-auth-library`) adalah satu-satunya integrasi pihak ketiga di aplikasi ini.

- Scope OAuth yang diminta: `https://www.googleapis.com/auth/spreadsheets.readonly` (read-only, di `lib/google-sheets.ts`).
- Dua spreadsheet berbeda dibaca:
  - Sheet utama (`GOOGLE_SHEET_ID`), tab/range `GOOGLE_SHEET_RANGE` (default `"2026"`) — sumber data Data Requests.
  - Sheet Data Quality (`GOOGLE_DQ_SHEET_ID`), tab tetap bernama `"IGI 2026"`, dengan tiga blok cell range tetap yang di-hardcode di `lib/get-data-quality.ts`: `A4:R16` (IGI), `A18:J30` (TK Baru), `A38:L50` (TK Aktif). Jika layout tab ini berubah (baris ditambah/dihapus), range ini **harus diperbarui manual**.
- Otorisasi memakai OAuth2 dengan akun Google pribadi (bukan service account) — dijelaskan lengkap di bagian **Authentication dan Authorization**.

**API routes internal** (bukan untuk konsumsi eksternal, hanya dipakai UI aplikasi ini sendiri):

| Route | Method | Fungsi |
|---|---|---|
| `/api/governance-dashboard` | GET | Data agregat untuk halaman "/" |
| `/api/data-requests` | GET | Data untuk halaman "/data-requests" |
| `/api/data-quality` | GET | Data untuk halaman "/data-quality" |
| `/api/auth/google` | GET | Redirect ke halaman consent Google OAuth (setup satu kali) |
| `/api/auth/google/callback` | GET | Menukar `code` dari Google menjadi refresh token, ditampilkan sekali di halaman HTML |

Tidak ada integrasi API pihak ketiga lain (tidak ada payment gateway, tidak ada layanan notifikasi, dsb.) yang ditemukan di codebase.

## Authentication dan Authorization

Perlu dibedakan dua hal berbeda di aplikasi ini:

1. **Otorisasi aplikasi ke Google Sheets** (nyata, sudah diimplementasikan): memakai OAuth2 satu kali dengan akun Google pribadi pemilik sheet. Alurnya: buka `/api/auth/google` di browser → login & approve akses read-only → Google redirect ke `/api/auth/google/callback` dengan sebuah `code` → ditukar menjadi `refresh_token` → refresh token ini disalin manual ke `.env.local` (`GOOGLE_REFRESH_TOKEN`) dan dipakai server untuk semua pembacaan sheet berikutnya tanpa perlu login ulang. Ini adalah otorisasi tingkat **aplikasi**, bukan tingkat pengguna akhir.

2. **Authentication/authorization pengguna aplikasi (login pengguna dashboard)**: **belum ada implementasi nyata**. Identitas yang tampil di pojok kanan atas (nama, inisial, email) berasal dari objek statis `CURRENT_USER` di `lib/current-user.ts`, yang di dalam source code-nya sendiri diberi komentar eksplisit bahwa ini adalah *"Placeholder signed-in identity — this app has no real authentication/session yet."* Tombol "Log out" di UI tidak melakukan proses logout apa pun (hanya menutup dropdown menu). Tidak ada sistem role/permission untuk membedakan akses antar pengguna.

Jika aplikasi ini akan digunakan oleh banyak pengguna dengan kebutuhan akses berbeda, sistem authentication/authorization pengguna **perlu dibangun dari awal** — ini bukan sesuatu yang tinggal diaktifkan.

## Data dan Database

Aplikasi ini **tidak memakai database** (tidak ada SQL/NoSQL, tidak ada ORM/query builder di dependency). Sumber data dan penyimpanan yang benar-benar ada:

1. **Google Sheets** sebagai sumber data utama (live), dibaca read-only seperti dijelaskan di atas.
2. **File JSON statis yang di-bundle bersama kode** (`data/sample-data.json`, `data/sample-data-quality.json`) — snapshot nyata data 2026 yang sudah dibersihkan, dipakai sebagai fallback otomatis kapan pun pembacaan Google Sheets gagal (kredensial belum diisi, sheet tidak bisa diakses, dsb.).
3. **File JSON yang ditulis otomatis oleh server saat runtime** (bukan bagian dari repository, di-gitignore):
   - `data/history-snapshot.json` — menyimpan snapshot metrik "hari ini" dan "kemarin" (rolling 2 slot saja, tanpa histori lebih lama), untuk menghitung delta seperti "vs kemarin" pada Dashboard.
   - `data/health-history.json` — riwayat skor Governance Health bulanan, bersifat append-only dan hanya diisi dari perhitungan nyata (tidak pernah diisi mundur/dipalsukan), dibatasi maksimal 12 bulan terakhir.

Kedua file di poin 3 dibaca/ditulis langsung memakai modul `fs` Node.js terhadap filesystem lokal server (`process.cwd()/data/...`). Ini berarti data historis ini **hanya bertahan selama filesystem server tersebut persisten** — lihat catatan risiko di bagian **Keterbatasan**.

Struktur data utama (lihat `lib/types.ts` untuk definisi lengkap): `DataRequest`, `RegionQuality` (skor IGI per Kanwil), `NikValidity` (validitas NIK per Kanwil), `GovernanceDashboard` (agregat gabungan untuk halaman utama).

## Build dan Deployment

- Build production: `npm run build` (menjalankan `next build`), dijalankan: `npm run start`.
- Tidak ditemukan konfigurasi deployment spesifik di repository ini — tidak ada `vercel.json`, tidak ada `Dockerfile`, tidak ada folder `.github/workflows` (CI/CD). `next.config.mjs` hanya berisi `reactStrictMode: true`, tidak ada pengaturan `output` (misalnya `standalone`/`export`).
- **Perlu verifikasi**: platform hosting yang dipakai/direncanakan tim (Vercel, VM sendiri, container, dsb.) tidak dapat dipastikan dari codebase.
- **Catatan penting sebelum deploy ke platform serverless** (misalnya Vercel default runtime): mekanisme penyimpanan histori lokal (`lib/history-snapshot.ts`, `lib/health-history.ts`) menulis ke filesystem lokal server memakai `fs`. Di banyak platform serverless, filesystem bersifat ephemeral/read-only di antara invocation, sehingga fitur "vs kemarin" dan tren bulanan bisa tidak berfungsi seperti yang diharapkan di lingkungan tersebut. Ini perlu diverifikasi/diuji langsung di platform target sebelum production.
- Saat mencoba menjalankan `npm run build` selama proses dokumentasi ini, ditemukan bahwa proses build **gagal pada tahap static export** untuk halaman `/data-requests` dengan pesan `useSearchParams() should be wrapped in a suspense boundary`. Ini adalah bug yang sudah ada di codebase (bukan sesuatu yang baru diperkenalkan), terkait pemakaian `useSearchParams()` di `components/DashboardClient.tsx` tanpa dibungkus `<Suspense>`. Lihat bagian **Troubleshooting**.

## Panduan Development

Pola/convention yang sudah konsisten dipakai di codebase ini (ikuti pola ini saat menambah kode baru):

- **Server Component vs Client Component**: file di `app/*/page.tsx` adalah Server Component (tanpa `"use client"`), hanya melakukan fetch data awal lalu delegasi ke Client Component. Semua component yang butuh interaktivitas (state, event handler, hook) diberi directive `"use client"` di baris pertama file.
- **Penamaan Client Component per halaman**: memakai akhiran `...Client.tsx` (contoh: `DashboardClient.tsx`, `DataQualityClient.tsx`, `GovernanceDashboardClient.tsx`), menerima data awal lewat prop `initial`, dan memiliki fungsi `refresh()` sendiri yang memanggil API route pasangannya.
- **Satu file lib per tanggung jawab**: pola `get-*.ts` untuk orkestrasi data (fetch live → fallback sample), `parse-*.ts` untuk transformasi data mentah → tipe domain, dan file lain untuk logic murni (`sla.ts`, `governance-health.ts`, `igi-summary.ts`, dsb).
- **Semua teks UI melalui `useLanguage()`**: jangan menulis string UI langsung di JSX — tambahkan key baru di `lib/i18n.ts` (di kedua objek `en` dan `id`) lalu akses lewat `t.<namespace>.<key>`.
- **Import path**: memakai alias `@/*` (dikonfigurasi di `tsconfig.json`) mengarah ke root project, contoh: `import { DataRequest } from "@/lib/types"`.
- **Error handling untuk sumber data eksternal**: setiap fungsi `get-*.ts` membungkus pemanggilan Google Sheets dalam `try/catch`, mencatat `console.warn`, lalu fallback ke sample data — pola ini harus diikuti bila menambah domain data baru agar aplikasi tidak pernah menampilkan halaman error akibat sheet tidak bisa diakses.
- **Warna kategori & status**: dipusatkan di `lib/category-colors.ts` (warna per kategori requester) dan `components/StatusBadge.tsx` (warna per status permintaan) — jangan menduplikasi mapping warna di tempat lain.

## Troubleshooting

- **`npm run build` gagal dengan pesan `useSearchParams() should be wrapped in a suspense boundary` pada halaman `/data-requests`**: ini bug pre-existing di codebase (bukan disebabkan konfigurasi lokal). `useSearchParams()` dipakai di `components/DashboardClient.tsx` tanpa dibungkus `<Suspense>`. Untuk sementara, `npm run dev` tetap berjalan normal karena masalah ini hanya muncul pada tahap static export saat build.
- **`npm run lint` menampilkan prompt interaktif "How would you like to configure ESLint?"**: repository belum memiliki file konfigurasi ESLint. Jalankan sesuai pilihan yang diinginkan tim, atau tambahkan `.eslintrc.json` secara manual.
- **Dashboard tampil tanpa styling (HTML polos, tanpa warna/layout)**: biasanya terjadi bila cache build `.next` menjadi tidak konsisten — misalnya `npm run build` dan `npm run dev` dijalankan berbarengan pada folder project yang sama sehingga saling menimpa cache. Solusi: hentikan semua proses dev/build, hapus folder `.next`, lalu jalankan ulang `npm run dev`.
- **Data yang tampil selalu "Sample data"/"Data contoh" walau environment variable sudah diisi**: cek log server (terminal tempat `npm run dev` berjalan) — akan ada pesan `[data-requests] Falling back to sample data: <alasan>` atau `[data-quality] Falling back to sample data: <alasan>` yang menyebutkan environment variable mana yang belum lengkap atau error apa yang terjadi saat memanggil Google Sheets API.
- **Refresh token OAuth tidak muncul / kosong saat setup**: biasanya karena aplikasi ini sudah pernah diotorisasi sebelumnya oleh akun Google yang sama. Cabut akses aplikasi di `https://myaccount.google.com/permissions`, lalu ulangi kunjungan ke `/api/auth/google`.

## Keterbatasan

- **Belum ada automated test** sama sekali (tidak ditemukan file `*.test.*`/`*.spec.*` maupun folder `__tests__` di luar `node_modules`).
- **Belum ada konfigurasi ESLint** aktif di root project.
- **Belum ada CI/CD** (tidak ditemukan folder `.github/workflows` atau konfigurasi pipeline lain).
- **Belum ada authentication/authorization pengguna** yang sesungguhnya — lihat bagian **Authentication dan Authorization**.
- **Penyimpanan histori berbasis file JSON lokal**, bukan database — berisiko tidak cocok untuk deployment multi-instance atau serverless (lihat bagian **Build dan Deployment**).
- **Bug pre-existing pada `next build`** terkait `useSearchParams()` tanpa `Suspense` boundary di halaman Data Requests (lihat **Troubleshooting**).
- **Ketergantungan tinggi pada struktur Google Sheets**: parsing data (`lib/parse-data-requests.ts`, `lib/parse-data-quality.ts`) bergantung pada nama kolom persis dan (untuk Data Quality) posisi cell range yang di-hardcode. Perubahan struktur sheet oleh tim non-developer berpotensi membuat data salah/kosong tanpa error yang jelas di UI.
- **Bobot skor Governance Health dan asumsi skala normalisasi IGI bersifat provisional**, secara eksplisit ditandai di komentar kode sebagai *"not yet an official business methodology"*. Dokumen metodologi resmi yang dirujuk di komentar kode (`SCORING_METHOD.md`) dan dokumen referensi pengirim (`SENDER_REFERENCE.md`) **tidak ditemukan di dalam repository ini** — perlu verifikasi keberadaan dan isi dokumen tersebut di tempat lain.
- Domain **Privacy, Compliance, dan Data Catalog** pada skor Governance Health masih berupa placeholder (`available: false`, tanpa sumber data) — belum ada implementasi nyata untuk domain-domain ini.
- Item navigasi sidebar (Data Catalog, Business Glossary, Data Privacy, Policy & SOP, AI Insights) hanya tampilan, belum memiliki halaman.
- Versi Node.js yang didukung/direkomendasikan tidak dikunci di project (tidak ada `engines` di `package.json`, tidak ada `.nvmrc`) — perlu verifikasi.
- Target platform deployment tidak dapat dipastikan dari codebase — perlu verifikasi.
