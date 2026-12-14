// === [BAGIAN: HALAMAN PUBLIK POJOK ILMU / POJOK BACA (src/pages/PojokIlmu.jsx)] ===
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { collection, query, where, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "../firebase/config";
import { BookOpen, PenTool, Search, User, Calendar, X } from "lucide-react";

export default function PojokIlmu() {
  // === [SUB-BAGIAN: STATE ARTIKEL, FILTER & MODAL BACA] ===
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeArticle, setActiveArticle] = useState(null);

  const categories = [
    "Semua",
    "Kajian Keislaman",
    "Opini Pendidikan",
    "Kisah & Kiprah Alumni",
    "Literasi & Bahasa",
  ];

  // === [SUB-BAGIAN: AMBIL ARTIKEL BERSTATUS 'published' DARI FIRESTORE] ===
  useEffect(() => {
    const q = query(
      collection(db, "pojok_ilmu"),
      where("status", "==", "published"),
      orderBy("publishedAt", "desc")
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setArticles(list);
        setLoading(false);
      },
      (error) => {
        console.error("Gagal memuat Pojok Ilmu:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // === [SUB-BAGIAN: FILTER KATEGORI & PENCARIAN JUDUL/PENULIS] ===
  const filteredArticles = articles.filter((item) => {
    const matchCategory =
      selectedCategory === "Semua" || item.category === selectedCategory;
    const keyword = searchQuery.toLowerCase();
    const matchSearch =
      !keyword ||
      item.title?.toLowerCase().includes(keyword) ||
      item.authorName?.toLowerCase().includes(keyword) ||
      item.content?.toLowerCase().includes(keyword);
    return matchCategory && matchSearch;
  });

  return (
    <div className="bg-ivory-bg min-h-screen">
      {/* === [SUB-BAGIAN: HEADER HALAMAN POJOK ILMU] === */}
      <section className="bg-emerald-pesantren text-white py-12 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-gold-accent text-xs font-semibold uppercase tracking-wider mb-2">
              Ruang Literasi Pesantren
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold">
              Pojok Ilmu & Pojok Baca
            </h1>
            <p className="text-slate-200 text-sm mt-2 max-w-2xl">
              Karya tulis, gagasan, dan catatan keilmuan dari Ustadz/Guru serta Alumni Pondok Pesantren Al-Muthmainnah.
            </p>
          </div>
          <Link
            to="/penulis"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gold-accent hover:bg-gold-hover text-emerald-dark font-bold text-sm shrink-0 shadow transition"
          >
            <PenTool className="w-4 h-4" />
            Tulis Karya / Portal Penulis
          </Link>
        </div>
      </section>

      {/* === [SUB-BAGIAN: FILTER KATEGORI & PENCARIAN] === */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                  selectedCategory === cat
                    ? "bg-emerald-pesantren text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-emerald-light hover:text-emerald-pesantren"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul atau nama penulis..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-emerald-pesantren"
            />
          </div>
        </div>

        {/* === [SUB-BAGIAN: DAFTAR KARTU TULISAN TERPUBLIKASI] === */}
        {loading ? (
          <div className="grid md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-64 bg-white rounded-2xl border border-slate-100 animate-pulse p-6" />
            ))}
          </div>
        ) : filteredArticles.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
            <BookOpen className="w-10 h-10 text-emerald-pesantren/50 mx-auto" />
            <h3 className="font-bold text-slate-700">Belum ada karya tulis yang ditampilkan</h3>
            <p className="text-xs sm:text-sm text-slate-500">
              Tulisan baru dari Ustadz/Guru atau Alumni akan muncul setelah melalui proses review Admin.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredArticles.map((article) => (
              <article
                key={article.id}
                className="bg-white rounded-2xl shadow-sm border border-slate-100 hover:border-emerald-pesantren/40 p-6 flex flex-col justify-between transition"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-md bg-emerald-light text-emerald-pesantren text-[11px] font-bold">
                      {article.category || "Umum"}
                    </span>
                    <span className="px-2.5 py-1 rounded-md bg-amber-50 text-gold-hover border border-gold-accent/30 text-[11px] font-semibold">
                      {article.authorRoleLabel || "Kontributor"}
                    </span>
                  </div>

                  <h2 className="font-serif text-xl font-bold text-slate-800 line-clamp-2">
                    {article.title}
                  </h2>

                  <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed">
                    {article.content}
                  </p>
                </div>

                <div className="pt-5 mt-5 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div className="text-xs text-slate-500 space-y-0.5">
                    <div className="flex items-center gap-1.5 font-semibold text-slate-700">
                      <User className="w-3.5 h-3.5 text-emerald-pesantren" />
                      <span>{article.authorName}</span>
                    </div>
                    {article.publishedAt?.toDate && (
                      <div className="flex items-center gap-1 text-[11px]">
                        <Calendar className="w-3 h-3" />
                        <span>
                          {article.publishedAt.toDate().toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => setActiveArticle(article)}
                    className="px-3.5 py-2 rounded-lg bg-emerald-pesantren hover:bg-emerald-dark text-white text-xs font-semibold transition"
                  >
                    Baca Lengkap
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* === [SUB-BAGIAN: MODAL BACA ARTIKEL LENGKAP] === */}
      {activeArticle && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8 shadow-xl space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <span className="inline-block px-2.5 py-1 rounded-md bg-emerald-light text-emerald-pesantren text-xs font-bold mb-2">
                  {activeArticle.category} • {activeArticle.authorRoleLabel}
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-800">
                  {activeArticle.title}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Penulis: <strong className="text-slate-700">{activeArticle.authorName}</strong>
                </p>
              </div>
              <button
                onClick={() => setActiveArticle(null)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
                aria-label="Tutup Bacaan"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-slate-700 text-sm sm:text-base leading-relaxed whitespace-pre-line">
              {activeArticle.content}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}