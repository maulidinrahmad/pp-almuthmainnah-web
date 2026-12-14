// === [BAGIAN: ROUTING LENGKAP APLIKASI (src/App.jsx)] ===
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Profil from "./pages/Profil";
import Login from "./pages/Login";
import PojokIlmu from "./pages/PojokIlmu";
import PortalPenulis from "./pages/PortalPenulis";
import PortalPSB from "./pages/PortalPSB";
import Alumni from "./pages/Alumni";
import Donasi from "./pages/Donasi";
import DashboardAdmin from "./Admin/DashboardAdmin";

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen flex flex-col bg-ivory-bg">
          {/* === [SUB-BAGIAN: NAVIGASI ATAS] === */}
          <Navbar />

          {/* === [SUB-BAGIAN: KONTEN HALAMAN DINAMIS] === */}
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/profil" element={<Profil />} />
              <Route path="/login" element={<Login />} />
              <Route path="/pojok-ilmu" element={<PojokIlmu />} />
              <Route path="/penulis" element={<PortalPenulis />} />
              <Route path="/psb" element={<PortalPSB />} />
              <Route path="/psb/dashboard" element={<PortalPSB />} />
              <Route path="/alumni" element={<Alumni />} />
              <Route path="/donasi" element={<Donasi />} />
              <Route path="/admin" element={<DashboardAdmin />} />
              // === [BAGIAN: RUTE SEMENTARA /BERITA DI src/App.jsx] ===
              <Route path="/berita" element={<PojokIlmu />} />
            </Routes>
          </main>

          {/* === [SUB-BAGIAN: FOOTER BAWAH] === */}
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}