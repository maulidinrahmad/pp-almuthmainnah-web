// === [BAGIAN: KOMPONEN FOOTER PESANTREN & PENGEMBANG] ===
import { Link } from "react-router-dom";
import { MapPin, Phone, Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-emerald-dark text-slate-200 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          
          {/* === [SUB-BAGIAN: IDENTITAS PESANTREN] === */}
          <div>
            <h3 className="font-serif text-xl font-bold text-white mb-3">
              Pondok Pesantren Al-Muthmainnah
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed mb-4">
              Lembaga pendidikan Islam yang memadukan kurikulum kepesantrenan dan pendidikan formal pada jenjang MTs Al-Muthmainnah dan MA Al-Muthmainnah.
            </p>
            <div className="flex items-start gap-2.5 text-sm text-slate-300">
              <MapPin className="w-4 h-4 text-gold-accent shrink-0 mt-1" />
              <span>Desa Leseng, Kecamatan Moyo Hulu, Kabupaten Sumbawa, Nusa Tenggara Barat</span>
            </div>
          </div>

          {/* === [SUB-BAGIAN: TAUTAN CEPAT] === */}
          <div>
            <h4 className="font-semibold text-white mb-3">Tautan Layanan</h4>
            <ul className="space-y-2 text-sm text-slate-300">
              <li><Link to="/profil" className="hover:text-gold-accent transition">Profil & Kurikulum Kombinasi</Link></li>
              <li><Link to="/psb" className="hover:text-gold-accent transition">Pendaftaran Santri Baru (MTs & MA)</Link></li>
              <li><Link to="/pojok-ilmu" className="hover:text-gold-accent transition">Pojok Ilmu & Karya Tulis</Link></li>
              <li><Link to="/alumni" className="hover:text-gold-accent transition">Direktori & Pendataan Alumni</Link></li>
              <li><Link to="/donasi" className="hover:text-gold-accent transition">Program Infaq & Donasi</Link></li>
            </ul>
          </div>

          {/* === [SUB-BAGIAN: KONTAK SEKRETARIAT] === */}
          <div>
            <h4 className="font-semibold text-white mb-3">Sekretariat & Informasi</h4>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-gold-accent" />
                <span>Admin PSB & Humas: +62 8xx-xxxx-xxxx</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-gold-accent" />
                <span>info@almuthmainnah-sumbawa.sch.id</span>
              </li>
            </ul>
          </div>

        </div>

        {/* === [SUB-BAGIAN: COPYRIGHT & ATTRIBUTION PENGEMBANG] === */}
        <div className="border-t border-white/10 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-slate-400">
          <p>© 2026 Pondok Pesantren Al-Muthmainnah. Seluruh hak cipta dilindungi.</p>
          <p className="text-slate-300 font-medium">@2026 dikembangkan oleh R. Maulidin di Al-Muthmainnah</p>
        </div>
      </div>
    </footer>
  );
}