// === [BAGIAN: HALAMAN LOGIN MULTI-ROLE FIREBASE (src/pages/Login.jsx)] ===
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase/config";
import { Lock, Mail, AlertCircle, LogIn } from "lucide-react";

export default function Login() {
  const navigate = useNavigate();

  // === [SUB-BAGIAN: STATE FORM LOGIN] ===
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  // === [SUB-BAGIAN: PROSES LOGIN & REDIRECT BERDASARKAN ROLE] ===
  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
      const uid = credential.user.uid;

      // Cek peran pengguna di Firestore collection 'users'
      const userSnap = await getDoc(doc(db, "users", uid));
      const role = userSnap.exists() ? userSnap.data()?.role : "applicant";

      if (role === "admin") {
        navigate("/admin");
      } else if (role === "contributor") {
        navigate("/penulis");
      } else {
        navigate("/psb/dashboard");
      }
    } catch (err) {
      console.error("Login error:", err);
      setErrorMsg("Email atau kata sandi tidak valid. Periksa kembali akun Anda.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12 bg-ivory-bg">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-md border border-slate-100 p-6 sm:p-8 space-y-6">
        
        {/* === [SUB-BAGIAN: JUDUL FORM LOGIN] === */}
        <div className="text-center space-y-1">
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-emerald-pesantren">
            Masuk Portal Pesantren
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Akses Admin, Kontributor Pojok Ilmu (Ustadz/Guru/Alumni), atau Calon Santri PSB
          </p>
        </div>

        {/* === [SUB-BAGIAN: PESAN ERROR] === */}
        {errorMsg && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* === [SUB-BAGIAN: FORM INPUT EMAIL & PASSWORD] === */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Alamat Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-emerald-pesantren"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Kata Sandi
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-emerald-pesantren"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-emerald-pesantren hover:bg-emerald-dark text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition disabled:opacity-60"
          >
            <LogIn className="w-4 h-4 text-gold-accent" />
            {loading ? "Memverifikasi Akun..." : "Masuk"}
          </button>
        </form>

        {/* === [SUB-BAGIAN: TAUTAN BANTUAN PSB] === */}
        <div className="pt-4 border-t border-slate-100 text-center text-xs text-slate-600">
          Belum memiliki akun pendaftaran santri baru?{" "}
          <Link to="/psb" className="font-semibold text-emerald-pesantren hover:underline">
            Daftar PSB di sini
          </Link>
        </div>
      </div>
    </div>
  );
}