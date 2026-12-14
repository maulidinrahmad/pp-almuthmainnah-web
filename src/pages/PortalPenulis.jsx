// === [BAGIAN: PORTAL PENULIS POJOK ILMU (src/pages/PortalPenulis.jsx)] ===
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  collection,
  addDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../context/AuthContext";
import { Send, FileText, Clock, CheckCircle2, AlertTriangle, LogIn } from "lucide-react";

export default function PortalPenulis() {
  const { currentUser, userProfile } = useAuth();

  // === [SUB-BAGIAN: STATE FORM TULISAN & RIWAYAT TULISAN PENULIS] ===
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Kajian Keislaman");
  const [authorName, setAuthorName] = useState("");
  const [authorRoleLabel, setAuthorRoleLabel] = useState("Ustadz/Guru");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [myArticles, setMyArticles] = useState([]);

  useEffect(() => {
    if (userProfile?.name) {
      setAuthorName(userProfile.name);
    }
    if (userProfile?.contributorType === "alumni") {
      setAuthorRoleLabel("Alumni");
    }
  }, [userProfile]);

  // Memuat tulisan milik penulis yang sedang login
  useEffect(() => {
    if (!currentUser) return;

    const q = query(
      collection(db, "pojok_ilmu"),
      where("authorId", "==", currentUser.uid),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMyArticles(
        snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }))
      );
    });

    return () => unsubscribe();
  }, [currentUser]);

  // === [SUB-BAGIAN: KIRIM TULISAN KE ANTREAN REVIEW ADMIN] ===
  const handleSubmitArticle = async (e) => {
    e.preventDefault();
    if (!currentUser) return;

    setSubmitting(true);
    setFeedback(null);

    try {
      await addDoc(collection(db, "pojok_ilmu"), {
        title: title.trim(),
        category,
        content: content.trim(),
        authorId: currentUser.uid,
        authorName: authorName.trim() || currentUser.email,
        authorRoleLabel,
        status: "pending_review", // Wajib melalui review Admin sebelum terbit
        adminNote: "",
        createdAt: serverTimestamp(),
        publishedAt: null,
      });

      setTitle("");
      setContent("");
      setFeedback({
        type: "success",
        text: "Tulisan berhasil dikirim dan masuk ke antrean review Admin sebelum terbit di Pojok Ilmu.",
      });
    } catch (error) {
      console.error("Gagal mengirim tulisan:", error);
      setFeedback({
        type: "error",
        text: "Terjadi kesalahan saat mengirim tulisan. Silakan coba lagi.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Badge status moderasi
  const renderStatusBadge = (status) => {
    if (status === "published") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-light text-emerald-pesantren text-xs font-semibold">
          <CheckCircle2 className="w-3.5 h-3.5" /> Terbit
        </span>
      );
    }
    if (status === "revision_needed") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-semibold">
          <AlertTriangle className="w-3.5 h-3.5" /> Perlu Revisi
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
        <Clock className="w-3.5 h-3.5" /> Menunggu Review Admin
      </span>
    );
  };

  // Jika belum login
  if (!currentUser) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 space-y-4">
          <FileText className="w-10 h-10 text-emerald-pesantren mx-auto" />
          <h1 className="font-serif text-2xl font-bold text-slate-800">
            Portal Penulis Pojok Ilmu
          </h1>
          <p className="text-sm text-slate-600">
            Silakan login menggunakan akun Ustadz/Guru, Alumni kontributor, atau Admin untuk mengirimkan karya tulis.
          </p>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-pesantren text-white text-sm font-semibold"
          >
            <LogIn className="w-4 h-4 text-gold-accent" />
            Masuk ke Akun
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-ivory-bg min-h-screen py-10 px-4">
      <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-8 items-start">
        
        {/* === [SUB-BAGIAN: FORM TULIS ARTIKEL BARU] === */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-100 space-y-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-gold-accent">
              Pojok Ilmu / Pojok Baca
            </span>
            <h1 className="font-serif text-2xl font-bold text-emerald-pesantren">
              Kirim Karya Tulis Baru
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Tulisan akan diperiksa Admin terlebih dahulu sebelum tampil di halaman utama dan halaman Pojok Ilmu.
            </p>
          </div>

          {feedback && (
            <div
              className={`p-3.5 rounded-xl text-xs sm:text-sm border ${
                feedback.type === "success"
                  ? "bg-emerald-light border-emerald-pesantren/30 text-emerald-dark"
                  : "bg-red-50 border-red-200 text-red-700"
              }`}
            >
              {feedback.text}
            </div>
          )}

          <form onSubmit={handleSubmitArticle} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Judul Karya Tulis
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Menjaga Adab Menuntut Ilmu di Era Digital"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-emerald-pesantren"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Penulis
                </label>
                <input
                  type="text"
                  required
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Nama lengkap penulis"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-emerald-pesantren"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Status Penulis
                </label>
                <select
                  value={authorRoleLabel}
                  onChange={(e) => setAuthorRoleLabel(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:border-emerald-pesantren"
                >
                  <option value="Ustadz/Guru">Ustadz / Guru</option>
                  <option value="Alumni">Alumni</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kategori Tulisan
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:border-emerald-pesantren"
              >
                <option value="Kajian Keislaman">Kajian Keislaman</option>
                <option value="Opini Pendidikan">Opini Pendidikan</option>
                <option value="Kisah & Kiprah Alumni">Kisah & Kiprah Alumni</option>
                <option value="Literasi & Bahasa">Literasi & Bahasa</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Isi Karya Tulis
              </label>
              <textarea
                rows={9}
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Tuliskan gagasan, kajian, atau kisah inspiratif Anda di sini..."
                className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-emerald-pesantren"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-pesantren hover:bg-emerald-dark text-white font-semibold text-sm transition disabled:opacity-60"
            >
              <Send className="w-4 h-4 text-gold-accent" />
              {submitting ? "Mengirim..." : "Kirim untuk Direview Admin"}
            </button>
          </form>
        </div>

        {/* === [SUB-BAGIAN: DAFTAR KIRIMAN SAYA & STATUS REVIEW] === */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-6 shadow-sm border border-slate-100 space-y-4">
          <h2 className="font-serif text-xl font-bold text-slate-800">
            Status Kiriman Saya
          </h2>

          {myArticles.length === 0 ? (
            <p className="text-xs text-slate-500">
              Belum ada karya tulis yang Anda kirimkan.
            </p>
          ) : (
            <div className="space-y-3">
              {myArticles.map((art) => (
                <div
                  key={art.id}
                  className="p-4 rounded-xl border border-slate-200/80 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-slate-500">
                      {art.category}
                    </span>
                    {renderStatusBadge(art.status)}
                  </div>
                  <h3 className="font-bold text-sm text-slate-800">{art.title}</h3>
                  {art.adminNote && (
                    <p className="text-xs bg-amber-50 text-amber-900 p-2.5 rounded-lg border border-amber-200">
                      <strong>Catatan Admin:</strong> {art.adminNote}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}