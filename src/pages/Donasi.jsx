// === [BAGIAN: HALAMAN DONASI & KONFIRMASI WHATSAPP ADMIN (src/pages/Donasi.jsx)] ===
import { useRef, useState } from "react";
import {
  HeartHandshake,
  Copy,
  Check,
  Upload,
  Camera,
  MessageCircle,
  FileCheck2,
  Trash2,
} from "lucide-react";

export default function Donasi() {
  // === [SUB-BAGIAN: KONFIGURASI REKENING & NOMOR WA ADMIN PESANTREN] ===
  // Silakan sesuaikan nomor WA admin (format internasional tanpa '+', misal 6281234567890)
  const WA_ADMIN_NUMBER = "6281234567890";

  const bankAccounts = [
    {
      bankName: "Bank BSI / Bank Daerah",
      accountNumber: "0000-0000-0000",
      accountHolder: "Yayasan / PP. Al-Muthmainnah",
    },
    {
      bankName: "Bank BRI",
      accountNumber: "0000-00-000000-00-0",
      accountHolder: "Pondok Pesantren Al-Muthmainnah",
    },
  ];

  const programs = [
    "Infaq & Pembangunan Sarana Pesantren",
    "Beasiswa & Kebutuhan Santri MTs / MA",
    "Operasional & Dakwah Pesantren",
  ];

  // === [SUB-BAGIAN: STATE FORM DONASI & BUKTI TRANSAKSI] ===
  const [copiedAcc, setCopiedAcc] = useState("");
  const [donorName, setDonorName] = useState("");
  const [program, setProgram] = useState(programs[0]);
  const [selectedBank, setSelectedBank] = useState(bankAccounts[0].bankName);
  const [amount, setAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [proofFile, setProofFile] = useState({
    name: "",
    previewUrl: "",
  });

  const uploadInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const handleCopyAccount = (accNumber) => {
    navigator.clipboard?.writeText(accNumber);
    setCopiedAcc(accNumber);
    setTimeout(() => setCopiedAcc(""), 2000);
  };

  const handleProofChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setProofFile({
        name: file.name,
        previewUrl: file.type.startsWith("image/") ? reader.result : "",
      });
    };
    reader.readAsDataURL(file);
  };

  // === [SUB-BAGIAN: SUSUN PESAN & BUKA WHATSAPP ADMIN] ===
  const handleSendToWhatsApp = (e) => {
    e.preventDefault();

    const formattedAmount = amount
      ? `Rp ${Number(amount).toLocaleString("id-ID")}`
      : "(belum disebutkan)";

    const messageLines = [
      "Assalamu'alaikum Warahmatullahi Wabarakatuh, Admin PP. Al-Muthmainnah.",
      "Saya ingin mengonfirmasi donasi dengan rincian berikut:",
      `• Nama Donatur: ${donorName || "Hamba Allah"}`,
      `• Program Donasi: ${program}`,
      `• Rekening Tujuan: ${selectedBank}`,
      `• Nominal Transfer: ${formattedAmount}`,
      proofFile.name
        ? `• Bukti Transaksi: File "${proofFile.name}" telah dilampirkan/disiapkan dari perangkat`
        : "• Bukti Transaksi: Akan saya lampirkan pada chat ini",
      notes ? `• Catatan / Doa: ${notes}` : "",
      "Mohon informasinya setelah diterima. Jazakumullahu khairan.",
    ]
      .filter(Boolean)
      .join("\n");

    const waUrl = `https://wa.me/${WA_ADMIN_NUMBER}?text=${encodeURIComponent(
      messageLines
    )}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="bg-ivory-bg min-h-screen">
      {/* === [SUB-BAGIAN: HEADER HALAMAN DONASI] === */}
      <section className="bg-emerald-pesantren text-white py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-gold-accent text-xs font-semibold uppercase tracking-wider mb-2">
            Sedekah & Amal Jariyah
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold">
            Donasi Pondok Pesantren Al-Muthmainnah
          </h1>
          <p className="text-slate-200 text-sm mt-2 max-w-2xl">
            Salurkan infaq dan donasi terbaik Anda melalui rekening resmi, lalu unggah bukti transaksi dan kirimkan konfirmasinya ke WhatsApp Admin.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid lg:grid-cols-12 gap-8 items-start">
        {/* === [SUB-BAGIAN: DAFTAR NOMOR REKENING RESMI] === */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 space-y-4">
            <div className="flex items-center gap-2 text-emerald-pesantren">
              <HeartHandshake className="w-6 h-6 text-gold-accent" />
              <h2 className="font-serif text-xl font-bold">
                Nomor Rekening Resmi
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Silakan transfer ke salah satu rekening di bawah ini sebelum mengirim bukti transaksi ke WhatsApp Admin.
            </p>

            <div className="space-y-3">
              {bankAccounts.map((acc) => (
                <div
                  key={acc.accountNumber}
                  className="p-4 rounded-xl bg-ivory-bg border border-slate-200/80 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-emerald-pesantren">
                      {acc.bankName}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyAccount(acc.accountNumber)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-semibold text-slate-700 hover:border-emerald-pesantren"
                    >
                      {copiedAcc === acc.accountNumber ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          Tersalin
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-emerald-pesantren" />
                          Salin
                        </>
                      )}
                    </button>
                  </div>
                  <div className="font-mono text-base font-bold text-slate-800">
                    {acc.accountNumber}
                  </div>
                  <div className="text-xs text-slate-500">
                    a.n. {acc.accountHolder}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* === [SUB-BAGIAN: FORM KONFIRMASI & UPLOAD BUKTI TRANSAKSI KE WA ADMIN] === */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-100 space-y-5">
          <div>
            <h2 className="font-serif text-2xl font-bold text-emerald-pesantren">
              Upload Bukti Transaksi & Kirim ke WA Admin
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Lengkapi data donasi dan pilih/foto bukti transaksi, lalu klik tombol kirim untuk membuka chat WhatsApp Admin.
            </p>
          </div>

          <form onSubmit={handleSendToWhatsApp} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Donatur
                </label>
                <input
                  type="text"
                  required
                  value={donorName}
                  onChange={(e) => setDonorName(e.target.value)}
                  placeholder="Nama Anda atau Hamba Allah"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nominal Transfer (Rp)
                </label>
                <input
                  type="number"
                  min="1000"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Contoh: 100000"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Program Donasi
                </label>
                <select
                  value={program}
                  onChange={(e) => setProgram(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  {programs.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Rekening Tujuan
                </label>
                <select
                  value={selectedBank}
                  onChange={(e) => setSelectedBank(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  {bankAccounts.map((acc) => (
                    <option key={acc.accountNumber} value={acc.bankName}>
                      {acc.bankName} ({acc.accountNumber})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Pilihan Upload Berkas / Kamera Bukti Transaksi */}
            <div className="rounded-2xl border border-slate-200 bg-ivory-bg/60 p-4 space-y-3">
              <label className="block text-xs font-bold text-slate-700">
                Bukti Transaksi Transfer
              </label>

              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleProofChange}
                className="hidden"
              />
              <input
                ref={uploadInputRef}
                type="file"
                accept="image/*,.pdf"
                onChange={handleProofChange}
                className="hidden"
              />

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => uploadInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-xs font-semibold text-slate-800"
                >
                  <Upload className="w-3.5 h-3.5 text-emerald-pesantren" />
                  Upload Bukti Berkas
                </button>

                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-light hover:bg-emerald-pesantren hover:text-white text-emerald-pesantren text-xs font-semibold transition"
                >
                  <Camera className="w-3.5 h-3.5" />
                  Ambil Foto Bukti
                </button>
              </div>

              {proofFile.name && (
                <div className="bg-white rounded-xl border border-emerald-pesantren/25 p-3 space-y-2">
                  {proofFile.previewUrl && (
                    <img
                      src={proofFile.previewUrl}
                      alt="Preview Bukti Transaksi"
                      className="max-h-48 rounded-lg object-contain border border-slate-100"
                    />
                  )}
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-pesantren truncate">
                      <FileCheck2 className="w-4 h-4 shrink-0" />
                      <span className="truncate">{proofFile.name}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setProofFile({ name: "", previewUrl: "" })}
                      className="p-1 text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Catatan / Doa (Opsional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Pesan atau doa untuk pesantren..."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-emerald-pesantren hover:bg-emerald-dark text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow transition"
            >
              <MessageCircle className="w-4 h-4 text-gold-accent" />
              Kirim Bukti Transaksi ke WhatsApp Admin
            </button>

            <p className="text-[11px] text-slate-500">
              Catatan: Saat WhatsApp terbuka, lampirkan file bukti transaksi dari galeri/perangkat Anda bila belum terlampir otomatis oleh browser.
            </p>
          </form>
        </div>
      </section>
    </div>
  );
}