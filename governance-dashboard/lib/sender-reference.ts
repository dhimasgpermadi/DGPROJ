// Official Kode -> Nama Unit mapping (SENDER_REFERENCE.md, Data Governance Team v1.0).
// Per that doc: dashboard tables/filters/charts must keep showing the raw
// abbreviation. Full names are only for AI-generated insight copy — this file
// backs insight components like TopSendersCard, not the raw requests table.
export const SENDER_REFERENCE: Record<string, string> = {
  KSA: "Deputi Bidang Kepesertaan Program Khusus dan Keagenan",
  KSI: "Deputi Bidang Kepesertaan Korporasi & Institusi",
  "TUGAS KARYA": "Tugas Karya",
  OKL: "Deputi Bidang Operasional dan Kanal Layanan",
  KLP: "Deputi Bidang Kebijakan Pelayanan Program",
  LDC: "Deputi Bidang Layanan Digital dan Customer Care",
  AKT: "Deputi Bidang Akuntansi",
  KEU: "Deputi Bidang Keuangan",
  "BIRO KEU": "Biro Pengendalian Keuangan",
  ASP: "Deputi Bidang Aset dan Sarana Prasarana",
  HCP: "Deputi Bidang Human Capital",
  RPT: "Deputi Bidang Arsitektur dan Pengembangan Teknologi Informasi",
  PDN: "Deputi Bidang Pengadaan",
  IPT: "Deputi Bidang Infrastruktur dan Operasional TI",
  MDT: "Deputi Bidang Manajemen Data dan Analitik",
  SBD: "Deputi Bidang Sekretariat Badan",
  REN: "Deputi Bidang Perencanaan Strategis dan Transformasi",
  LND: "Deputi Bidang Learning and Development",
  AKR: "Deputi Bidang Aktuaria dan Riset",
  SPI: "Satuan Pengawas Internal",
  KOM: "Deputi Bidang Komunikasi",
  KHK: "Deputi Bidang Kepatuhan & Hukum",
  APF: "Deputi Bidang Analisis Portofolio",
  INL: "Deputi Bidang Investasi Langsung",
  MRK: "Deputi Bidang Manajemen Risiko",
  SDW: "Sekretariat Dewan Pengawas",
  YAK: "Yayasan Kesejahteraan Karyawan",
  WRK: "Deputi Bidang Pengawasan & Pemeriksaan",
  PMD: "Deputi Bidang Pendapatan Tetap dan Pasar Modal",
  PDT: "Deputi Direktur Bidang Pendapatan Tetap",
  SA: "Staf Ahli",
  PMO: "Deputi Direktur Bidang Project Management Office",
  SUMBAGUT: "Kanwil Sumbagut",
  SUMBAGSEL: "Kanwil Sumbagsel",
  DKI: "Kanwil DKI Jakarta",
  JABAR: "Kanwil Jawa Barat",
  JATENG: "Kanwil Jateng dan DIY",
  JATIM: "Kanwil Jatim",
  KALIMANTAN: "Kanwil Kalimantan",
  SULAMA: "Kanwil Sulawesi Maluku",
  SUMBARIAU: "Kanwil Sumbarriau",
  BANTEN: "Kanwil Banten",
  BANUSPA: "Kanwil Banuspa",
  KAPU: "Kanwil Inisiatif Pusat & PBI",
};

export function senderFullName(code: string): string {
  return SENDER_REFERENCE[code] ?? code;
}
