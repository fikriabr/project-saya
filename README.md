# Deploy 101 — Dari Git ke Vercel

**by PindAI**

Slide presentasi interaktif yang mengajarkan cara deploy website dari nol: install Git, login GitHub, push kode dari terminal, sampai deployment selesai di Vercel.

Setiap slide punya animasi 3D sendiri yang menggambarkan langkahnya — installer turun ke mesin saat instalasi, kunci masuk ke lubang kunci saat login, file berkumpul jadi satu saat `git init`, kubus commit melaju ke cloud saat `git push`, sampai confetti waktu deployment berhasil.

Materinya berbahasa Indonesia dan semua perintah terminal bisa dicopy langsung dari slide.

## Isi deck

17 slide, dibagi jadi empat babak:

| Babak           | Slide                                                                                                                            |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Pembuka         | Cover, peta alur empat babak                                                                                                     |
| 1. Siapkan alat | `01` Install Git, `02` Install GitHub Desktop                                                                                    |
| 2. Identitas    | `03` Login ke GitHub, `04` Login Git di terminal                                                                                 |
| 3. Kirim kode   | `05` Buat repo baru, `06` `git init`, `07` `git add .`, `08` `git commit`, `09` `git push origin main`, `10` Cek hasil di GitHub |
| 4. Go live      | `11` Import repo ke Vercel, `12` Konfigurasi + Deploy, `13` Proses build berjalan, `14` Deployment selesai                       |
| Penutup         | Ringkasan + contekan lengkap semua perintah                                                                                      |

## Menjalankan secara lokal

Butuh Node.js 20 atau lebih baru.

```bash
npm install
npm run dev
```

Buka <http://localhost:3000>.

Script lain yang tersedia:

```bash
npm run build      # production build
npm start          # jalankan hasil build
npm run lint       # ESLint
npm run typecheck  # cek tipe tanpa emit
```

## Navigasi

| Tombol                             | Fungsi                   |
| ---------------------------------- | ------------------------ |
| `→` `↓` `Space` `Enter` `PageDown` | Slide berikutnya         |
| `←` `↑` `Backspace` `PageUp`       | Slide sebelumnya         |
| `Home` / `End`                     | Slide pertama / terakhir |
| `G`                                | Buka grid semua slide    |
| `F`                                | Mode layar penuh         |
| `?`                                | Daftar shortcut          |
| `Esc`                              | Tutup panel yang terbuka |

Di layar sentuh, geser ke kiri atau kanan untuk pindah slide. Setiap slide juga punya URL sendiri, misalnya `/#git-push`, jadi bisa dibagikan langsung ke bagian tertentu.

## Teknologi

- **Next.js 16** dengan App Router dan Turbopack
- **React 19** + **TypeScript**
- **react-three-fiber 9** dan **drei 10** di atas **three.js** untuk seluruh animasi 3D
- **Framer Motion** untuk transisi teks dan panel
- **Tailwind CSS 4**

## Struktur project

```
src/
├── app/
│   ├── layout.tsx              # metadata, font, styling global
│   ├── page.tsx                # entry point, merender SlideDeck
│   └── globals.css             # token tema Tailwind
├── data/
│   └── slides.ts               # SELURUH ISI MATERI ADA DI SINI
├── hooks/
│   └── useDeckNavigation.ts    # state slide, keyboard, sinkronisasi URL hash
└── components/
    ├── SlideDeck.tsx           # layout utama, transisi, shortcut, swipe
    ├── ui/
    │   ├── TerminalBlock.tsx   # blok perintah + tombol salin
    │   ├── DeckControls.tsx    # progress bar, dot nav, tombol prev/next
    │   ├── OverviewGrid.tsx    # grid semua slide (tombol G)
    │   └── ShortcutHelp.tsx    # dialog bantuan (tombol ?)
    └── three/
        ├── SlideStage.tsx      # Canvas react-three-fiber + parallax kamera
        ├── primitives.tsx      # komponen 3D yang dipakai berulang
        ├── motion-context.tsx  # penanda reduced motion untuk scene
        └── scenes/
            ├── setup-scenes.tsx    # cover, roadmap, install, login
            ├── git-scenes.tsx      # repo, init, add, commit, push
            ├── vercel-scenes.tsx   # import, config, build, live, ringkasan
            └── registry.ts         # pemetaan nama scene ke komponennya
```

## Mengubah isi slide

Semua teks, perintah terminal, dan tips ada di satu file: `src/data/slides.ts`. Tidak perlu menyentuh komponen untuk mengedit materi.

```ts
{
  id: 'git-init',              // juga dipakai sebagai URL hash
  navLabel: 'git init',        // label di grid dan tooltip
  step: '06',                  // nomor langkah, opsional
  kicker: 'Babak 3 — Kirim Kode',
  title: 'git init',
  lead: 'Ubah folder biasa menjadi repository Git.',
  points: ['Jalankan dari dalam folder project'],
  terminal: {
    title: 'Inisialisasi repository',
    lines: [
      { kind: 'cmd', text: 'git init', note: 'catatan opsional' },
      { kind: 'out', text: 'Initialized empty Git repository' },
      { kind: 'comment', text: '# baris komentar' },
    ],
  },
  tip: 'Muncul di kotak Tips di bawah slide.',
  scene: 'git-init',           // harus ada di scenes/registry.ts
  accent: '#f0883e',           // mewarnai UI sekaligus lighting 3D
}
```

Menambah slide cukup dengan menambah satu objek ke array `slides`. Nomor slide, progress bar, dot navigation, dan grid ikut menyesuaikan sendiri.

Kalau butuh visual 3D baru, buat komponennya di salah satu file di `scenes/`, daftarkan di `registry.ts`, lalu pakai namanya di field `scene`.

## Pengenal "by PindAI"

Kredit tampil di setiap slide karena ditaruh di luar area yang berganti antar slide:

- **Header** — di sebelah judul `Deploy 101`, dengan warna nama PindAI mengikuti accent slide yang aktif
- **Watermark** — pojok kanan bawah area 3D, ditandai `aria-hidden` supaya tidak dibacakan dua kali oleh screen reader
- **Metadata** — `title`, `authors`, `creator`, dan `publisher` di `src/app/layout.tsx`, jadi ikut terbawa ke tab browser dan preview link

Keduanya ada di `src/components/SlideDeck.tsx`. Kalau mau ganti nama, cari string `PindAI` di file itu dan di `src/app/layout.tsx`.

## Aksesibilitas

- Seluruh materi slide hidup sebagai teks DOM biasa. Canvas 3D ditandai `aria-hidden` karena sifatnya dekoratif, jadi screen reader tidak kehilangan informasi apa pun.
- Perubahan slide diumumkan lewat region `aria-live`.
- Deck bisa dijalankan penuh dengan keyboard, dan focus ring dibuat kontras terhadap latar gelap.
- `prefers-reduced-motion` dihormati: canvas berpindah ke `frameloop="demand"` dan setiap scene menampilkan pose statis, bukan animasi berulang.

## Deploy

Project ini dideploy di Vercel. Import repo, biarkan Framework Preset terdeteksi sebagai **Next.js**, lalu Deploy.

Satu jebakan yang sempat kami alami dan layak dicatat: kalau repo diimport ke Vercel **sebelum** kode Next.js ada di dalamnya, deteksi framework gagal dan preset jatuh ke `Other`. Preset `Other` mencari hasil build di folder `public`, sehingga build berhasil tapi deployment gagal dengan pesan:

```
No Output Directory named "public" found after the Build completed.
```

Next.js tidak pernah menghasilkan folder `public` — itu folder input untuk aset statis, sedangkan hasil build masuk ke `.next`. Jadi solusinya bukan mengubah script `build`, melainkan membetulkan preset framework-nya. File `vercel.json` di root repo ini mengunci hal tersebut:

```json
{
  "framework": "nextjs"
}
```

Alternatifnya lewat dashboard: Settings → Build and Deployment → Framework Settings → ubah preset ke Next.js, matikan Override pada Output Directory, lalu Redeploy tanpa build cache.
