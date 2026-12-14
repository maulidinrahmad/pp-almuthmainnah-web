// === [BAGIAN: HALAMAN PROFIL & PENDIDIKAN PESANTREN (src/pages/Profil.jsx)] ===
import { Link } from "react-router-dom";
import { BookOpen, GraduationCap, Layers, MapPin, ShieldCheck, ArrowRight } from "lucide-react";

export default function Profil() {
  // === [SUB-BAGIAN: DATA JENJANG PENDIDIKAN (MTs & MA)] ===
  const jenjangList = [
    {
      kode: "MTs",
      nama: "MTs Al-Muthmainnah",
      tingkat: "Madrasah Tsanawiyah (Tingkat Menengah Pertama)",
      deskripsi:
        "Membina pondasi akhlak, baca tulis Al-Qur'an, dasar ilmu syar'i, dan mata pelajaran umum secara seimbang dalam lingkungan pesantren yang kondusif.",
      poinUnggulan: [
        "Pembiasaan ibadah harian & adab keseharian santri",
        "Penguatan dasar ilmu agama, bahasa, dan kurikulum nasional",
        "Pendampingan pembina asrama dan wali kelas berkelanjutan",
      ],
    },
    {
      kode: "MA",
      nama: "MA Al-Muthmainnah",
      tingkat: "Madrasah Aliyah (Tingkat Menengah Atas)",
      deskripsi:
        "Menyiapkan santri menjadi lulusan berwawasan luas, matang secara keilmuan dan kepribadian, serta siap melanjutkan studi atau berkiprah di masyarakat.",
      poinUnggulan: [
        "Pendalaman kajian keislaman dan peminatan akademik",
        "Latihan kepemimpinan, dakwah, dan kemandirian santri",
        "Persiapan kelulusan ke perguruan tinggi maupun pengabdian",
      ],
    },
  ];

  return (
    <div className="bg-ivory-bg">
      {/* === [SUB-BAGIAN: HEADER HALAMAN PROFIL] === */}
      <section className="bg-emerald-pesantren text-white py-14 px-4">
        <div className="max-w-7xl mx-auto">
          <span className="inline-block px-3.5 py-1 rounded-full bg-white/10 text-gold-accent text-xs font-semibold uppercase tracking-wider mb-3">
            Profil Lembaga
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold mb-3">
            Pondok Pesantren Al-Muthmainnah
          </h1>
          <div className="flex items-center gap-2 text-slate-200 text-sm">
            <MapPin className="w-4 h-4 text-gold-accent shrink-0" />
            <span>Desa Leseng, Kecamatan Moyo Hulu, Kabupaten Sumbawa, Nusa Tenggara Barat</span>
          </div>
        </div>
      </section>

      {/* === [SUB-BAGIAN: PROFIL SINGKAT & KURIKULUM KOMBINASI] === */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Profil Pesantren */}
          <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-100 space-y-4">
            <div className="flex items-center gap-2 text-emerald-pesantren font-semibold text-sm">
              <ShieldCheck className="w-5 h-5 text-gold-accent" />
              <span>Tentang Pesantren</span>
            </div>
            <h2 className="font-serif text-2xl font-bold text-slate-800">
              Menyatukan Kekokohan Nilai Pesantren & Kesiapan Zaman
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Pondok Pesantren Al-Muthmainnah hadir di Desa Leseng, Kecamatan Moyo Hulu, Kabupaten Sumbawa sebagai wadah pendidikan Islam yang menanamkan ketakwaan, kedisiplinan, kejujuran, dan kecintaan terhadap ilmu.
            </p>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Melalui pembinaan berasrama dan kegiatan belajar terarah, santri dibimbing agar tidak hanya unggul dalam pemahaman ilmu, tetapi juga santun dalam bersikap dan bermanfaat bagi lingkungan sekitar.
            </p>
          </div>

          {/* Kurikulum Kombinasi */}
          <div className="lg:col-span-5 bg-emerald-light/70 p-6 sm:p-8 rounded-2xl border border-emerald-pesantren/15 space-y-4">
            <div className="flex items-center gap-2 text-emerald-pesantren font-semibold text-sm">
              <Layers className="w-5 h-5 text-gold-accent" />
              <span>Sistem Pembelajaran</span>
            </div>
            <h2 className="font-serif text-2xl font-bold text-emerald-pesantren">
              Kurikulum Kombinasi
            </h2>
            <p className="text-slate-700 text-sm leading-relaxed">
              Al-Muthmainnah menerapkan <strong>kurikulum kombinasi</strong> yang memadukan muatan kepesantrenan (keislaman, akhlak, pembiasaan ibadah, dan literasi keagamaan) dengan kurikulum pendidikan madrasah/nasional.
            </p>
            <div className="bg-white rounded-xl p-4 border border-slate-200/80">
              <p className="font-arabic text-xl text-emerald-pesantren text-right leading-loose mb-1">
                طَلَبُ الْعِلْمِ فَرِيضَةٌ عَلَى كُلِّ مُسْلِمٍ
              </p>
              <p className="text-xs text-slate-500">
                Semangat menuntut ilmu menjadi landasan utama pembinaan santri sehari-hari.
              </p>
            </div>
          </div>
        </div>

        {/* === [SUB-BAGIAN: DAFTAR JENJANG MTs & MA] === */}
        <div className="space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-gold-accent">
              Satuan Pendidikan
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-emerald-pesantren mt-1">
              Jenjang MTs & MA Al-Muthmainnah
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {jenjangList.map((item) => (
              <div
                key={item.kode}
                className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-100 flex flex-col justify-between space-y-6"
              >
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-light text-emerald-pesantren text-xs font-bold">
                    <GraduationCap className="w-4 h-4" />
                    <span>{item.kode}</span>
                  </div>
                  <h3 className="font-serif text-2xl font-bold text-slate-800">
                    {item.nama}
                  </h3>
                  <p className="text-xs font-medium text-gold-accent">{item.tingkat}</p>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.deskripsi}</p>

                  <ul className="pt-2 space-y-2 text-sm text-slate-700">
                    {item.poinUnggulan.map((poin, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="w-2 h-2 rounded-full bg-gold-accent mt-1.5 shrink-0" />
                        <span>{poin}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-500">Pendaftaran dibuka online</span>
                  <Link
                    to="/psb"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-pesantren hover:text-emerald-dark"
                  >
                    Daftar {item.kode} <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* === [SUB-BAGIAN: AJAKAN PSB & POJOK ILMU] === */}
        <div className="bg-emerald-pesantren text-white rounded-2xl p-6 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <h3 className="font-serif text-2xl font-bold">
              Siap Bergabung Bersama Keluarga Besar Al-Muthmainnah?
            </h3>
            <p className="text-sm text-slate-200">
              Daftarkan putra-putri Anda pada jenjang MTs atau MA melalui portal PSB online.
            </p>
          </div>
          <Link
            to="/psb"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gold-accent hover:bg-gold-hover text-emerald-dark font-bold text-sm shrink-0 transition"
          >
            <BookOpen className="w-4 h-4" />
            Buka Form PSB
          </Link>
        </div>
      </section>
    </div>
  );
}