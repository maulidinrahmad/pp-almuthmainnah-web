// === [BAGIAN: KONFIGURASI WARNA & FONT TAILWIND CSS] ===
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Palet warna utama Pondok Pesantren Al-Muthmainnah
      colors: {
        emerald: {
          pesantren: '#0F4C3A', // Hijau Zamrud Tua (Utama)
          dark: '#093326',      // Hijau Gelap (Hover / Footer)
          light: '#E8F3EF',     // Hijau Lembut (Badge / Sorotan)
        },
        gold: {
          accent: '#C89D54',    // Emas Lembut (Aksen & Tombol)
          hover: '#B3883F',     // Emas Gelap (Hover)
        },
        ivory: {
          bg: '#FAF9F6',        // Putih Gading (Latar belakang nyaman baca)
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
        serif: ['"Playfair Display"', 'serif'],
        arabic: ['"Amiri"', 'serif'],
      },
    },
  },
  plugins: [],
}