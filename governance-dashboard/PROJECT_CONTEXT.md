# Project Context

> Dokumen ini ditujukan untuk AI coding assistant (termasuk Claude/agent lain) sebagai konteks **sebelum** melakukan perubahan pada source code project ini. Seluruh isi disusun berdasarkan pembacaan langsung terhadap codebase — bagian yang tidak dapat dipastikan ditandai eksplisit sebagai "Perlu verifikasi".

## 1. Tujuan Project

Governance Dashboard adalah aplikasi **read-only reporting** untuk memvisualisasikan performa tata kelola data (data governance) BPJS Ketenagakerjaan, di atas data yang sumber aslinya tetap berada di Google Sheets. Aplikasi ini tidak menulis apa pun kembali ke sheet — seluruh alur data bersifat satu arah (Sheets → aplikasi → tampilan). Ada tiga area utama: agregat "Governance Health" (halaman `/`), Data Requests (`/data-requests`), dan Data Quality/IGI (`/data-quality`).

## 2. Arsitektur

Next.js 14 App Router monolith. Tidak ada backend terpisah — API routes di `app/api/**` hanya proxy tipis ke fungsi di `lib/`, dipakai oleh tombol Refresh di UI (client-side fetch), bukan untuk konsumsi eksternal.

Alur lapisan: `app/*/page.tsx` (Server Component, fetch awal, `revalidate = 300`) → `components/*Client.tsx` (Client Component, state interaktif) → component presentasional (chart, tabel, kartu) yang menerima data lewat props.

Lapisan data terpisah dari React sepenuhnya: `lib/google-sheets.ts` (koneksi API) → `lib/parse-*.ts` (raw rows → tipe domain) → `lib/get-*.ts` (orkestrasi + fallback sample data) → dipakai baik oleh Server Component maupun API route.

Tidak ada database. Lihat bagian 6 dan 7.

## 3. Teknologi

- **Next.js 14.2.5 (App Router)** — routing, Server/Client Component, API routes, ISR (`revalidate`).
- **React 18.3.1** — UI, di-render lewat Server Component (fetch data) dan Client Component (interaktivitas).
- **TypeScript 5.5.4** — strict mode aktif (`tsconfig.json`: `"strict": true`). Semua tipe domain terpusat di `lib/types.ts`.
- **Tailwind CSS 3.4.6** — satu-satunya mekanisme styling; design token (warna `ink`/`surface`/`teal`/`amber`/`brick`/`line`, font, radius) didefinisikan di `tailwind.config.ts`.
- **Recharts 2.12.7** — semua chart (`components/*Chart.tsx`, dan chart di dalam `GovernanceHealthHero.tsx`).
- **lucide-react** — satu-satunya sumber icon.
- **googleapis + google-auth-library** — akses Google Sheets API (OAuth2, scope read-only).
- **next/font/google** — Space Grotesk (`--font-display`), Inter (`--font-sans`), IBM Plex Mono (`--font-mono`), didaftarkan di `app/layout.tsx`.

## 4. Struktur Directory

Lihat README.md bagian "Struktur Project" untuk pohon direktori lengkap dengan penjelasan tiap folder. Ringkasan tanggung jawab:

- `app/` — routing (halaman + API routes), Server Component saja (tidak ada logic berat di sini).
- `components/` — seluruh React component, satu file per component, PascalCase.
- `lib/` — seluruh logic non-UI: akses data, parsing, business logic, React Context, tipe TypeScript.
- `data/` — dua file sample JSON yang di-commit (`sample-data.json`, `sample-data-quality.json`) + dua file histori yang dibuat otomatis saat runtime dan di-gitignore (`history-snapshot.json`, `health-history.json`).
- `public/` — hanya berisi logo.

## 5. Modul Utama

**`lib/google-sheets.ts`**
- Tanggung jawab: satu-satunya titik akses ke Google Sheets API (OAuth2 client, `fetchSheetValues`, `fetchSheetRanges`).
- Dependency: `googleapis`, `google-auth-library`, environment variable `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`/`GOOGLE_REDIRECT_URI`/`GOOGLE_REFRESH_TOKEN`.
- Dipakai oleh: `lib/get-data-requests.ts`, `lib/get-data-quality.ts`, `app/api/auth/google/*`.

**`lib/parse-data-requests.ts` & `lib/parse-data-quality.ts`**
- Tanggung jawab: mengubah array baris mentah (`unknown[][]`) dari Google Sheets menjadi objek domain (`DataRequest[]`, `RegionQuality[]`, `NikValidity[]`) sesuai `lib/types.ts`.
- Sangat bergantung pada nama kolom persis (`parse-data-requests.ts`, konstanta `COLUMNS`) dan posisi cell range tetap (`parse-data-quality.ts`, dipanggil dengan range yang di-hardcode di `get-data-quality.ts`).
- Tidak punya dependency ke React — pure function, mudah diuji secara terpisah.

**`lib/get-data-requests.ts`, `lib/get-data-quality.ts`, `lib/get-governance-dashboard.ts`**
- Tanggung jawab: orkestrasi — panggil fetch live, bila gagal fallback ke sample data JSON, tandai `source: "sheets" | "sample"`, catat snapshot metrik ke histori lokal.
- `get-governance-dashboard.ts` adalah modul agregasi tertinggi: memanggil kedua fungsi `get-data-requests`/`get-data-quality` secara paralel, lalu menghitung skor gabungan lewat `governance-health.ts`.
- Dipakai oleh: Server Component di `app/*/page.tsx` dan API route pasangannya.

**`lib/governance-health.ts`**
- Tanggung jawab: definisi tipe domain (`DomainKey`, `DomainMetric`, `GovernanceDashboard`, dst.) dan rumus skor Governance Health (`computeHealthScore`, `healthStatus`, `normalizeIgiScore`).
- Business-critical — lihat bagian 11 dan 15.

**`lib/i18n.ts` + `lib/language-context.tsx`**
- Tanggung jawab: satu kamus terjemahan (`translations.en` / `translations.id`) dengan struktur key identik (`Dictionary` = `typeof en`), dan React Context (`useLanguage()`) yang menyediakan dictionary aktif ke seluruh komponen client.
- Dipakai oleh: hampir semua component di `components/`.

**Context lain**: `lib/search-context.tsx` (search string top bar, dipakai `TopBar` dan `DashboardClient`), `lib/sidebar-context.tsx` (buka/tutup sidebar mobile). Ketiga context di-mount sekali di `app/layout.tsx`, membungkus seluruh aplikasi.

## 6. Data Flow

Lihat README.md bagian "Alur Aplikasi" untuk diagram lengkap. Ringkas: Google Sheets → `google-sheets.ts` → `parse-*.ts` → `get-*.ts` (dengan fallback sample data) → Server Component (initial render) atau API route (saat tombol Refresh diklik) → Client Component (state UI) → component presentasional.

Data historis untuk perbandingan ("vs kemarin", tren bulanan) **tidak berasal dari Google Sheets** — dihitung dari data live saat itu lalu disimpan sendiri oleh aplikasi ke file JSON lokal (`lib/history-snapshot.ts`, `lib/health-history.ts`), dibaca kembali pada request berikutnya untuk menghitung delta.

## 7. API / Service Layer

Tidak ada abstraksi "API client" terpusat (tidak ada axios instance, tidak ada wrapper fetch generik). Pola yang dipakai konsisten di tiap `*Client.tsx`:

```ts
async function refresh() {
  setRefreshing(true);
  try {
    const res = await fetch("/api/<nama-route>", { cache: "no-store" });
    const json = await res.json();
    setData(json);
  } finally {
    setRefreshing(false);
  }
}
```

Pola ini diulang identik di `DashboardClient.tsx`, `DataQualityClient.tsx`, dan `GovernanceDashboardClient.tsx` — bukan bug, tapi duplikasi kecil yang bisa jadi kandidat ekstraksi bila menambah halaman baru dengan pola serupa (lihat bagian 14).

Integrasi eksternal satu-satunya adalah Google Sheets API lewat `lib/google-sheets.ts` — lihat bagian 5.

## 8. State Management

Tidak ada state management library eksternal (tidak ada Redux/Zustand/Jotai/dll). Tiga lapis state:

1. **Server-fetched initial data** — diambil di Server Component (`app/*/page.tsx`), dioper sebagai prop `initial` ke Client Component, ditaruh di `useState` di sana sehingga bisa diperbarui lewat `refresh()`.
2. **Local UI state per Client Component** — `useState`/`useMemo` biasa untuk filter, sort, pagination, item terpilih, status loading refresh. Tidak ada state ini yang dibagi lintas komponen di luar hierarki masing-masing halaman.
3. **Global lightweight state via React Context** — `LanguageProvider` (bahasa aktif + dictionary, persisten ke `localStorage` key `governance-dashboard-language`), `SearchProvider` (search string top bar, dibaca oleh `DashboardClient` untuk memfilter tabel Data Requests), `SidebarProvider` (buka/tutup sidebar mobile). Semua context di-mount di `app/layout.tsx`.

## 9. Authentication / Authorization

**Tidak ada implementasi authentication/authorization pengguna aplikasi.** `lib/current-user.ts` berisi objek statis `CURRENT_USER` yang menurut komentar di source code sendiri adalah *"Placeholder signed-in identity — this app has no real authentication/session yet."* Tombol "Log out" di `TopBar.tsx` tidak melakukan aksi logout sungguhan.

Yang ada hanyalah **otorisasi aplikasi ke Google Sheets API** lewat OAuth2 satu kali (`app/api/auth/google/route.ts` dan `.../callback/route.ts`, memakai `lib/google-sheets.ts`) — ini otorisasi tingkat aplikasi/server, bukan sistem login untuk pengguna dashboard.

**Jangan berasumsi ada sistem role/permission** di codebase ini saat mengimplementasikan fitur baru — belum ada sama sekali.

## 10. UI / Component Pattern

- Setiap file component = satu default export, nama file PascalCase sama dengan nama komponen.
- Component interaktif diberi `"use client"` di baris pertama; Server Component (halaman di `app/`) tidak diberi directive ini dan tidak boleh memakai hook React.
- Component halaman utama diberi akhiran `Client` (`DashboardClient`, `DataQualityClient`, `GovernanceDashboardClient`) dan menerima prop `initial`.
- Styling murni lewat className Tailwind inline — tidak ada file CSS module terpisah per komponen (kecuali `app/globals.css` untuk base style & Tailwind directive).
- Komponen kecil yang reusable lintas halaman: `KpiCard`, `StatusBadge` (+ helper `statusLabel()`), `InfoTooltip`, `Pagination`.
- Semua teks yang tampil ke pengguna diambil dari `t` (`useLanguage().t`, tipe `Dictionary`) — tidak ada string UI yang di-hardcode langsung di JSX, kecuali di halaman setup OAuth (`app/api/auth/google/callback/route.ts`, HTML statis untuk developer, bukan bagian UI aplikasi yang di-translate).

## 11. Business Logic

Bagian ini **wajib dipahami sebelum mengubah** file terkait — banyak aturan tidak terlihat jelas dari nama variabel saja.

- **Status SLA (`lib/sla.ts`)**: deadline efektif sebuah request = `memoDeadline` jika terisi (jarang, ±10% data), kalau tidak dihitung dari `requestDate + slaDays`. Status `"over"` = SLA sudah lewat (`isOverdue()` = true), `"warn"` = sisa ≤2 hari, `"ok"` = sisa >2 hari, `"none"` = sudah `done` atau deadline tidak bisa dihitung.
- **Skor Governance Health (`lib/governance-health.ts`)**: rata-rata tertimbang antar 5 domain (`DOMAIN_WEIGHTS`: dataRequests 30%, dataQuality 30%, privacy 15%, compliance 15%, catalog 10%). **Domain yang `available: false` atau `score: null` dikeluarkan sepenuhnya dari perhitungan** (bobotnya tidak dihitung sebagai 0, tapi bobot domain yang tersisa dinormalisasi ulang). Saat ini hanya `dataRequests` dan `dataQuality` yang punya data live; `privacy`/`compliance`/`catalog` selalu `unavailableDomain()`. Bobot ini **secara eksplisit ditandai provisional di komentar kode** — jangan mengubah angka bobot tanpa konfirmasi eksplisit dari pemilik business/metodologi.
- **Status kesehatan (`healthStatus()`)**: `score >= 80` → `"healthy"`, `score >= 60` → `"attention"`, selain itu (termasuk saat `score === null`) → `"critical"` untuk nilai negatif/rendah, tapi **`score === null` justru menghasilkan `"attention"`, bukan `"critical"`** — perilaku yang mudah salah diasumsikan jika tidak membaca kode langsung.
- **Normalisasi skor IGI (`normalizeIgiScore()`)**: asumsi skala 0–10 per Kanwil (`(avgIgi / 10) * 100`), ditandai eksplisit sebagai asumsi sementara karena dokumen metodologi resmi (`SCORING_METHOD.md`, dirujuk di komentar kode) **tidak ada di repository ini**.
- **Row skip rule (`lib/parse-data-requests.ts`)**: baris di sheet tanpa isi kolom "Perihal" dianggap baris spacer/formatting dan otomatis di-drop — ini bukan bug, memang mengikuti cara sheet dipakai sehari-hari oleh tim non-developer.
- **Parsing tanggal (`parseDate()` di `parse-data-requests.ts`)**: format `D/M/YYYY` (locale Indonesia), **bukan** `M/D/YYYY` — asumsi ini penting, jangan diubah tanpa memastikan locale sheet sumbernya.
- **Urutan tampilan Data Requests**: baris sheet berurutan dari lama ke baru (append-only), sehingga `lib/get-data-requests.ts` membalik array (`newestFirst()`) agar tampil terbaru dahulu.
- **Klasterisasi topik (`lib/subject-topics.ts`)**: berbasis keyword matching pada subjek, **sengaja tidak mutually exclusive** — satu request bisa masuk beberapa topik sekaligus, sehingga total persentase antar topik tidak dijumlahkan ke 100%.
- **Referensi nama pengirim (`lib/sender-reference.ts`)**: mapping kode unit → nama lengkap unit, menurut komentar kode berasal dari dokumen `SENDER_REFERENCE.md` (**tidak ada di repository ini** — perlu verifikasi kemutakhirannya di luar codebase). Menurut komentar kode, mapping ini **hanya boleh dipakai untuk teks insight** (mis. `TopSendersCard`), sementara tabel/filter/chart mentah harus tetap menampilkan kode singkatan apa adanya.

## 12. Coding Pattern

- **Naming**: file lib memakai kebab-case (`get-data-requests.ts`), component memakai PascalCase (`DashboardClient.tsx`), function/variable memakai camelCase.
- **Import alias**: `@/*` → root project (`tsconfig.json`, `paths`). Selalu pakai alias ini, bukan relative path panjang, mengikuti pola yang sudah ada.
- **Error handling untuk data eksternal**: pola baku di semua `get-*.ts` adalah `try { fetch live } catch (err) { console.warn(...); return sample data dengan source: "sample" }`. Tidak pernah melempar error ke Server Component/halaman — halaman selalu bisa merender sesuatu.
- **Pemisahan pure logic vs UI**: seluruh perhitungan/transformasi data ditaruh di `lib/*.ts` sebagai pure function tanpa dependency React, dipanggil dari Server Component maupun Client Component. Jangan menaruh business logic di dalam JSX component.
- **Formatting angka**: kolom numerik ditampilkan dengan class Tailwind `tabular` (font monospace, `font-variant-numeric: tabular-nums`, didefinisikan di `app/globals.css`) agar rata kolom. Beberapa komponen punya helper lokal seperti `fmtScore()`, `fmtPct()`, `fmtNum()` (di `DataQualityClient.tsx`) yang tidak dipakai bersama modul lain — periksa dulu apakah sudah ada helper serupa sebelum membuat baru.
- **Duplikasi kecil yang sudah ada** (bukan untuk ditiru, tapi untuk disadari): fungsi `timeAgo()` didefinisikan ulang secara identik/mirip di beberapa `*Client.tsx` alih-alih diekstrak ke `lib/`. Pola `fetch("/api/...", { cache: "no-store" })` di `refresh()` juga diulang di 3 tempat.
- **Tidak ada validasi form** — wajar, karena aplikasi ini murni read-only, tidak ada input data yang dikirim balik ke Sheets.

## 13. File Penting

Peta file berdasarkan jenis perubahan yang kemungkinan diminta (ditentukan dari struktur codebase aktual, bukan asumsi):

**Menambah/mengubah kolom data Data Requests:**
- `lib/types.ts` (interface `DataRequest`)
- `lib/parse-data-requests.ts` (konstanta `COLUMNS`, mapping parsing)
- `components/RequestsTable.tsx`, `components/RequestDetailPanel.tsx` (tampilan)
- `lib/i18n.ts` (label baru di kedua bahasa, namespace `dataRequestsPage`)

**Mengubah rumus/bobot Governance Health:**
- `lib/governance-health.ts` (`DOMAIN_WEIGHTS`, `computeHealthScore`, `healthStatus`, `normalizeIgiScore`)
- `lib/get-governance-dashboard.ts` (pemanggil & perakit domain)
- `components/GovernanceHealthHero.tsx`, `components/DomainOverviewCards.tsx` (tampilan skor)
- **Perlu konfirmasi eksplisit dari pemilik business/metodologi sebelum mengubah — lihat bagian 11.**

**Menambah domain baru pada Governance Health (mis. mengaktifkan Privacy/Compliance/Catalog):**
- `lib/governance-health.ts` (`DomainKey`, `DOMAIN_WEIGHTS`)
- `lib/get-governance-dashboard.ts` (ganti `unavailableDomain()` dengan sumber data nyata)
- Kemungkinan perlu `lib/get-*.ts` dan `lib/parse-*.ts` baru untuk domain tersebut

**Mengubah logic SLA/overdue:**
- `lib/sla.ts` (`slaStatus`, `isOverdue`, `slaText`)
- `lib/home-insights.ts` (`computeSlaPct`, `maxOverdueDays`)
- Konsumen: `components/RequestsTable.tsx`, `components/DashboardClient.tsx` (KPI overdue), `lib/get-governance-dashboard.ts` (attention items)

**Menambah/mengubah bahasa atau teks UI:**
- `lib/i18n.ts` — tambahkan key yang sama persis di objek `en` dan `id`, jangan ubah struktur/nama key tanpa mengubah seluruh pemanggilnya

**Mengubah integrasi Google Sheets (kolom, range, sheet baru):**
- `lib/google-sheets.ts` (koneksi & fetch)
- `lib/parse-data-requests.ts` atau `lib/parse-data-quality.ts` (parsing)
- `lib/get-data-requests.ts` atau `lib/get-data-quality.ts` (orkestrasi + fallback)
- `.env.example` (dokumentasikan variable baru bila perlu)

**Menambah halaman baru:**
- `app/<nama-halaman>/page.tsx` (Server Component)
- `components/<Nama>Client.tsx` (Client Component)
- `app/api/<nama-halaman>/route.ts` (API route untuk tombol refresh, ikuti pola yang sudah ada)
- `components/Sidebar.tsx` (`buildSections()`, tambahkan entry navigasi)
- `lib/i18n.ts` (namespace baru)

## 14. Reusable Components dan Utilities

Gunakan kembali yang berikut alih-alih membuat versi baru:

- `components/KpiCard.tsx` — kartu KPI dengan tone warna (`neutral`/`teal`/`amber`/`brick`/`green`), mendukung `onClick`/`active` untuk KPI yang bisa jadi filter (lihat pemakaian `kpiOverdue` di `DashboardClient.tsx`).
- `components/StatusBadge.tsx` + `statusLabel()` — satu-satunya sumber warna & label status permintaan; jangan bikin mapping warna status baru di tempat lain.
- `components/InfoTooltip.tsx` — tooltip info kecil (dipakai untuk methodology note di `GovernanceHealthHero`).
- `components/Pagination.tsx` — komponen pagination generik.
- `lib/category-colors.ts` (`categoryColor()`) — satu-satunya sumber warna per kategori requester.
- `lib/sla.ts` (`slaStatus()`, `isOverdue()`, `slaText()`) — jangan menghitung ulang logic SLA di komponen manapun.
- `lib/i18n.ts` (`formatMonthLabel()`, `formatFullMonthYear()`) — formatter tanggal/bulan dwibahasa yang sudah ada, pakai ini alih-alih `toLocaleDateString` manual per komponen.
- `useLanguage()` (`lib/language-context.tsx`) — satu-satunya cara mengakses dictionary/bahasa aktif.
- `lib/sender-reference.ts` (`senderFullName()`) dan `lib/subject-topics.ts` (`clusterRequestTopics()`, `TOPIC_KEYWORDS`) — reference data yang sudah ada, jangan diduplikasi.

## 15. Area yang Harus Diubah dengan Hati-hati

- **`lib/parse-data-requests.ts` dan `lib/parse-data-quality.ts`** — sepenuhnya bergantung pada nama kolom sheet persis (`COLUMNS`, `findCol`) dan, untuk Data Quality, posisi cell range yang **di-hardcode** di `lib/get-data-quality.ts` (`A4:R16`, `A18:J30`, `A38:L50`). Kolom yang tidak ditemukan tidak melempar error — `indexOf`/`findIndex` mengembalikan `-1`, dan nilai yang dibaca menjadi `undefined`/`null` secara diam-diam. Perubahan di sheet sumber oleh tim non-developer bisa membuat dashboard menampilkan data kosong/salah tanpa error yang terlihat.
- **`lib/governance-health.ts`** — `DOMAIN_WEIGHTS` dan `normalizeIgiScore()` memengaruhi angka headline yang dilihat eksekutif. Kedua nilai ini eksplisit ditandai provisional di komentar kode. Jangan diubah tanpa instruksi jelas bahwa perubahan metodologi memang diminta.
- **`lib/history-snapshot.ts` dan `lib/health-history.ts`** — menulis langsung ke filesystem lokal server lewat `fs`. Berfungsi baik di lingkungan dev/server tradisional, tapi berisiko tidak berfungsi di lingkungan serverless dengan filesystem ephemeral. Jangan mengasumsikan data yang ditulis di sini pasti persisten di semua lingkungan deployment.
- **`app/api/auth/google/callback/route.ts`** — menampilkan `refresh_token` mentah di response HTML. Ini disengaja untuk alur setup satu kali (per komentar kode: *"Nothing is stored automatically"*), tapi **jangan pernah menambahkan logging, tracking, atau penyimpanan otomatis** terhadap nilai ini di route ini atau route lain.
- **`components/DashboardClient.tsx`** — memakai `useSearchParams()` tanpa `<Suspense>` boundary, menyebabkan `next build` gagal pada tahap static export untuk halaman `/data-requests` (sudah diverifikasi terjadi di lingkungan pengujian saat dokumen ini dibuat). Bila task terkait ini, tanyakan/pastikan dulu apakah user memang meminta perbaikan bug ini sebelum mengubahnya, karena ini di luar lingkup dokumentasi murni.

## 16. Aturan untuk AI Coding Assistant

- Prioritaskan penggunaan component dan utility yang sudah ada (lihat bagian 14) — jangan membuat `KpiCard`, mapping warna status, atau logic SLA versi baru.
- Ikuti architecture dan coding pattern yang sudah digunakan (Server Component tipis + Client Component ber-state + lib murni TypeScript) — lihat bagian 2, 10, dan 12.
- Jangan melakukan restructuring project (memindah folder `app/`/`components/`/`lib`, mengubah alias import, dsb.) tanpa alasan yang jelas dan diminta secara eksplisit.
- Jangan membuat functionality yang duplikat — cek dulu `lib/` dan `components/` sebelum menulis fungsi/komponen baru yang mirip.
- Jangan mengubah file yang tidak berhubungan dengan task yang diminta.
- Pertahankan behavior yang sudah ada kecuali task memang meminta perubahan behavior — termasuk perilaku fallback ke sample data, perilaku rolling history 2-slot, dan asumsi format tanggal `D/M/YYYY`.
- Jangan menambahkan dependency baru (library) jika dependency yang tersedia (Recharts, lucide-react, Tailwind) sudah bisa memenuhi kebutuhan.
- Periksa pattern API/service yang sudah ada (`get-*.ts` → API route → `fetch(..., { cache: "no-store" })` di Client Component) sebelum membuat alur data baru.
- Buat perubahan seminimal mungkin dan tetap fokus pada task — proyek ini tidak memakai pola premature abstraction; tiga baris mirip yang berulang tidak otomatis perlu diekstrak kecuali diminta.
- **Jangan pernah mengekspos secret** — nilai environment variable (`GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN`, dsb.), maupun refresh token yang dihasilkan alur OAuth, tidak boleh muncul di kode, commit, log yang di-commit, atau dokumentasi.
- **Jangan menebak business logic.** Bila requirement terkait bobot skor, ambang batas (threshold), atau aturan bisnis lain tidak jelas atau tidak ada di kode/komentar yang bisa diverifikasi, tandai sebagai "Perlu verifikasi" dan tanyakan ke user alih-alih mengasumsikan angka/aturan.
- Saat mengubah teks yang tampil ke pengguna, selalu ubah lewat `lib/i18n.ts` di kedua bahasa (`en` dan `id`) — jangan hardcode string baru langsung di JSX.
- Saat mengubah apa pun yang berkaitan dengan `lib/governance-health.ts` (bobot, formula, status), perlakukan sebagai perubahan business-critical yang butuh konfirmasi eksplisit dari user, bukan keputusan teknis biasa.

## 17. Technical Debt dan Risiko

- Tidak ada automated test sama sekali — perubahan pada `lib/parse-*.ts` dan `lib/governance-health.ts` (area paling business-critical) tidak punya jaring pengaman otomatis.
- Tidak ada konfigurasi ESLint aktif, sehingga `npm run lint` belum bisa dipakai sebagai gerbang kualitas kode saat ini.
- Bug pre-existing: `next build` gagal pada static export halaman `/data-requests` karena `useSearchParams()` tanpa `Suspense` (lihat bagian 15).
- Penyimpanan histori berbasis file JSON lokal (`fs`) berisiko tidak kompatibel dengan deployment serverless/multi-instance — belum ada strategi migrasi ke database sungguhan yang terlihat di codebase.
- Ketergantungan hard-coded terhadap struktur Google Sheets (nama kolom, cell range tetap untuk Data Quality) — perubahan sheet oleh non-developer adalah titik kegagalan paling mungkin terjadi, dan kegagalannya senyap (fallback ke sample data atau data null, bukan error yang mencolok).
- Dua dokumen yang dirujuk di komentar kode sebagai sumber kebenaran (`SCORING_METHOD.md` untuk metodologi skor, `SENDER_REFERENCE.md` untuk mapping nama unit) **tidak ada di dalam repository ini** — tidak bisa diverifikasi kemutakhirannya dari codebase saja.
- Belum ada authentication/authorization pengguna — bila project ini akan dipakai lintas pengguna dengan kebutuhan akses berbeda, ini adalah pekerjaan besar yang belum dimulai, bukan sekadar konfigurasi.
- Duplikasi kecil (`timeAgo()` di beberapa komponen, pola `refresh()` di 3 Client Component) — bukan risiko besar, tapi berpotensi membuat perilaku antar halaman perlahan tidak konsisten bila diubah satu-satu tanpa disadari.

## 18. Hal yang Perlu Verifikasi

- Versi Node.js yang didukung/direkomendasikan tim (tidak dikunci di `package.json` atau `.nvmrc`).
- Platform/target deployment yang sesungguhnya dipakai atau direncanakan (tidak ada konfigurasi platform spesifik di repository).
- Apakah ketiadaan konfigurasi ESLint memang disengaja/belum sempat, atau ada konfigurasi tim yang tidak disertakan dalam repository ini.
- Isi dan lokasi dokumen `SCORING_METHOD.md` (metodologi resmi skor IGI & Governance Health) dan `SENDER_REFERENCE.md` (mapping resmi kode unit pengirim) — dirujuk di komentar kode tapi tidak ada di repository ini.
- Apakah bobot `DOMAIN_WEIGHTS` dan asumsi skala normalisasi IGI (ceiling 10 per Kanwil) di `lib/governance-health.ts` sudah/akan disahkan sebagai metodologi resmi, atau masih dalam status sementara seperti yang tertulis di komentar kode.
- Rencana untuk domain Privacy, Compliance, dan Data Catalog pada skor Governance Health — apakah akan diaktifkan dengan sumber data nyata, dan kapan.
- Apakah `next build` yang gagal pada halaman `/data-requests` (lihat bagian 15 dan 17) sudah diketahui tim sebelumnya atau merupakan temuan baru.
