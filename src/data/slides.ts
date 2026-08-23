export type SceneKey =
  | "cover"
  | "roadmap"
  | "install-git"
  | "github-desktop"
  | "github-login"
  | "terminal-login"
  | "new-repo"
  | "git-init"
  | "git-add"
  | "git-commit"
  | "git-push"
  | "repo-live"
  | "vercel-import"
  | "vercel-config"
  | "vercel-building"
  | "vercel-live"
  | "recap";

export type TerminalLine =
  | { kind: "cmd"; text: string; note?: string }
  | { kind: "out"; text: string }
  | { kind: "comment"; text: string };

export type Slide = {
  /** Stable id, also used as the URL hash. */
  id: string;
  /** Short label used in the overview grid and progress rail. */
  navLabel: string;
  /** "01" .. "13". Undefined for cover/roadmap/closing slides. */
  step?: string;
  kicker: string;
  title: string;
  lead: string;
  points?: string[];
  terminal?: {
    title: string;
    lines: TerminalLine[];
  };
  tip?: string;
  scene: SceneKey;
  /** Drives both the 3D lighting/material tint and the UI accent. */
  accent: string;
};

export const slides: Slide[] = [
  {
    id: "cover",
    navLabel: "Pembuka",
    kicker: "Panduan Deploy",
    title: "Dari Laptop ke Internet",
    lead: "Panduan lengkap deploy website: install Git, login GitHub, push kode dari terminal, lalu deploy otomatis di Vercel sampai live.",
    points: [
      "17 slide, urut dari nol sampai website bisa diakses publik",
      "Semua perintah terminal siap dicopy",
      "Gunakan tombol panah kanan/kiri atau spasi untuk navigasi",
    ],
    tip: "Tekan G untuk melihat semua slide sekaligus, dan ? untuk daftar shortcut.",
    scene: "cover",
    accent: "#7c9cff",
  },
  {
    id: "roadmap",
    navLabel: "Peta Alur",
    kicker: "Gambaran Besar",
    title: "Empat Babak Perjalanan",
    lead: "Sebelum masuk detail, kenali dulu alurnya. Empat babak ini yang akan kita lewati satu per satu.",
    points: [
      "Babak 1 — Siapkan alat: install Git dan GitHub Desktop",
      "Babak 2 — Identitas: login GitHub di web, desktop, dan terminal",
      "Babak 3 — Kirim kode: init, add, commit, push ke GitHub",
      "Babak 4 — Go live: import repo di Vercel, deploy, selesai",
    ],
    tip: "Kode kamu tinggal di dua tempat: GitHub sebagai sumber kebenaran, Vercel sebagai yang menyajikannya ke pengunjung.",
    scene: "roadmap",
    accent: "#8b7cff",
  },
  {
    id: "install-git",
    navLabel: "Install Git",
    step: "01",
    kicker: "Babak 1 — Siapkan Alat",
    title: "Install Git",
    lead: "Git adalah mesin pencatat riwayat kode. Tanpa ini, tidak ada yang bisa dikirim ke GitHub.",
    points: [
      "Windows: unduh installer di git-scm.com/download/win, jalankan, klik Next sampai selesai",
      "macOS: brew install git, atau ikut terpasang lewat Xcode Command Line Tools",
      "Linux (Debian/Ubuntu): sudo apt install git",
      "Saat instalasi di Windows, biarkan pilihan default — termasuk Git Credential Manager",
    ],
    terminal: {
      title: "Verifikasi instalasi",
      lines: [
        { kind: "comment", text: "# buka terminal baru, lalu cek versinya" },
        { kind: "cmd", text: "git --version" },
        { kind: "out", text: "git version 2.51.0.windows.1" },
      ],
    },
    tip: "Kalau perintahnya belum dikenali, tutup lalu buka ulang terminal supaya PATH ikut ter-refresh.",
    scene: "install-git",
    accent: "#f0883e",
  },
  {
    id: "github-desktop",
    navLabel: "GitHub Desktop",
    step: "02",
    kicker: "Babak 1 — Siapkan Alat",
    title: "Install GitHub Desktop",
    lead: "Opsional, tapi sangat membantu di awal. GitHub Desktop memberi versi visual dari perintah Git yang sama.",
    points: [
      "Unduh di desktop.github.com, tersedia untuk Windows dan macOS",
      "Instalasinya langsung jalan tanpa konfigurasi tambahan",
      "Berguna untuk melihat perubahan file berdampingan (diff) sebelum commit",
      "Terminal dan GitHub Desktop bisa dipakai bergantian di repo yang sama",
    ],
    tip: "Kalau ingin fokus ke terminal saja, langkah ini boleh dilewati. Tidak ada yang rusak.",
    scene: "github-desktop",
    accent: "#58a6ff",
  },
  {
    id: "github-login",
    navLabel: "Login GitHub",
    step: "03",
    kicker: "Babak 2 — Identitas",
    title: "Login ke GitHub",
    lead: "GitHub adalah tempat kode kamu disimpan online. Vercel nanti membaca langsung dari sini.",
    points: [
      "Buka github.com lalu Sign up (gratis) atau Sign in kalau sudah punya akun",
      "Verifikasi email — repo dan deployment butuh email yang sudah terverifikasi",
      "Aktifkan 2FA di Settings › Password and authentication (sekarang wajib untuk kontributor)",
      "Di GitHub Desktop: File › Options › Accounts › Sign in, lalu izinkan lewat browser",
    ],
    tip: "Catat username GitHub kamu. Nanti dipakai di URL remote: github.com/USERNAME/nama-repo.",
    scene: "github-login",
    accent: "#58a6ff",
  },
  {
    id: "terminal-login",
    navLabel: "Login Terminal",
    step: "04",
    kicker: "Babak 2 — Identitas",
    title: "Login Git di Terminal",
    lead: "Dua hal berbeda yang sering tertukar: identitas commit (nama & email) dan kredensial push (autentikasi). Keduanya perlu diatur.",
    points: [
      "Identitas commit menentukan nama yang tampil di setiap commit",
      "Kredensial push membuktikan kamu berhak menulis ke repo tersebut",
      "Cara termudah: GitHub CLI (gh) — sekali login, kredensial Git ikut diatur",
      "Alternatif: Personal Access Token sebagai password, atau kunci SSH",
    ],
    terminal: {
      title: "Atur identitas lalu autentikasi",
      lines: [
        { kind: "comment", text: "# 1. identitas yang tercatat di tiap commit" },
        { kind: "cmd", text: 'git config --global user.name "Nama Kamu"' },
        { kind: "cmd", text: 'git config --global user.email "email@kamu.com"' },
        { kind: "cmd", text: "git config --global init.defaultBranch main" },
        { kind: "comment", text: "# 2. autentikasi ke GitHub lewat GitHub CLI" },
        {
          kind: "cmd",
          text: "gh auth login",
          note: "pilih GitHub.com › HTTPS › Login with a web browser",
        },
        { kind: "comment", text: "# 3. pastikan sudah benar" },
        { kind: "cmd", text: "gh auth status" },
        { kind: "out", text: "Logged in to github.com account kamu (keyring)" },
        { kind: "cmd", text: "git config --global --list" },
      ],
    },
    tip: "Belum ada gh? Install dari cli.github.com. Tanpa gh, push pertama akan membuka jendela login Git Credential Manager — itu juga sah.",
    scene: "terminal-login",
    accent: "#39d353",
  },
  {
    id: "new-repo",
    navLabel: "Repo Baru",
    step: "05",
    kicker: "Babak 3 — Kirim Kode",
    title: "Buat Repository Baru di GitHub",
    lead: "Siapkan wadah kosong di GitHub. Kosong itu penting supaya push pertama tidak bentrok.",
    points: [
      "Klik tanda + di kanan atas github.com › New repository",
      "Isi Repository name, misalnya project-saya",
      "Pilih Public (Vercel gratis juga bisa baca repo private)",
      "JANGAN centang Add a README, .gitignore, atau license",
      "Klik Create repository, lalu salin URL HTTPS yang muncul",
    ],
    terminal: {
      title: "Atau langsung dari terminal",
      lines: [
        { kind: "comment", text: "# gh bisa membuat repo tanpa buka browser" },
        { kind: "cmd", text: "gh repo create project-saya --public" },
        { kind: "out", text: "https://github.com/kamu/project-saya" },
      ],
    },
    tip: "Kalau repo sudah berisi README dan push kamu ditolak, jalankan git pull origin main --rebase lebih dulu.",
    scene: "new-repo",
    accent: "#a371f7",
  },
  {
    id: "git-init",
    navLabel: "git init",
    step: "06",
    kicker: "Babak 3 — Kirim Kode",
    title: "git init",
    lead: "Ubah folder biasa menjadi repository Git. Satu perintah, dan folder kamu mulai punya riwayat.",
    points: [
      "Jalankan dari dalam folder project, bukan dari folder induknya",
      "Git membuat folder tersembunyi .git berisi seluruh riwayat",
      "Branch default sebaiknya main, sama seperti default GitHub",
      "Sudah pernah init? Tidak perlu diulang, cukup lanjut ke langkah berikutnya",
    ],
    terminal: {
      title: "Inisialisasi repository",
      lines: [
        { kind: "cmd", text: "cd project-saya", note: "masuk ke folder project" },
        { kind: "cmd", text: "git init" },
        {
          kind: "out",
          text: "Initialized empty Git repository in C:/Users/kamu/project-saya/.git/",
        },
        { kind: "cmd", text: "git branch -M main", note: "pastikan nama branch main" },
      ],
    },
    tip: "Punya file rahasia? Buat .gitignore dan masukkan .env sebelum add, supaya kredensial tidak pernah ikut ter-commit.",
    scene: "git-init",
    accent: "#f0883e",
  },
  {
    id: "git-add",
    navLabel: "git add .",
    step: "07",
    kicker: "Babak 3 — Kirim Kode",
    title: "git add .",
    lead: "Pilih perubahan mana yang ikut disimpan. Titik berarti semuanya di folder ini dan seluruh subfoldernya.",
    points: [
      "add memindahkan perubahan ke staging area — ruang tunggu sebelum commit",
      "Belum ada yang permanen di tahap ini, masih bisa dibatalkan",
      "git status memakai warna: merah belum di-stage, hijau sudah",
      "Salah menambahkan file? Batalkan dengan git restore --staged nama-file",
    ],
    terminal: {
      title: "Stage semua perubahan",
      lines: [
        { kind: "cmd", text: "git status", note: "lihat apa yang berubah" },
        { kind: "out", text: "Untracked files: index.html  src/  package.json" },
        { kind: "cmd", text: "git add ." },
        { kind: "cmd", text: "git status --short" },
        { kind: "out", text: "A  index.html" },
        { kind: "out", text: "A  package.json" },
        { kind: "out", text: "A  src/app/page.tsx" },
      ],
    },
    tip: "Pastikan node_modules ada di .gitignore. Tanpa itu, git add . akan menyeret puluhan ribu file.",
    scene: "git-add",
    accent: "#39d353",
  },
  {
    id: "git-commit",
    navLabel: "git commit",
    step: "08",
    kicker: "Babak 3 — Kirim Kode",
    title: 'git commit -m "first commit"',
    lead: "Commit menyegel isi staging area menjadi satu titik riwayat permanen, lengkap dengan nama, email, dan waktu.",
    points: [
      "Pesan commit ditulis setelah flag -m, di dalam tanda kutip",
      "Tulis pesan yang menjelaskan maksud perubahan, bukan sekadar update",
      "Commit masih sepenuhnya lokal — GitHub belum tahu apa pun",
      "Salah tulis pesan? Perbaiki dengan git commit --amend -m \"pesan baru\"",
    ],
    terminal: {
      title: "Buat commit pertama",
      lines: [
        { kind: "cmd", text: 'git commit -m "first commit"' },
        { kind: "out", text: "[main (root-commit) 1f2363d] first commit" },
        { kind: "out", text: " 12 files changed, 438 insertions(+)" },
        { kind: "cmd", text: "git log --oneline", note: "riwayat sudah terbentuk" },
        { kind: "out", text: "1f2363d (HEAD -> main) first commit" },
      ],
    },
    tip: 'Muncul "Please tell me who you are"? Berarti langkah 04 terlewat. Atur user.name dan user.email dulu.',
    scene: "git-commit",
    accent: "#e3b341",
  },
  {
    id: "git-push",
    navLabel: "git push",
    step: "09",
    kicker: "Babak 3 — Kirim Kode",
    title: "git push origin main",
    lead: "Saatnya kode meninggalkan laptop. Sambungkan repo lokal ke GitHub, lalu kirim commit ke atas.",
    points: [
      "origin adalah nama panggilan untuk URL repo GitHub kamu",
      "remote add cukup sekali per repo, tidak perlu diulang",
      "Flag -u mengikat branch lokal ke remote, jadi selanjutnya cukup git push",
      "Login pertama akan diminta lewat browser atau Credential Manager",
    ],
    terminal: {
      title: "Sambungkan lalu kirim",
      lines: [
        {
          kind: "cmd",
          text: "git remote add origin https://github.com/kamu/project-saya.git",
        },
        { kind: "cmd", text: "git remote -v", note: "pastikan URL-nya benar" },
        { kind: "cmd", text: "git push -u origin main" },
        { kind: "out", text: "Enumerating objects: 18, done." },
        { kind: "out", text: "Writing objects: 100% (18/18), 4.21 KiB, done." },
        { kind: "out", text: "branch 'main' set up to track 'origin/main'." },
        { kind: "comment", text: "# push berikutnya cukup satu kata" },
        { kind: "cmd", text: "git push" },
      ],
    },
    tip: 'Error "remote origin already exists"? Ganti URL-nya: git remote set-url origin URL-BARU.',
    scene: "git-push",
    accent: "#7c9cff",
  },
  {
    id: "repo-live",
    navLabel: "Cek Repo",
    step: "10",
    kicker: "Babak 3 — Kirim Kode",
    title: "Pastikan Kode Sudah Sampai",
    lead: "Refresh halaman repo di GitHub. Semua file kamu seharusnya sudah tampil di sana.",
    points: [
      "Daftar file muncul beserta pesan commit terakhir di setiap baris",
      "Tab Commits menampilkan riwayat yang tadi dibuat",
      "Cek juga bahwa node_modules dan .env tidak ikut terkirim",
      "Repo inilah yang akan dibaca Vercel di langkah berikutnya",
    ],
    tip: "Halaman masih kosong? Berarti push belum berhasil. Baca ulang pesan error di terminal, biasanya sudah menjelaskan sebabnya.",
    scene: "repo-live",
    accent: "#58a6ff",
  },
  {
    id: "vercel-import",
    navLabel: "Import Vercel",
    step: "11",
    kicker: "Babak 4 — Go Live",
    title: "Masuk Vercel dan Import Repo",
    lead: "Vercel yang akan membangun dan menyajikan website kamu. Ia hanya perlu izin membaca repo GitHub.",
    points: [
      "Buka vercel.com lalu Sign up / Log in — pilih Continue with GitHub",
      "Izinkan Vercel mengakses akun GitHub kamu (bisa dibatasi per repo)",
      "Di dashboard, klik Add New… › Project",
      "Cari repo project-saya di daftar Import Git Repository, klik Import",
    ],
    tip: "Repo tidak muncul? Klik Adjust GitHub App Permissions, lalu beri akses ke repo tersebut.",
    scene: "vercel-import",
    accent: "#c9d1d9",
  },
  {
    id: "vercel-config",
    navLabel: "Konfigurasi",
    step: "12",
    kicker: "Babak 4 — Go Live",
    title: "Konfigurasi Project, lalu Deploy",
    lead: "Vercel biasanya sudah menebak semuanya dengan benar. Cek sebentar, isi variabel rahasia bila ada, lalu tekan tombolnya.",
    points: [
      "Framework Preset — Next.js terdeteksi otomatis, biarkan apa adanya",
      "Root Directory — ubah hanya kalau project berada di dalam subfolder",
      "Build & Output Settings — kosongkan kecuali project kamu memang khusus",
      "Environment Variables — masukkan semua isi .env kamu di sini",
      "Klik Deploy dan biarkan Vercel bekerja",
    ],
    terminal: {
      title: "Alternatif: deploy dari terminal",
      lines: [
        { kind: "comment", text: "# kalau lebih suka tanpa dashboard" },
        { kind: "cmd", text: "npm i -g vercel" },
        { kind: "cmd", text: "vercel login" },
        { kind: "cmd", text: "vercel", note: "deploy preview" },
        { kind: "cmd", text: "vercel --prod", note: "deploy production" },
      ],
    },
    tip: "Website berjalan lokal tapi gagal build di Vercel? Hampir selalu ada environment variable yang belum diisi.",
    scene: "vercel-config",
    accent: "#c9d1d9",
  },
  {
    id: "vercel-building",
    navLabel: "Proses Build",
    step: "13",
    kicker: "Babak 4 — Go Live",
    title: "Proses Deployment Berjalan",
    lead: "Log build tampil real time. Vercel mengambil kode, memasang dependency, membangun, lalu menyebarkannya ke edge network.",
    points: [
      "Cloning — repo GitHub kamu diunduh ke mesin build",
      "Installing dependencies — npm install dijalankan",
      "Building — next build dieksekusi, hasilnya halaman siap saji",
      "Deploying — hasil build disebar ke edge network global",
      "Biasanya selesai dalam 30 sampai 90 detik",
    ],
    tip: "Build gagal? Klik deployment yang merah, baca log dari baris error paling atas. Perbaiki, commit, push — Vercel otomatis mencoba lagi.",
    scene: "vercel-building",
    accent: "#e3b341",
  },
  {
    id: "vercel-live",
    navLabel: "Live",
    step: "14",
    kicker: "Babak 4 — Go Live",
    title: "Deployment Selesai — Website Live",
    lead: "Muncul layar Congratulations dan sebuah domain gratis. Website kamu sekarang bisa dibuka siapa pun.",
    points: [
      "Domain otomatis: nama-project.vercel.app, sudah HTTPS sejak detik pertama",
      "Klik Visit atau Continue to Dashboard untuk melihat hasilnya",
      "Setiap push ke main memicu deployment production yang baru",
      "Push ke branch lain menghasilkan Preview URL terpisah untuk uji coba",
      "Punya domain sendiri? Tambahkan di Settings › Domains",
    ],
    terminal: {
      title: "Alur kerja sehari-hari setelah ini",
      lines: [
        { kind: "cmd", text: "git add ." },
        { kind: "cmd", text: 'git commit -m "update halaman utama"' },
        { kind: "cmd", text: "git push" },
        { kind: "comment", text: "# Vercel deploy sendiri, tanpa perintah tambahan" },
      ],
    },
    tip: "Salah deploy? Buka tab Deployments, pilih versi lama, klik Promote to Production untuk rollback instan.",
    scene: "vercel-live",
    accent: "#39d353",
  },
  {
    id: "recap",
    navLabel: "Ringkasan",
    kicker: "Penutup",
    title: "Seluruh Alur dalam Satu Layar",
    lead: "Hafal urutan ini dan kamu bisa mengulang deploy project apa pun tanpa membuka panduan lagi.",
    points: [
      "Sekali di awal — install Git, login GitHub, atur user.name & user.email",
      "Sekali per project — buat repo, git init, git remote add origin",
      "Setiap kali ada perubahan — git add . › git commit -m › git push",
      "Sekali di Vercel — import repo, klik Deploy",
      "Selanjutnya — cukup push, deployment berjalan sendiri",
    ],
    terminal: {
      title: "Contekan lengkap",
      lines: [
        { kind: "cmd", text: "git --version" },
        { kind: "cmd", text: 'git config --global user.name "Nama Kamu"' },
        { kind: "cmd", text: 'git config --global user.email "email@kamu.com"' },
        { kind: "cmd", text: "gh auth login" },
        { kind: "cmd", text: "git init" },
        { kind: "cmd", text: "git add ." },
        { kind: "cmd", text: 'git commit -m "first commit"' },
        {
          kind: "cmd",
          text: "git remote add origin https://github.com/kamu/project-saya.git",
        },
        { kind: "cmd", text: "git push -u origin main" },
        { kind: "comment", text: "# lalu import repo-nya di vercel.com › Deploy" },
      ],
    },
    tip: "Terima kasih. Tekan G untuk kembali ke slide mana pun.",
    scene: "recap",
    accent: "#8b7cff",
  },
];

export const totalSlides = slides.length;
