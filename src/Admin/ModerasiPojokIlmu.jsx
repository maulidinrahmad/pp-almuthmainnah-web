// === [BAGIAN: PANEL MODERASI POJOK ILMU UNTUK ADMIN (src/Admin/ModerasiPojokIlmu.jsx)] ===
import { useEffect, useState } from "react";
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase/config";
import { CheckCircle, XCircle, Trash2, Eye } from "lucide-react";

export default function ModerasiPojokIlmu() {
  // === [SUB-BAGIAN: STATE DAFTAR TULISAN & FILTER STATUS] ===
  const [articles, setArticles] = useState([]);
  const [filterStatus, setFilterStatus] = useState("pending_review");
  const [notes, setNotes] = useState({});
  const [previewItem, setPreviewItem] = useState(null);

  useEffect(() => {
    const q = query(collection(db, "pojok_ilmu"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setArticles(
        snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }))
      );
    });
    return () => unsubscribe();
  }, []);

  // === [SUB-BAGIAN: SETUJUI & TERBITKAN KE HALAMAN UTAMA + POJOK ILMU] ===
  const handleApprovePublish = async (id) => {
    try {
      await updateDoc(doc(db, "pojok_ilmu", id), {
        status: "published",
        publishedAt: serverTimestamp(),
        adminNote: notes[id] || "",
      });
    } catch (err) {
      console.error("Gagal menerbitkan tulisan:", err);
    }
  };

  // === [SUB-BAGIAN: KEMBALIKAN UNTUK REVISI PENULIS] ===
  const handleRequestRevision = async (id) => {
    try {
      await updateDoc(doc(db, "pojok_ilmu", id), {
        status: "revision_needed",
        adminNote: notes[id] || "Mohon sesuaikan isi tulisan dengan nilai kepesantrenan.",
      });
    } catch (err) {
      console.error("Gagal mengirim catatan revisi:", err);
    }
  };

  // === [SUB-BAGIAN: HAPUS TULISAN] ===
  const handleDelete = async (id) => {
    try {
      await deleteDoc(doc(db, "pojok_ilmu", id));
    } catch (err) {
      console.error("Gagal menghapus tulisan:", err);
    }
  };

  const filtered = articles.filter((item) =>
    filterStatus === "all" ? true : item.status === filterStatus
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-gold-accent">
            Dashboard Admin
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-emerald-pesantren">
            Moderasi Karya Tulis Pojok Ilmu
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Tulisan Ustadz/Guru & Alumni hanya akan tampil di halaman utama dan Pojok Ilmu setelah disetujui.
          </p>
        </div>

        {/* Filter Status */}
        <div className="flex flex-wrap gap-2">
          {[
            { key: "pending_review", label: "Perlu Review" },
            { key: "published", label: "Terbit" },
            { key: "revision_needed", label: "Perlu Revisi" },
            { key: "all", label: "Semua" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilterStatus(tab.key)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                filterStatus === tab.key
                  ? "bg-emerald-pesantren text-white"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-emerald-light"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Daftar Tulisan */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
          Tidak ada karya tulis pada kategori status ini.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 space-y-4"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="px-2.5 py-0.5 rounded bg-emerald-light text-emerald-pesantren text-xs font-bold">
                      {item.category}
                    </span>
                    <span className="px-2.5 py-0.5 rounded bg-amber-50 text-gold-hover text-xs font-semibold">
                      {item.authorRoleLabel} • {item.authorName}
                    </span>
                    <span className="text-xs font-semibold text-slate-400">
                      Status: {item.status}
                    </span>
                  </div>
                  <h2 className="font-serif text-xl font-bold text-slate-800">
                    {item.title}
                  </h2>
                </div>

                <button
                  onClick={() => setPreviewItem(item)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 self-start"
                >
                  <Eye className="w-4 h-4" /> Baca Isi
                </button>
              </div>

              <p className="text-sm text-slate-600 line-clamp-3">{item.content}</p>

              {/* Catatan Admin & Tombol Moderasi */}
              <div className="pt-3 border-t border-slate-100 flex flex-col lg:flex-row gap-3 justify-between items-stretch lg:items-center">
                <input
                  type="text"
                  value={notes[item.id] ?? item.adminNote ?? ""}
                  onChange={(e) =>
                    setNotes((prev) => ({ ...prev, [item.id]: e.target.value }))
                  }
                  placeholder="Catatan moderasi / alasan revisi untuk penulis (opsional)..."
                  className="flex-grow px-3.5 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-emerald-pesantren"
                />

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => handleApprovePublish(item.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-pesantren hover:bg-emerald-dark text-white text-xs font-semibold transition"
                  >
                    <CheckCircle className="w-4 h-4 text-gold-accent" />
                    Setujui & Terbitkan
                  </button>

                  <button
                    onClick={() => handleRequestRevision(item.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-semibold transition"
                  >
                    <XCircle className="w-4 h-4" />
                    Minta Revisi
                  </button>

                  <button
                    onClick={() => handleDelete(item.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold transition"
                  >
                    <Trash2 className="w-4 h-4" />
                    Hapus
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Preview Tulisan Lengkap */}
      {previewItem && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8 space-y-4">
            <h3 className="font-serif text-2xl font-bold text-slate-800">
              {previewItem.title}
            </h3>
            <p className="text-xs text-slate-500">
              Oleh {previewItem.authorName} ({previewItem.authorRoleLabel}) • {previewItem.category}
            </p>
            <div className="text-sm text-slate-700 whitespace-pre-line leading-relaxed border-t pt-4">
              {previewItem.content}
            </div>
            <div className="pt-4 flex justify-end">
              <button
                onClick={() => setPreviewItem(null)}
                className="px-4 py-2 rounded-xl bg-emerald-pesantren text-white text-xs font-semibold"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}