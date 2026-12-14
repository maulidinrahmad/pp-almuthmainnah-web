// === [BAGIAN: HALAMAN PUBLIK ALUMNI & FORM ISI MANDIRI (src/pages/Alumni.jsx)] ===
import { useEffect, useState } from "react";
import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase/config";
import {
  GraduationCap,
  MapPin,
  Briefcase,
  Search,
  UserPlus,
  CheckCircle2,
  Quote,
} from "lucide-react";

export default function Alumni() {
  // === [SUB-BAGIAN: STATE DIREKTORI ALUMNI & FILTER] ===
  const [alumniList, setAlumniList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterJenjang, setFilterJenjang] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");

  // === [SUB-BAGIAN: STATE FORM PENGISIAN DATA ALUMNI MANDIRI] ===
  const [showForm, setShowForm] = useState(false);
  const [fullName, setFullName] = useState("");
  const [jenjang, setJenjang] = useState("MA");
  const [graduationYear, setGraduationYear] = useState("");
  const [occupation, setOccupation] = useState("");
  const [location, setLocation] = useState("");
  const [testimony, setTestimony] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitFeedback, setSubmitFeedback] = useState(null);

  // Memuat data alumni yang berstatus 'approved'
  useEffect(() => {
    const q = query(collection(db, "alumni"), where("status", "==", "approved"));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const rows = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        // Urutkan tahun lulus terbaru ke terlama secara aman di sisi klien
        rows.sort(
          (a, b) => Number(b.graduationYear || 0) - Number(a.graduationYear || 0)
        );
        setAlumniList(rows);
        setLoading(false);
      },
      (err) => {
        console.error("Gagal memuat data alumni:", err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // === [SUB-BAGIAN: KIRIM PENGAJUAN DATA ALUMNI MANDIRI KE FIRESTORE] ===
  const handleSelfSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitFeedback(null);

    try {
      await addDoc(collection(db, "alumni"), {
        fullName: fullName.trim(),
        jenjang,
        graduationYear: graduationYear.trim(),
        occupation: occupation.trim(),
        location: location.trim(),
        testimony: testimony.trim(),
        source: "self_submitted",
        status: "pending", // Menunggu persetujuan Admin sebelum tampil di direktori
        createdAt: serverTimestamp(),
      });

      setFullName("");
      setGraduationYear("");
      setOccupation("");
      setLocation("");
      setTestimony("");
      setSubmitFeedback({
        type: "success",
        text: "Data alumni Anda berhasil dikirim dan menunggu persetujuan Admin sebelum tampil di direktori.",
      });
    } catch (err) {
      console.error("Gagal mengirim data alumni:", err);
      setSubmitFeedback({
        type: "error",
        text: "Gagal mengirim data alumni. Silakan coba beberapa saat lagi.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const filteredAlumni = alumniList.filter((item) => {
    const matchJenjang =
      filterJenjang === "ALL" || item.jenjang === filterJenjang;
    const qLower = searchTerm.toLowerCase();
    const matchSearch =
      !qLower ||
      item.fullName?.toLowerCase().includes(qLower) ||
      String(item.graduationYear || "").toLowerCase().includes(qLower) ||
      item.occupation?.toLowerCase().includes(qLower) ||
      item.location?.toLowerCase().includes(qLower);
    return matchJenjang && matchSearch;
  });

  return (
    <div className="bg-ivory-bg min-h-screen">
      {/* === [SUB-BAGIAN: HEADER HALAMAN ALUMNI] === */}
      <section className="bg-emerald-pesantren text-white py-12 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-gold-accent text-xs font-semibold uppercase tracking-wider mb-2">
              Jejaring Keluarga Besar
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold">
              Direktori Alumni Al-Muthmainnah
            </h1>
            <p className="text-slate-200 text-sm mt-2 max-w-2xl">
              Menghubungkan alumni MTs dan MA Pondok Pesantren Al-Muthmainnah dalam studi, dakwah, karya, dan pengabdian.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowForm((prev) => !prev)}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gold-accent hover:bg-gold-hover text-emerald-dark font-bold text-sm shrink-0 shadow transition"
          >
            <UserPlus className="w-4 h-4" />
            {showForm ? "Tutup Form Isi Mandiri" : "Isi Data Alumni Mandiri"}
          </button>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* === [SUB-BAGIAN: FORMULIR PENGISIAN DATA ALUMNI MANDIRI] === */}
        {showForm && (
          <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-gold-accent/40 space-y-5">
            <div>
              <h2 className="font-serif text-2xl font-bold text-emerald-pesantren">
                Formulir Pendataan Alumni Mandiri
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Silakan lengkapi data kelulusan Anda. Data akan tampil setelah diverifikasi oleh Admin pesantren.
              </p>
            </div>

            {submitFeedback && (
              <div
                className={`p-3.5 rounded-xl text-xs sm:text-sm border flex items-center gap-2 ${
                  submitFeedback.type === "success"
                    ? "bg-emerald-light border-emerald-pesantren/30 text-emerald-dark"
                    : "bg-red-50 border-red-200 text-red-700"
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{submitFeedback.text}</span>
              </div>
            )}

            <form onSubmit={handleSelfSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nama Lengkap Alumni
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nama lengkap sesuai ijazah"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Jenjang Lulus
                  </label>
                  <select
                    value={jenjang}
                    onChange={(e) => setJenjang(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="MTs">MTs Al-Muthmainnah</option>
                    <option value="MA">MA Al-Muthmainnah</option>
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tahun Lulus / Angkatan
                  </label>
                  <input
                    type="text"
                    required
                    value={graduationYear}
                    onChange={(e) => setGraduationYear(e.target.value)}
                    placeholder="Contoh: 2022"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Kesibukan / Profesi / Studi Saat Ini
                  </label>
                  <input
                    type="text"
                    required
                    value={occupation}
                    onChange={(e) => setOccupation(e.target.value)}
                    placeholder="Contoh: Mahasiswa / Guru / Wirausaha"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Domisili
                  </label>
                  <input
                    type="text"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Contoh: Sumbawa / Mataram"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Kesan / Pesan untuk Pesantren (Opsional)
                </label>
                <textarea
                  rows={2}
                  value={testimony}
                  onChange={(e) => setTestimony(e.target.value)}
                  placeholder="Tuliskan kesan atau harapan untuk Pondok Pesantren Al-Muthmainnah..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 rounded-xl bg-emerald-pesantren hover:bg-emerald-dark text-white font-semibold text-sm transition disabled:opacity-60"
              >
                {submitting ? "Mengirim Data..." : "Kirim Data Alumni"}
              </button>
            </form>
          </div>
        )}

        {/* === [SUB-BAGIAN: FILTER JENJANG & PENCARIAN ALUMNI] === */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col sm:flex-row gap-4 justify-between items-stretch sm:items-center">
          <div className="flex flex-wrap gap-2">
            {[
              { key: "ALL", label: "Semua Alumni" },
              { key: "MTs", label: "Alumni MTs" },
              { key: "MA", label: "Alumni MA" },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilterJenjang(tab.key)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                  filterJenjang === tab.key
                    ? "bg-emerald-pesantren text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-emerald-light"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari nama, tahun lulus, domisili..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-emerald-pesantren"
            />
          </div>
        </div>

        {/* === [SUB-BAGIAN: DAFTAR KARTU ALUMNI] === */}
        {loading ? (
          <div className="grid md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-44 bg-white rounded-2xl border border-slate-100 animate-pulse p-6"
              />
            ))}
          </div>
        ) : filteredAlumni.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
            <GraduationCap className="w-10 h-10 text-emerald-pesantren/50 mx-auto" />
            <h3 className="font-bold text-slate-700">Belum ada data alumni ditampilkan</h3>
            <p className="text-xs sm:text-sm text-slate-500">
              Admin dapat menambahkan data alumni langsung dari Dashboard Admin atau menyetujui pengajuan mandiri alumni.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAlumni.map((alumni) => (
              <div
                key={alumni.id}
                className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded bg-emerald-light text-emerald-pesantren text-xs font-bold">
                    Lulusan {alumni.jenjang}
                  </span>
                  <span className="text-xs font-bold text-gold-hover">
                    Angkatan {alumni.graduationYear || "-"}
                  </span>
                </div>

                <h3 className="font-serif text-lg font-bold text-slate-800">
                  {alumni.fullName}
                </h3>

                <div className="space-y-1.5 text-xs text-slate-600">
                  {alumni.occupation && (
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-3.5 h-3.5 text-emerald-pesantren shrink-0" />
                      <span>{alumni.occupation}</span>
                    </div>
                  )}
                  {alumni.location && (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-emerald-pesantren shrink-0" />
                      <span>{alumni.location}</span>
                    </div>
                  )}
                </div>

                {alumni.testimony && (
                  <p className="text-xs italic text-slate-500 pt-2 border-t border-slate-100 flex items-start gap-1.5">
                    <Quote className="w-3.5 h-3.5 text-gold-accent shrink-0 mt-0.5" />
                    <span>{alumni.testimony}</span>
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}