// === [BAGIAN: HALAMAN BERANDA (src/pages/Home.jsx)] ===
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  collection,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
} from "firebase/firestore";
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  HeartHandshake,
  PenTool,
} from "lucide-react";
import { db } from "../firebase/config";

export default function Home() {
  // === [SUB-BAGIAN: STATE & LISTENER POJOK ILMU TERPUBLIKASI] ===
  const [pojokIlmu, setPojokIlmu] = useState([]);

  useEffect(() => {
    // Mengambil maksimal 3 artikel yang sudah disetujui Admin ('published')
    const q = query(
      collection(db, "pojok_ilmu"),
      where("status", "==", "published"),
      orderBy("publishedAt", "desc"),
      limit(3)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const pojokIlmuData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setPojokIlmu(pojokIlmuData);
      },
      (error) => {
        console.error("Gagal memuat preview Pojok Ilmu:", error);
      }
    );

    return () => unsubscribe();
  }, []);

  return (
    <div>
      {/* === [SUB-BAGIAN: HERO SECTION] === */}
      <section className="bg-emerald-pesantren text-white py-16 lg:py-24 px-4">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-block px-3.5 py-1 rounded-full bg-white/10 text-gold-accent text-xs font-semibold tracking-wide uppercase">
              Desa Leseng • Kec. Moyo Hulu • Kab. Sumbawa
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold leading-tight">
              Mencetak Generasi Berilmu, Berakhlak Mulia, dan Berwawasan Luas
            </h1>
            <p className="text-slate-200 text-base sm:text-lg leading-relaxed max-w-2xl">
              Pondok Pesantren Al-Muthmainnah menyelenggarakan pendidikan terpadu dengan kurikulum kombinasi kepesantrenan dan pendidikan formal pada jenjang MTs dan MA.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                to="/psb"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gold-accent hover:bg-gold-hover text-emerald-dark font-bold text-sm shadow-lg transition"
              >
                Daftar Santri Baru (PSB)
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/pojok-ilmu"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm transition"
              >
                <BookOpen className="w-4 h-4 text-gold-accent" />
                Baca Pojok Ilmu
              </Link>
            </div>
          </div>

          {/* === [SUB-BAGIAN: KARTU SOROTAN JENJANG PENDIDIKAN] === */}
          <div className="lg:col-span-5 bg-white/10 backdrop-blur border border-white/15 rounded-2xl p-6 sm:p-8 space-y-5">
            <h2 className="font-serif text-xl font-bold text-gold-accent">
              Jenjang Pendidikan Resmi
            </h2>
            <div className="p-4 rounded-xl bg-emerald-dark/60 border border-white/10">
              <div className="flex items-center gap-3 mb-1">
                <GraduationCap className="w-5 h-5 text-gold-accent" />
                <h3 className="font-bold text-white">MTs Al-Muthmainnah</h3>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Pendidikan tingkat menengah pertama dengan penguatan dasar ilmu agama, tahfidz, bahasa, dan kurikulum nasional.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-emerald-dark/60 border border-white/10">
              <div className="flex items-center gap-3 mb-1">
                <GraduationCap className="w-5 h-5 text-gold-accent" />
                <h3 className="font-bold text-white">MA Al-Muthmainnah</h3>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Pendidikan tingkat menengah atas yang menyiapkan santri siap kuliah, berdakwah, dan berkontribusi di tengah masyarakat.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* === [SUB-BAGIAN: LAYANAN CEPAT PESANTREN] === */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link
            to="/psb"
            className="bg-white p-6 rounded-2xl shadow-md border border-slate-100 hover:border-emerald-pesantren transition"
          >
            <GraduationCap className="w-8 h-8 text-emerald-pesantren mb-3" />
            <h3 className="font-bold text-lg text-slate-800 mb-1">PSB Online MTs & MA</h3>
            <p className="text-sm text-slate-600">
              Buat akun pendaftaran, lengkapi berkas, dan pantau hasil verifikasi secara online.
            </p>
          </Link>

          <Link
            to="/pojok-ilmu"
            className="bg-white p-6 rounded-2xl shadow-md border border-slate-100 hover:border-emerald-pesantren transition"
          >
            <PenTool className="w-8 h-8 text-emerald-pesantren mb-3" />
            <h3 className="font-bold text-lg text-slate-800 mb-1">Pojok Ilmu & Karya Tulis</h3>
            <p className="text-sm text-slate-600">
              Kumpulan tulisan inspiratif dan kajian keislaman karya Ustadz/Guru serta Alumni.
            </p>
          </Link>

          <Link
            to="/donasi"
            className="bg-white p-6 rounded-2xl shadow-md border border-slate-100 hover:border-emerald-pesantren transition"
          >
            <HeartHandshake className="w-8 h-8 text-emerald-pesantren mb-3" />
            <h3 className="font-bold text-lg text-slate-800 mb-1">Infaq & Donasi Pesantren</h3>
            <p className="text-sm text-slate-600">
              Salurkan dukungan pembangunan dan pendidikan santri dengan konfirmasi mudah.
            </p>
          </Link>
        </div>
      </section>

      {/* === [SUB-BAGIAN: PREVIEW POJOK ILMU TERPUBLIKASI DI BERANDA] === */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-gold-accent">
              Literasi Pesantren
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-emerald-pesantren mt-1">
              Pojok Ilmu Terbaru
            </h2>
          </div>
          <Link
            to="/pojok-ilmu"
            className="text-sm font-semibold text-emerald-pesantren hover:underline inline-flex items-center gap-1"
          >
            Lihat Semua Karya Tulis <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {pojokIlmu.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
            Belum ada karya tulis Ustadz/Guru atau Alumni yang dipublikasikan.
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {pojokIlmu.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:border-emerald-pesantren/40 flex flex-col justify-between space-y-4 transition"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-block px-2.5 py-0.5 rounded bg-emerald-light text-emerald-pesantren text-xs font-bold">
                      {item.authorRoleLabel || "Kontributor"}
                    </span>
                    {item.category && (
                      <span className="text-[11px] font-medium text-slate-400">
                        {item.category}
                      </span>
                    )}
                  </div>
                  <h3 className="font-serif text-lg font-bold text-slate-800 line-clamp-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed">
                    {item.content}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">
                    {item.authorName || "Penulis Pesantren"}
                  </span>
                  <Link
                    to="/pojok-ilmu"
                    className="text-emerald-pesantren font-semibold hover:underline inline-flex items-center gap-1"
                  >
                    Baca <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}