// === [BAGIAN: PANEL VERIFIKASI PSB UNTUK ADMIN (src/Admin/VerifikasiPSB.jsx)] ===
import { useEffect, useState } from "react";
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  doc,
  updateDoc,
} from "firebase/firestore";
import { db } from "../firebase/config";
import { Download, Users } from "lucide-react";

export default function VerifikasiPSB() {
  // === [SUB-BAGIAN: STATE PENDAFTAR & FILTER] ===
  const [applications, setApplications] = useState([]);
  const [filterJenjang, setFilterJenjang] = useState("ALL");
  const [filterStatus, setFilterStatus] = useState("ALL");

  useEffect(() => {
    const q = query(
      collection(db, "psb_applications"),
      orderBy("submittedAt", "desc")
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setApplications(
        snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }))
      );
    });
    return () => unsubscribe();
  }, []);

  // === [SUB-BAGIAN: UBAH STATUS SELEKSI PENDAFTAR] ===
  const handleStatusChange = async (id, newStatus) => {
    try {
      await updateDoc(doc(db, "psb_applications", id), {
        status: newStatus,
      });
    } catch (err) {
      console.error("Gagal mengubah status PSB:", err);
    }
  };

  const filteredApps = applications.filter((app) => {
    const matchJenjang =
      filterJenjang === "ALL" || app.jenjang === filterJenjang;
    const matchStatus = filterStatus === "ALL" || app.status === filterStatus;
    return matchJenjang && matchStatus;
  });

  // === [SUB-BAGIAN: EXPORT DATA PSB KE FORMAT CSV / EXCEL] ===
  const handleExportCSV = () => {
    const headers = [
      "Jenjang",
      "Nama Lengkap",
      "NISN",
      "Jenis Kelamin",
      "Asal Sekolah",
      "Nama Wali",
      "No HP Wali",
      "Status",
    ];
    const rows = filteredApps.map((app) => [
      app.jenjang || "",
      app.studentData?.namaLengkap || "",
      app.studentData?.nisn || "",
      app.studentData?.jenisKelamin || "",
      app.studentData?.asalSekolah || "",
      app.parentData?.namaWali || "",
      app.parentData?.noHpWali || "",
      app.status || "menunggu_verifikasi",
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers, ...rows]
        .map((row) =>
          row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
        )
        .join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `data-psb-almuthmainnah-${filterJenjang}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Users className="w-6 h-6 text-emerald-pesantren" />
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-emerald-pesantren">
              Verifikasi Pendaftaran Santri Baru (PSB)
            </h2>
            <p className="text-xs text-slate-500">
              Total tampil: {filteredApps.length} pendaftar
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleExportCSV}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-pesantren hover:bg-emerald-dark text-white text-xs font-semibold self-start"
        >
          <Download className="w-4 h-4 text-gold-accent" />
          Export CSV (Excel)
        </button>
      </div>

      {/* Filter Jenjang & Status */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 flex flex-wrap gap-3 items-center justify-between">
        <div className="flex gap-2">
          {["ALL", "MTs", "MA"].map((j) => (
            <button
              key={j}
              type="button"
              onClick={() => setFilterJenjang(j)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                filterJenjang === j
                  ? "bg-emerald-pesantren text-white"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {j === "ALL" ? "Semua Jenjang" : `Jenjang ${j}`}
            </button>
          ))}
        </div>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
        >
          <option value="ALL">Semua Status</option>
          <option value="menunggu_verifikasi">Menunggu Verifikasi</option>
          <option value="terverifikasi">Terverifikasi</option>
          <option value="lulus">Lulus Seleksi</option>
          <option value="tidak_lulus">Belum Lulus</option>
        </select>
      </div>

      {/* Tabel / Daftar Pendaftar */}
      {filteredApps.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
          Belum ada data pendaftar PSB sesuai filter yang dipilih.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredApps.map((app) => (
            <div
              key={app.id}
              className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded bg-emerald-light text-emerald-pesantren text-xs font-bold">
                    {app.jenjang}
                  </span>
                  <h3 className="font-bold text-base text-slate-800">
                    {app.studentData?.namaLengkap || "-"}
                  </h3>
                </div>
                <p className="text-xs text-slate-600">
                  Asal Sekolah: <strong>{app.studentData?.asalSekolah || "-"}</strong> •{" "}
                  {app.studentData?.jenisKelamin || "-"}
                </p>
                <p className="text-xs text-slate-500">
                  Wali: {app.parentData?.namaWali || "-"} ({app.parentData?.noHpWali || "-"})
                </p>
                {app.documents?.linkBerkas && (
                  <a
                    href={app.documents.linkBerkas}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block text-xs font-semibold text-emerald-pesantren underline mt-1"
                  >
                    Buka Tautan Berkas →
                  </a>
                )}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <span className="text-xs font-semibold text-slate-500">Status:</span>
                <select
                  value={app.status || "menunggu_verifikasi"}
                  onChange={(e) => handleStatusChange(app.id, e.target.value)}
                  className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white focus:outline-none focus:border-emerald-pesantren"
                >
                  <option value="menunggu_verifikasi">Menunggu Verifikasi</option>
                  <option value="terverifikasi">Terverifikasi</option>
                  <option value="lulus">Lulus Seleksi</option>
                  <option value="tidak_lulus">Belum Lulus</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}