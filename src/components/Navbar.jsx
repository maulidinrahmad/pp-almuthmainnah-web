// === [BAGIAN: KOMPONEN NAVBAR UTAMA RESPONSIF] ===
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X, BookOpen, UserCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
// === [SUB-BAGIAN: IMPORT GAMBAR LOGO DARI FOLDER SRC] ===
import logoPesantren from "../logo.png";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { currentUser, isAdmin, isContributor } = useAuth();

  // Daftar menu navigasi publik
  const navLinks = [
    { name: "Beranda", path: "/" },
    { name: "Profil & Pendidikan", path: "/profil" },
    { name: "Pojok Ilmu", path: "/pojok-ilmu" },
    { name: "Berita", path: "/berita" },
    { name: "Alumni", path: "/alumni" },
    { name: "Donasi", path: "/donasi" },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">

          {/* === [SUB-BAGIAN: LOGO & NAMA PESANTREN] === */}
          <Link to="/" className="flex items-center gap-3">
            <img
              src={logoPesantren}
              alt="Logo Pondok Pesantren Al-Muthmainnah"
              className="w-11 h-11 rounded-xl object-contain bg-white p-0.5 shadow"
            />
            <div>
              <span className="block font-serif font-bold text-lg text-emerald-pesantren leading-tight">
                PP. Al-Muthmainnah
              </span>
              <span className="block text-xs text-slate-500">
                Leseng • Moyo Hulu • Sumbawa
              </span>
            </div>
          </Link>

          {/* === [SUB-BAGIAN: MENU DESKTOP] === */}
          <nav className="hidden lg:flex items-center gap-6">
            {navLinks.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors ${
                    isActive
                      ? "text-emerald-pesantren font-semibold border-b-2 border-gold-accent pb-1"
                      : "text-slate-600 hover:text-emerald-pesantren"
                  }`
                }
              >
                {item.name}
              </NavLink>
            ))}
          </nav>

          {/* === [SUB-BAGIAN: TOMBOL AKSI (PSB & DASHBOARD)] === */}
          <div className="hidden lg:flex items-center gap-3">
            {currentUser ? (
              <Link
                to={isAdmin ? "/admin" : isContributor ? "/penulis" : "/psb/dashboard"}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-emerald-pesantren text-emerald-pesantren text-sm font-semibold hover:bg-emerald-light transition"
              >
                <UserCheck className="w-4 h-4" />
                {isAdmin ? "Dashboard Admin" : isContributor ? "Portal Penulis" : "Portal Santri"}
              </Link>
            ) : (
              <Link
                to="/login"
                className="text-sm font-medium text-slate-600 hover:text-emerald-pesantren px-3 py-2"
              >
                Masuk
              </Link>
            )}

            <Link
              to="/psb"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-pesantren text-white text-sm font-semibold hover:bg-emerald-dark shadow-sm transition"
            >
              <BookOpen className="w-4 h-4 text-gold-accent" />
              Daftar PSB
            </Link>
          </div>

          {/* === [SUB-BAGIAN: TOMBOL HAMBURGER MOBILE] === */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
            aria-label="Buka Menu"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* === [SUB-BAGIAN: DROPDOWN MENU MOBILE] === */}
      {isOpen && (
        <div className="lg:hidden bg-white border-t border-slate-100 px-4 pt-3 pb-6 space-y-2 shadow-lg">
          {navLinks.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setIsOpen(false)}
              className={({ isActive }) =>
                `block px-3 py-2.5 rounded-lg text-sm font-medium ${
                  isActive
                    ? "bg-emerald-light text-emerald-pesantren font-semibold"
                    : "text-slate-700 hover:bg-slate-50"
                }`
              }
            >
              {item.name}
            </NavLink>
          ))}
          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            <Link
              to="/login"
              onClick={() => setIsOpen(false)}
              className="w-full text-center py-2.5 rounded-lg border border-emerald-pesantren text-emerald-pesantren text-sm font-semibold"
            >
              {currentUser ? "Buka Dashboard Akun" : "Login Admin / Penulis / Santri"}
            </Link>
            <Link
              to="/psb"
              onClick={() => setIsOpen(false)}
              className="w-full text-center py-2.5 rounded-lg bg-emerald-pesantren text-white text-sm font-semibold"
            >
              Daftar Santri Baru (PSB)
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}