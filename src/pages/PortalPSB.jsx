// === [BAGIAN: PORTAL PSB ONLINE CALON SANTRI (src/pages/PortalPSB.jsx)] ===
import { useEffect, useRef, useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import {
  doc,
  setDoc,
  getDoc,
  collection,
  query,
  where,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { auth, db } from "../firebase/config";
import { useAuth } from "../context/AuthContext";
import {
  GraduationCap,
  CheckCircle2,
  Clock,
  Printer,
  UserPlus,
  Send,
  Camera,
  Upload,
  FileCheck2,
  Trash2,
} from "lucide-react";

// === [SUB-BAGIAN: HELPER KOMPRESI GAMBAR KE DATA URL RINGAN] ===
function compressImageToDataUrl(file, maxWidth = 900, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca berkas gambar."));
    reader.onload = (event) => {
      const img = new Image();
      img.onerror = () => reject(new Error("Format gambar tidak valid."));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressedDataUrl = canvas.toDataURL("image/jpeg", quality);
        resolve(compressedDataUrl);
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca berkas."));
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(file);
  });
}

export default function PortalPSB() {
  const { currentUser } = useAuth();

  // === [SUB-BAGIAN: REF INPUT KAMERA & UPLOAD BERKAS (FOTO, KK, IJAZAH)] ===
  const fotoCameraRef = useRef(null);
  const fotoUploadRef = useRef(null);
  const kkCameraRef = useRef(null);
  const kkUploadRef = useRef(null);
  const ijazahCameraRef = useRef(null);
  const ijazahUploadRef = useRef(null);

  // === [SUB-BAGIAN: STATE REGISTRASI AKUN CALON SANTRI] ===
  const [regMode, setRegMode] = useState(false);
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  // === [SUB-BAGIAN: STATE FORM PENDAFTARAN PSB (MTs & MA)] ===
  const [jenjang, setJenjang] = useState("MTs");
  const [namaLengkap, setNamaLengkap] = useState("");
  const [nisn, setNisn] = useState("");
  const [tempatLahir, setTempatLahir] = useState("");
  const [tanggalLahir, setTanggalLahir] = useState("");
  const [jenisKelamin, setJenisKelamin] = useState("Laki-laki");
  const [asalSekolah, setAsalSekolah] = useState("");
  const [alamatSantri, setAlamatSantri] = useState("");
  const [namaWali, setNamaWali] = useState("");
  const [noHpWali, setNoHpWali] = useState("");

  // State khusus berkas: foto, kk, ijazah
  const [documents, setDocuments] = useState({
    foto: { name: "", type: "", dataUrl: "" },
    kk: { name: "", type: "", dataUrl: "" },
    ijazah: { name: "", type: "", dataUrl: "" },
  });
  const [docError, setDocError] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitMsg, setSubmitMsg] = useState(null);

  // === [SUB-BAGIAN: STATE DATA PENDAFTARAN MILIK USER LOGIN] ===
  const [myApplication, setMyApplication] = useState(null);

  useEffect(() => {
    if (!currentUser) {
      setMyApplication(null);
      return;
    }

    const q = query(
      collection(db, "psb_applications"),
      where("applicantUid", "==", currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const firstDoc = snapshot.docs[0];
        const data = { id: firstDoc.id, ...firstDoc.data() };
        setMyApplication(data);

        setJenjang(data.jenjang || "MTs");
        setNamaLengkap(data.studentData?.namaLengkap || "");
        setNisn(data.studentData?.nisn || "");
        setTempatLahir(data.studentData?.tempatLahir || "");
        setTanggalLahir(data.studentData?.tanggalLahir || "");
        setJenisKelamin(data.studentData?.jenisKelamin || "Laki-laki");
        setAsalSekolah(data.studentData?.asalSekolah || "");
        setAlamatSantri(data.studentData?.alamatSantri || "");
        setNamaWali(data.parentData?.namaWali || "");
        setNoHpWali(data.parentData?.noHpWali || "");

        if (data.documents) {
          setDocuments({
            foto: data.documents.foto || { name: "", type: "", dataUrl: "" },
            kk: data.documents.kk || { name: "", type: "", dataUrl: "" },
            ijazah: data.documents.ijazah || { name: "", type: "", dataUrl: "" },
          });
        }
      } else {
        setMyApplication(null);
      }
    });

    return () => unsubscribe();
  }, [currentUser]);

  // === [SUB-BAGIAN: HANDLER UPLOAD / KAMERA UNTUK FOTO, KK, & IJAZAH] ===
  const handleFileSelected = async (docKey, e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setDocError("");

    // Batas ukuran file mentah maksimal 6 MB sebelum diproses
    if (file.size > 6 * 1024 * 1024) {
      setDocError(
        `Ukuran berkas "${file.name}" melebihi 6 MB. Pilih berkas yang lebih kecil.`
      );
      return;
    }

    try {
      let resultDataUrl = "";
      if (file.type.startsWith("image/")) {
        // Kompres gambar agar ringan disimpan ke Firestore
        resultDataUrl = await compressImageToDataUrl(file, 900, 0.72);
      } else {
        // Untuk PDF / dokumen lain, batasi agar tidak melewati batas ukuran dokumen Firestore
        if (file.size > 750 * 1024) {
          setDocError(
            `Untuk berkas non-foto (seperti PDF), gunakan ukuran maksimal 750 KB atau foto/scan gambar dokumen dengan kamera.`
          );
          return;
        }
        resultDataUrl = await readFileAsDataUrl(file);
      }

      setDocuments((prev) => ({
        ...prev,
        [docKey]: {
          name: file.name,
          type: file.type.startsWith("image/") ? "image/jpeg" : file.type,
          dataUrl: resultDataUrl,
        },
      }));
    } catch (err) {
      console.error("Gagal memproses berkas:", err);
      setDocError("Gagal memproses berkas yang dipilih. Coba ulangi.");
    }
  };

  const handleRemoveDocument = (docKey) => {
    setDocuments((prev) => ({
      ...prev,
      [docKey]: { name: "", type: "", dataUrl: "" },
    }));
  };

  // === [SUB-BAGIAN: DAFTAR AKUN CALON SANTRI BARU] ===
  const handleRegister = async (e) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);

    try {
      const cred = await createUserWithEmailAndPassword(
        auth,
        regEmail.trim(),
        regPassword
      );
      await setDoc(doc(db, "users", cred.user.uid), {
        uid: cred.user.uid,
        name: regName.trim(),
        email: regEmail.trim(),
        role: "applicant",
        isApproved: true,
        createdAt: serverTimestamp(),
      });
      setRegMode(false);
    } catch (err) {
      console.error("Gagal daftar akun PSB:", err);
      setAuthError(
        "Registrasi gagal. Pastikan email belum terdaftar dan kata sandi minimal 6 karakter."
      );
    } finally {
      setAuthLoading(false);
    }
  };

  // === [SUB-BAGIAN: KIRIM / PERBARUI FORMULIR PSB] ===
  const handleSaveApplication = async (e) => {
    e.preventDefault();
    if (!currentUser) return;

    setSubmitting(true);
    setSubmitMsg(null);

    try {
      const docId = myApplication?.id || currentUser.uid;
      const existingSnap = await getDoc(doc(db, "psb_applications", docId));

      await setDoc(
        doc(db, "psb_applications", docId),
        {
          applicantUid: currentUser.uid,
          applicantEmail: currentUser.email,
          jenjang,
          studentData: {
            namaLengkap: namaLengkap.trim(),
            nisn: nisn.trim(),
            tempatLahir: tempatLahir.trim(),
            tanggalLahir,
            jenisKelamin,
            asalSekolah: asalSekolah.trim(),
            alamatSantri: alamatSantri.trim(),
          },
          parentData: {
            namaWali: namaWali.trim(),
            noHpWali: noHpWali.trim(),
          },
          documents: {
            foto: documents.foto,
            kk: documents.kk,
            ijazah: documents.ijazah,
          },
          status: existingSnap.exists()
            ? existingSnap.data()?.status || "menunggu_verifikasi"
            : "menunggu_verifikasi",
          updatedAt: serverTimestamp(),
          ...(existingSnap.exists() ? {} : { submittedAt: serverTimestamp() }),
        },
        { merge: true }
      );

      setSubmitMsg({
        type: "success",
        text: "Formulir pendaftaran PSB beserta berkas (Foto, KK, Ijazah) berhasil disimpan.",
      });
    } catch (err) {
      console.error("Gagal menyimpan pendaftaran PSB:", err);
      setSubmitMsg({
        type: "error",
        text: "Gagal menyimpan pendaftaran. Jika berkas terlalu besar, gunakan foto kamera atau gambar yang lebih ringkas.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusInfo = (status) => {
    switch (status) {
      case "lulus":
        return {
          label: "Lulus Seleksi",
          className:
            "bg-emerald-light text-emerald-pesantren border-emerald-pesantren/30",
        };
      case "terverifikasi":
        return {
          label: "Berkas Terverifikasi",
          className: "bg-blue-50 text-blue-800 border-blue-200",
        };
      case "tidak_lulus":
        return {
          label: "Belum Lulus / Perlu Konfirmasi",
          className: "bg-red-50 text-red-700 border-red-200",
        };
      default:
        return {
          label: "Menunggu Verifikasi Admin",
          className: "bg-amber-50 text-amber-800 border-amber-200",
        };
    }
  };

  // Komponen kartu upload per dokumen (Foto, KK, Ijazah)
  const renderUploadCard = ({
    docKey,
    label,
    helperText,
    cameraFacing = "environment",
    acceptUpload = "image/*,.pdf",
    cameraRef,
    uploadRef,
  }) => {
    const fileItem = documents[docKey];
    const isImage =
      fileItem?.dataUrl?.startsWith("data:image/") ||
      fileItem?.type?.startsWith("image/");

    return (
      <div className="rounded-2xl border border-slate-200 bg-ivory-bg/60 p-4 space-y-3">
        <div>
          <h3 className="text-sm font-bold text-slate-800">{label}</h3>
          <p className="text-[11px] text-slate-500 mt-0.5">{helperText}</p>
        </div>

        {/* Input tersembunyi untuk Kamera */}
        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture={cameraFacing}
          onChange={(e) => handleFileSelected(docKey, e)}
          className="hidden"
        />

        {/* Input tersembunyi untuk Upload Berkas */}
        <input
          ref={uploadRef}
          type="file"
          accept={acceptUpload}
          onChange={(e) => handleFileSelected(docKey, e)}
          className="hidden"
        />

        {/* Tombol Pilihan: Ambil dengan Kamera & Upload Berkas */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => cameraRef.current?.click()}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-pesantren hover:bg-emerald-dark text-white text-xs font-semibold transition"
          >
            <Camera className="w-3.5 h-3.5 text-gold-accent shrink-0" />
            <span>Kamera</span>
          </button>

          <button
            type="button"
            onClick={() => uploadRef.current?.click()}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-xs font-semibold transition"
          >
            <Upload className="w-3.5 h-3.5 text-emerald-pesantren shrink-0" />
            <span>Upload Berkas</span>
          </button>
        </div>

        {/* Preview / Status Berkas Terpilih */}
        {fileItem?.dataUrl ? (
          <div className="bg-white rounded-xl border border-emerald-pesantren/25 p-2.5 space-y-2">
            {isImage && (
              <img
                src={fileItem.dataUrl}
                alt={label}
                className="w-full h-36 object-cover rounded-lg border border-slate-100"
              />
            )}
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5 text-emerald-pesantren font-semibold truncate">
                <FileCheck2 className="w-4 h-4 shrink-0" />
                <span className="truncate">{fileItem.name || `${label} terlampir`}</span>
              </div>
              <button
                type="button"
                onClick={() => handleRemoveDocument(docKey)}
                className="p-1 text-red-600 hover:bg-red-50 rounded-lg shrink-0"
                title={`Hapus ${label}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white/70 py-4 px-3 text-center text-[11px] text-slate-400">
            Belum ada berkas {label.toLowerCase()} dipilih
          </div>
        )}
      </div>
    );
  };

  // === [SUB-BAGIAN: TAMPILAN JIKA BELUM LOGIN] ===
  if (!currentUser) {
    return (
      <div className="bg-ivory-bg min-h-screen py-12 px-4">
        <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-100 p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <span className="inline-block px-3 py-1 rounded-full bg-emerald-light text-emerald-pesantren text-xs font-bold">
              Penerimaan Santri Baru • MTs & MA Al-Muthmainnah
            </span>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-emerald-pesantren">
              Portal PSB Online Pondok Pesantren Al-Muthmainnah
            </h1>
            <p className="text-sm text-slate-600">
              Buat akun calon santri untuk mengisi formulir pendaftaran jenjang MTs atau MA, mengunggah Foto, KK, dan Ijazah, serta memantau status seleksi.
            </p>
          </div>

          <div className="flex gap-3 border-b border-slate-100 pb-4">
            <button
              type="button"
              onClick={() => setRegMode(true)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                regMode
                  ? "bg-emerald-pesantren text-white"
                  : "bg-slate-100 text-slate-700"
              }`}
            >
              Buat Akun Pendaftar Baru
            </button>
            <a
              href="/login"
              className="px-4 py-2 rounded-xl text-xs font-bold bg-gold-accent/20 text-emerald-pesantren hover:bg-gold-accent/30 transition"
            >
              Sudah Punya Akun? Masuk
            </a>
          </div>

          {authError && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm">
              {authError}
            </div>
          )}

          {regMode ? (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Lengkap Calon Santri / Wali
                </label>
                <input
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Nama lengkap"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Aktif
                  </label>
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="santri@email.com"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Kata Sandi (Min. 6 Karakter)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-pesantren hover:bg-emerald-dark text-white font-semibold text-sm transition"
              >
                <UserPlus className="w-4 h-4 text-gold-accent" />
                {authLoading ? "Mendaftarkan Akun..." : "Daftar & Lanjut Isi Formulir"}
              </button>
            </form>
          ) : (
            <div className="bg-ivory-bg rounded-xl p-5 border border-slate-200/80 space-y-2 text-sm text-slate-700">
              <p className="font-semibold text-emerald-pesantren">Langkah Pendaftaran PSB:</p>
              <ol className="list-decimal list-inside space-y-1 text-xs sm:text-sm text-slate-600">
                <li>Klik <strong>Buat Akun Pendaftar Baru</strong> atau <strong>Masuk</strong> jika sudah memiliki akun.</li>
                <li>Pilih jenjang <strong>MTs Al-Muthmainnah</strong> atau <strong>MA Al-Muthmainnah</strong>.</li>
                <li>Lengkapi biodata santri, data wali, dan unggah <strong>Foto, KK, serta Ijazah</strong> (bisa langsung ambil foto kamera atau upload berkas).</li>
                <li>Pantau status pendaftaran dan cetak bukti pendaftaran setelah tersimpan.</li>
              </ol>
            </div>
          )}
        </div>
      </div>
    );
  }

  const statusInfo = getStatusInfo(myApplication?.status);

  // === [SUB-BAGIAN: TAMPILAN FORMULIR & STATUS PSB SETELAH LOGIN] ===
  return (
    <div className="bg-ivory-bg min-h-screen py-10 px-4">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Kartu Status Pendaftaran Aktif */}
        {myApplication && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-500">
                Status Pendaftaran • Jenjang {myApplication.jenjang}
              </span>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-serif text-xl font-bold text-slate-800">
                  {myApplication.studentData?.namaLengkap || "Calon Santri"}
                </h2>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold border ${statusInfo.className}`}
                >
                  {statusInfo.label}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Asal Sekolah: {myApplication.studentData?.asalSekolah || "-"} • Wali:{" "}
                {myApplication.parentData?.namaWali || "-"}
              </p>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-pesantren hover:bg-emerald-dark text-white text-xs font-semibold shrink-0 print:hidden"
            >
              <Printer className="w-4 h-4 text-gold-accent" />
              Cetak Bukti Pendaftaran
            </button>
          </div>
        )}

        {/* Form Pendaftaran / Perbarui Data PSB */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-100 space-y-6">
          <div className="flex items-center gap-2.5">
            <GraduationCap className="w-7 h-7 text-emerald-pesantren" />
            <div>
              <h1 className="font-serif text-2xl font-bold text-emerald-pesantren">
                Formulir Pendaftaran Santri Baru (PSB)
              </h1>
              <p className="text-xs text-slate-500">
                Pondok Pesantren Al-Muthmainnah • Desa Leseng, Kec. Moyo Hulu, Kab. Sumbawa
              </p>
            </div>
          </div>

          {submitMsg && (
            <div
              className={`p-3.5 rounded-xl text-xs sm:text-sm border flex items-center gap-2 ${
                submitMsg.type === "success"
                  ? "bg-emerald-light border-emerald-pesantren/30 text-emerald-dark"
                  : "bg-red-50 border-red-200 text-red-700"
              }`}
            >
              {submitMsg.type === "success" ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <Clock className="w-4 h-4 shrink-0" />
              )}
              <span>{submitMsg.text}</span>
            </div>
          )}

          <form onSubmit={handleSaveApplication} className="space-y-6">
            {/* 1. Pilihan Jenjang */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                1. Pilih Jenjang Pendidikan
              </label>
              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  {
                    value: "MTs",
                    title: "MTs Al-Muthmainnah",
                    desc: "Jenjang Madrasah Tsanawiyah (Tingkat Menengah Pertama)",
                  },
                  {
                    value: "MA",
                    title: "MA Al-Muthmainnah",
                    desc: "Jenjang Madrasah Aliyah (Tingkat Menengah Atas)",
                  },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setJenjang(opt.value)}
                    className={`text-left p-4 rounded-xl border transition ${
                      jenjang === opt.value
                        ? "border-emerald-pesantren bg-emerald-light/60"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="font-bold text-sm text-emerald-pesantren">
                      {opt.title}
                    </div>
                    <div className="text-xs text-slate-600 mt-0.5">{opt.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Biodata Calon Santri */}
            <div className="space-y-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                2. Biodata Calon Santri
              </h2>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nama Lengkap Calon Santri
                  </label>
                  <input
                    type="text"
                    required
                    value={namaLengkap}
                    onChange={(e) => setNamaLengkap(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    NISN (Opsional)
                  </label>
                  <input
                    type="text"
                    value={nisn}
                    onChange={(e) => setNisn(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tempat Lahir
                  </label>
                  <input
                    type="text"
                    required
                    value={tempatLahir}
                    onChange={(e) => setTempatLahir(e.target.value)}
                    placeholder="Contoh: Sumbawa"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tanggal Lahir
                  </label>
                  <input
                    type="date"
                    required
                    value={tanggalLahir}
                    onChange={(e) => setTanggalLahir(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Jenis Kelamin
                  </label>
                  <select
                    value={jenisKelamin}
                    onChange={(e) => setJenisKelamin(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Asal Sekolah / Madrasah
                </label>
                <input
                  type="text"
                  required
                  value={asalSekolah}
                  onChange={(e) => setAsalSekolah(e.target.value)}
                  placeholder="Nama SD/MI atau SMP/MTs asal"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Alamat Lengkap Tempat Tinggal
                </label>
                <textarea
                  rows={2}
                  required
                  value={alamatSantri}
                  onChange={(e) => setAlamatSantri(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>

            {/* 3. Data Orang Tua / Wali */}
            <div className="space-y-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                3. Data Orang Tua / Wali
              </h2>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nama Orang Tua / Wali
                  </label>
                  <input
                    type="text"
                    required
                    value={namaWali}
                    onChange={(e) => setNamaWali(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nomor HP / WhatsApp Wali
                  </label>
                  <input
                    type="tel"
                    required
                    value={noHpWali}
                    onChange={(e) => setNoHpWali(e.target.value)}
                    placeholder="08xxxxxxxxxx"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>
            </div>

            {/* === [SUB-BAGIAN: 4. UPLOAD BERKAS FOTO, KK, & IJAZAH (KAMERA & UPLOAD)] === */}
            <div className="space-y-3">
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  4. Upload Berkas Persyaratan (Foto, KK, & Ijazah)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pilih <strong>Kamera</strong> untuk langsung memotret atau <strong>Upload Berkas</strong> untuk memilih file dari HP/komputer.
                </p>
              </div>

              {docError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                  {docError}
                </div>
              )}

              <div className="grid md:grid-cols-3 gap-4">
                {renderUploadCard({
                  docKey: "foto",
                  label: "Pas Foto Santri",
                  helperText: "Foto calon santri (kamera depan/belakang atau file foto)",
                  cameraFacing: "user",
                  acceptUpload: "image/*",
                  cameraRef: fotoCameraRef,
                  uploadRef: fotoUploadRef,
                })}

                {renderUploadCard({
                  docKey: "kk",
                  label: "Kartu Keluarga (KK)",
                  helperText: "Foto/scan KK yang terbaca jelas (JPG, PNG, atau PDF)",
                  cameraFacing: "environment",
                  acceptUpload: "image/*,.pdf",
                  cameraRef: kkCameraRef,
                  uploadRef: kkUploadRef,
                })}

                {renderUploadCard({
                  docKey: "ijazah",
                  label: "Ijazah / SKL",
                  helperText: "Foto/scan Ijazah atau SKL terakhir (JPG, PNG, atau PDF)",
                  cameraFacing: "environment",
                  acceptUpload: "image/*,.pdf",
                  cameraRef: ijazahCameraRef,
                  uploadRef: ijazahUploadRef,
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-pesantren hover:bg-emerald-dark text-white font-semibold text-sm transition disabled:opacity-60"
            >
              <Send className="w-4 h-4 text-gold-accent" />
              {submitting ? "Menyimpan Pendaftaran..." : "Simpan & Kirim Pendaftaran PSB"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}