// === [BAGIAN: KELOLA DATA ALUMNI OLEH ADMIN (src/Admin/KelolaAlumni.jsx)] ===
import { useEffect, useState } from "react";
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase/config";
import { UserPlus, CheckCircle, Trash2, Users } from "lucide-react";

export default function KelolaAlumni() {
  // === [SUB-BAGIAN: STATE DAFTAR ALUMNI & FORM INPUT LANGSUNG ADMIN] ===
  const [alumniRows, setAlumniRows] = useState([]);
  const [fullName, setFullName] = useState("");
  const [jenjang, setJenjang] = useState("MA");
  const [graduationYear, setGraduationYear] = useState("");
  const [occupation, setOccupation] = useState("");
  const [location, setLocation] = useState("");
  const [testimony, setTestimony] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const q = query(collection(db, "alumni"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setAlumniRows(
        snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }))
      );
    });
    return () => unsubscribe();
  }, []);

  // === [SUB-BAGIAN: INPUT DATA ALUMNI LANGSUNG OLEH ADMIN] ===
  const handleAdminAddAlumni = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      await addDoc(collection(db, "alumni"), {
        fullName: fullName.trim(),
        jenjang,
        graduationYear: graduationYear.trim(),
        occupation: occupation.trim(),
        location: location.trim(),
        testimony: testimony.trim(),
        source: "admin_input",
        status: "approved", // Input langsung Admin langsung aktif tampil
        createdAt: serverTimestamp(),
      });

      setFullName("");
      setGraduationYear("");
      setOccupation("");
      setLocation("");
      setTestimony("");
    } catch (err) {
      console.error("Gagal menambah data alumni:", err);
    } finally {
      setSaving(false);
    }
  };

  // === [SUB-BAGIAN: SETUJUI PENGAJUAN ALUMNI MANDIRI] ===
  const handleApproveAlumni = async (id) => {
    try {
      await updateDoc(doc(db, "alumni", id), {
        status: "approved",
      });
    } catch (err) {
      console.error("Gagal menyetujui data alumni:", err);
    }
  };

  // === [SUB-BAGIAN: HAPUS DATA ALUMNI] ===
  const handleDeleteAlumni = async (id) => {
    try {
      await deleteDoc(doc(db, "alumni", id));
    } catch (err) {
      console.error("Gagal menghapus data alumni:", err);
    }
  };

  return (
    <div className="space-y-8">
      {/* Form Input Langsung oleh Admin */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 space-y-4">
        <div className="flex items-center gap-2">
          <UserPlus className="w-5 h-5 text-emerald-pesantren" />
          <h2 className="font-serif text-xl font-bold text-emerald-pesantren">
            Tambah Data Alumni Langsung (Arsip Admin)
          </h2>
        </div>

        <form onSubmit={handleAdminAddAlumni} className="space-y-4">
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
                placeholder="Nama lengkap alumni"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Jenjang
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
                Tahun Lulus
              </label>
              <input
                type="text"
                required
                value={graduationYear}
                onChange={(e) => setGraduationYear(e.target.value)}
                placeholder="Contoh: 2021"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Profesi / Studi / Keterangan
              </label>
              <input
                type="text"
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                placeholder="Contoh: Mahasiswa / Pengajar"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Domisili
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Contoh: Leseng / Sumbawa"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-emerald-pesantren hover:bg-emerald-dark text-white text-xs font-semibold transition disabled:opacity-60"
          >
            {saving ? "Menyimpan..." : "Simpan ke Direktori Alumni"}
          </button>
        </form>
      </div>

      {/* Daftar Seluruh Alumni (Termasuk Pengajuan Mandiri Menunggu Persetujuan) */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-emerald-pesantren" />
          <h3 className="font-serif text-lg font-bold text-slate-800">
            Daftar Data Alumni ({alumniRows.length})
          </h3>
        </div>

        {alumniRows.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center text-sm text-slate-500">
            Belum ada data alumni tersimpan.
          </div>
        ) : (
          <div className="space-y-3">
            {alumniRows.map((row) => (
              <div
                key={row.id}
                className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-sm text-slate-800">
                      {row.fullName}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-emerald-light text-emerald-pesantren text-[11px] font-bold">
                      {row.jenjang} • {row.graduationYear}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                        row.status === "approved"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {row.status === "approved" ? "Tampil" : "Menunggu Persetujuan"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    {row.occupation || "-"} • {row.location || "-"} • Sumber:{" "}
                    {row.source === "admin_input" ? "Input Admin" : "Mandiri"}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {row.status !== "approved" && (
                    <button
                      type="button"
                      onClick={() => handleApproveAlumni(row.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-pesantren text-white text-xs font-semibold"
                    >
                      <CheckCircle className="w-3.5 h-3.5 text-gold-accent" />
                      Setujui
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteAlumni(row.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 text-red-700 text-xs font-semibold"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}