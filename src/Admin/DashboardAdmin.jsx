// === [BAGIAN: DASHBOARD UTAMA ADMIN (src/Admin/DashboardAdmin.jsx)] ===
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ModerasiPojokIlmu from "./ModerasiPojokIlmu";
import VerifikasiPSB from "./VerifikasiPSB";
import { ShieldAlert, BookOpen, Users, LogOut } from "lucide-react";
import KelolaAlumni from "./KelolaAlumni";

export default function DashboardAdmin() {
  const { currentUser, isAdmin, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("pojok_ilmu");

  if (!currentUser || !isAdmin) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 space-y-4">
          <ShieldAlert className="w-10 h-10 text-amber-600 mx-auto" />
          <h1 className="font-serif text-2xl font-bold text-slate-800">
            Akses Terbatas Admin
          </h1>
          <p className="text-sm text-slate-600">
            Halaman ini hanya dapat diakses oleh akun dengan peran <strong>admin</strong>.
          </p>
          <Link
            to="/login"
            className="inline-block px-5 py-2.5 rounded-xl bg-emerald-pesantren text-white text-sm font-semibold"
          >
            Login Akun Admin
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-ivory-bg min-h-screen py-8 px-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Bar Navigasi Tab Admin */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("pojok_ilmu")}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
                activeTab === "pojok_ilmu"
                  ? "bg-emerald-pesantren text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-emerald-light"
              }`}
            >
              <BookOpen className="w-4 h-4 text-gold-accent" />
              Moderasi Pojok Ilmu
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("psb")}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
                activeTab === "psb"
                  ? "bg-emerald-pesantren text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-emerald-light"
              }`}
            >
              <Users className="w-4 h-4 text-gold-accent" />
              Verifikasi PSB (MTs & MA)
            </button>

            // Tambahkan tab "alumni" di daftar tombol navigasi Admin:
            <button
            type="button"
            onClick={() => setActiveTab("alumni")}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
                activeTab === "alumni"
                ? "bg-emerald-pesantren text-white"
                : "bg-slate-100 text-slate-700 hover:bg-emerald-light"
            }`}
            >
            <Users className="w-4 h-4 text-gold-accent" />
            Kelola Alumni
            </button>
          </div>

          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            <LogOut className="w-4 h-4" />
            Keluar
          </button>
        </div>

        {/* Konten Tab Aktif */}
        {activeTab === "pojok_ilmu" ? <ModerasiPojokIlmu /> : <VerifikasiPSB />}
      </div>
    </div>
  );
}