export const DOC_VERSIONS = [
  { id: 'v2.x', label: 'v2.x (Omnichannel & AI)', badge: 'Terbaru' },
  { id: 'v1.1', label: 'v1.1 (Core Storefront)', badge: 'MVP' },
];

export const DOC_GROUPS = [
  {
    id: 'prologue',
    title: 'Prologue',
    pages: [
      { id: 'pengenalan', title: 'Apa itu Talaka?' },
      { id: 'catatan-rilis', title: 'Catatan Rilis & Roadmap' },
    ],
  },
  {
    id: 'getting-started',
    title: 'Memulai (Getting Started)',
    pages: [
      { id: 'instalasi', title: 'Instalasi & Setup Lokal' },
      { id: 'konfigurasi-env', title: 'Konfigurasi Environment' },
      { id: 'arsitektur-direktori', title: 'Struktur Direktori' },
    ],
  },
  {
    id: 'storefront',
    title: 'Storefront & Pengalaman 3D',
    pages: [
      { id: 'katalog-stok', title: 'Katalog & Single Source of Truth' },
      { id: 'showcase-3d', title: '3D Product Showcase (Three.js)' },
      { id: 'panduan-ukuran', title: 'Size Profile & Kalkulator TB/BB' },
      { id: 'outfit-builder', title: 'Outfit Builder & Lookbook PDF' },
    ],
  },
  {
    id: 'ai-engine',
    title: 'Kak Tala AI Engine',
    pages: [
      { id: 'system-prompt-rag', title: 'Persona Kak Tala & Catalog RAG' },
      { id: 'deepseek-streaming', title: 'DeepSeek & Netra Streaming' },
      { id: 'virtual-tryon', title: 'Virtual Try-On & Visual Search' },
      { id: 'voice-call-ai', title: 'Voice Call AI (Deepgram)' },
    ],
  },
  {
    id: 'commerce',
    title: 'Commerce & Pembayaran',
    pages: [
      { id: 'chat-checkout', title: 'Direct Chat Checkout & Ongkir' },
      { id: 'midtrans-snap', title: 'Pembayaran Midtrans Snap' },
      { id: 'lacak-pesanan', title: 'Pelacakan Paket & Notifikasi' },
    ],
  },
  {
    id: 'omnichannel',
    title: 'Omnichannel & Trend Radar',
    pages: [
      { id: 'telegram-bot', title: 'Bot Telegram (Webhook & Lokal)' },
      { id: 'whatsapp-fonnte', title: 'Integrasi WhatsApp (Fonnte)' },
      { id: 'trend-radar-cron', title: 'Apify Trend Radar & Cron 3 Harian' },
    ],
  },
  {
    id: 'database-api',
    title: 'Database & Referensi API',
    pages: [
      { id: 'skema-supabase', title: 'Skema Database Supabase' },
      { id: 'referensi-api', title: 'Referensi Serverless Endpoints' },
    ],
  },
];

export const DOC_PAGES = {
  pengenalan: {
    id: 'pengenalan',
    groupId: 'prologue',
    title: 'Apa itu Talaka?',
    subtitle:
      'Platform AI Fashion Commerce & Customer Service Agent 24/7 dari PT Talaka Sinar Rekayasa yang menggabungkan konsultasi gaya jujur, katalog 3D interaktif, checkout langsung di chat, dan radar tren omnichannel.',
    badge: 'PROLOGUE',
    readTime: '4 mnt baca',
    sections: [
      {
        id: 'filosofi-talaka',
        title: 'Filosofi Produk',
        blocks: [
          {
            type: 'p',
            text: 'Sebagian besar chatbot toko online hanya menjawab FAQ statis atau selalu berkata "bagus semua" demi mendorong transaksi cepat. Akibatnya, tingkat retur akibat salah ukuran dan potongan yang kurang pas justru membebani ongkos kirim toko.',
          },
          {
            type: 'p',
            text: 'Talaka menghadirkan **Kak Tala** (`DEFAULT_BOT_NAME` di `src/config/botPrompt.js`), asisten berperspektif ganda: **Customer Service** yang akurat terhadap stok live dan ongkos kirim, sekaligus **Teman Gaya** yang menerapkan prinsip *kejujuran suportif*—berani memberi catatan jujur soal potongan, panjang pakaian, atau proporsi tubuh tanpa merendahkan pelanggan, serta selalu menawarkan alternatif yang lebih pas.',
          },
          {
            type: 'callout',
            variant: 'tip',
            title: 'Single Source of Truth',
            text: 'Etalase web, rekomendasi AI di chat, Bot Telegram, dan Webhook WhatsApp membaca sumber data stok yang sama (`products` di Supabase dengan fallback otomatis ke `src/data/talakaCatalog.js`). Tidak ada selisih info stok antar channel.',
          },
        ],
      },
      {
        id: 'arsitektur-tingkat-tinggi',
        title: 'Arsitektur Ekosistem Talaka',
        blocks: [
          {
            type: 'p',
            text: 'Aplikasi dibangun menggunakan **React 19 + Vite + Tailwind CSS v4** di sisi frontend, dan **Vercel Serverless Functions** (`/api/*`) + **Supabase PostgreSQL** di sisi backend.',
          },
          {
            type: 'diagram',
            title: 'Alur Data & Layanan Utama Talaka',
            nodes: [
              {
                label: 'Storefront & Studio Chat',
                sub: 'React 19 · Three.js 3D · GSAP',
                tone: 'light',
              },
              {
                label: 'Catalog RAG & Prompt',
                sub: 'catalogRag.js · botPrompt.js',
                tone: 'accent',
              },
              {
                label: 'Multimodal AI Providers',
                sub: 'DeepSeek · Gemini · Deepgram',
                tone: 'dark',
              },
              {
                label: 'Commerce & Omnichannel',
                sub: 'Supabase · Midtrans · TG/WA · Apify',
                tone: 'light',
              },
            ],
          },
          {
            type: 'cards',
            items: [
              {
                title: 'Kejujuran Suportif Adaptif',
                desc: 'Tiga mode nada (`lembut`, `seimbang`, `terus-terang`) plus mode `auto` yang membaca emosi serta gaya bahasa pelanggan.',
                targetPage: 'system-prompt-rag',
              },
              {
                title: '3D Showcase & Virtual Try-On',
                desc: 'Putar model `.glb` 360° dengan Three.js dan uji kecocokan foto tubuh + outfit via Gemini Vision/Image.',
                targetPage: 'showcase-3d',
              },
              {
                title: 'Direct Multi-Item Checkout',
                desc: 'Kak Tala merender kartu checkout interaktif langsung di dalam gelembung chat, lengkap dengan Midtrans Snap & COD.',
                targetPage: 'chat-checkout',
              },
              {
                title: 'Omnichannel & Trend Radar',
                desc: 'Terhubung ke Telegram & WhatsApp (Fonnte), serta menganalisis tren viral TikTok/IG lewat Apify & Cron 3 harian.',
                targetPage: 'trend-radar-cron',
              },
            ],
          },
        ],
      },
      {
        id: 'rute-aplikasi',
        title: 'Peta Rute Aplikasi Web',
        blocks: [
          {
            type: 'p',
            text: 'Routing di `src/App.jsx` menggunakan History API (`window.history.pushState`) yang didukung oleh rewrite aturan SPA di `vercel.json`. Berikut seluruh rute yang tersedia:',
          },
          {
            type: 'table',
            headers: ['Rute URL', 'Komponen Utama', 'Kegunaan'],
            rows: [
              ['`/`', '`LandingPage`', 'Etalase utama, 3D showcase, katalog live, dan navigasi ke fitur AI.'],
              ['`/chat`', 'Live CS Agent Workspace', 'Halaman khusus ruang obrolan Kak Tala AI, Voice Call, Try-On, dan checkout langsung.'],
              ['`/docs`', '`DocsPage`', 'Portal dokumentasi produk & teknis khusus Talaka.'],
              ['`/presentasi`', '`PresentationPage`', 'Deck presentasi interaktif 5 slide (navigasi keyboard `←` / `→`).'],
              ['`/promo`', '`PromoVideoPage`', 'Halaman video promosi interaktif Talaka.'],
              ['`/login`', '`LoginPage`', 'Halaman autentikasi username/password maupun Google OAuth (`signInWithOAuthProvider`).'],
              ['`/admin`', '`AdminDashboardPage`', 'Dashboard admin: metrik, pesanan, stok live, Analisis AI, dan Bot Omnichannel.'],
            ],
          },
        ],
      },
    ],
  },

  'catatan-rilis': {
    id: 'catatan-rilis',
    groupId: 'prologue',
    title: 'Catatan Rilis & Roadmap',
    subtitle:
      'Evolusi pengembangan Talaka dari MVP Web Store & AI Stylist menuju arsitektur Omnichannel dan MCP Trend Hunter.',
    badge: 'ROADMAP',
    readTime: '3 mnt baca',
    sections: [
      {
        id: 'fase-pengembangan',
        title: '3 Fase Pengembangan Talaka',
        blocks: [
          {
            type: 'steps',
            items: [
              {
                title: 'Fase 1 — Web Store & Kak Tala AI (Live MVP)',
                desc: 'Konsultasi gaya jujur suportif, kalkulator ukuran TB/BB, katalog sinkron stok live, 3D Showcase Three.js, Virtual Try-On Gemini, Voice Call Deepgram, dan Lookbook PDF.',
              },
              {
                title: 'Fase 2 — Omnichannel & Pembayaran (Live Serverless)',
                desc: 'Webhook Telegram (`/api/telegram-webhook`), bot lokal long-polling (`npm run bot`), WhatsApp Fonnte (`/api/whatsapp-webhook`), checkout multi-item di chat, serta integrasi Midtrans Snap (`/api/midtrans-token`).',
              },
              {
                title: 'Fase 3 — Trend Hunter & AI Analytics (Aktif via Apify + Cron)',
                desc: 'Scraping tren TikTok, Instagram, X, & Threads via `/api/sync-trends`, laporan strategi otomatis 3 harian lewat Vercel Cron (`/api/cron-analysis`), serta pengiriman digest ke admin Telegram/WhatsApp.',
              },
            ],
          },
        ],
      },
      {
        id: 'batasan-guest',
        title: 'Kebijakan Akses Tamu vs Login',
        blocks: [
          {
            type: 'p',
            text: 'Pengunjung tanpa login tetap dapat mencoba studio chat Kak Tala hingga `GUEST_CHAT_LIMIT = 3` pesan (tersimpan di `localStorage` key `talaka_guest_chat_count_v1`). Setelah batas tercapai, sistem menampilkan modal ajakan masuk ke `/login`.',
          },
          {
            type: 'callout',
            variant: 'note',
            title: 'Akses Dashboard Admin',
            text: 'Rute `/admin` dan kontrol edit stok langsung pada katalog hanya terbuka untuk akun dengan `currentUser.role === "admin"`.',
          },
        ],
      },
    ],
  },

  instalasi: {
    id: 'instalasi',
    groupId: 'getting-started',
    title: 'Instalasi & Setup Lokal',
    subtitle:
      'Jalankan Talaka secara lokal dalam hitungan menit lengkap dengan proxy API Netra dan emulator serverless lokal di Vite.',
    badge: 'GETTING STARTED',
    readTime: '4 mnt baca',
    sections: [
      {
        id: 'prasyarat',
        title: 'Prasyarat Sistem',
        blocks: [
          {
            type: 'p',
            text: 'Pastikan lingkungan pengembangan Anda memenuhi spesifikasi berikut sebelum menginstal dependensi Talaka:',
          },
          {
            type: 'table',
            headers: ['Komponen', 'Versi / Spesifikasi', 'Catatan'],
            rows: [
              ['Node.js', 'v20+ (disarankan LTS)', 'Dibutuhkan oleh Vite 8, ES Modules, dan native `fetch` / `FormData` pada script bot.'],
              ['Package Manager', '`npm`', 'Proyek menggunakan `package-lock.json` dengan `"type": "module"`.'],
              ['Browser Modern', 'Chrome / Edge / Firefox / Safari', 'WebGL diperlukan untuk merender 3D Showcase Three.js.'],
            ],
          },
        ],
      },
      {
        id: 'langkah-instalasi',
        title: 'Menjalankan Server Pengembangan',
        blocks: [
          {
            type: 'p',
            text: 'Clone repositori, instal dependensi, salin konfigurasi `.env`, lalu jalankan Vite dev server:',
          },
          {
            type: 'code',
            filename: 'Terminal',
            language: 'bash',
            code: `npm install\nnpm run dev`,
          },
          {
            type: 'p',
            text: 'Secara otomatis, `vite.config.js` memuat dua middleware penting di mode development:',
          },
          {
            type: 'steps',
            items: [
              {
                title: 'Netra API Proxy (`/api/netra`)',
                desc: 'Meneruskan permintaan dari `/api/netra/*` menuju `https://api.netra.sh/*` untuk menghindari kendala CORS di browser.',
              },
              {
                title: 'Local Backend API Plugin (`createLocalBackendApiPlugin`)',
                desc: 'Menjalankan handler serverless `/api/sync-trends`, `/api/notify-order`, `/api/cron-analysis`, dan `/api/midtrans-token` langsung di server Vite lokal sambil menyuntikkan variabel `.env` ke `process.env`.',
              },
            ],
          },
        ],
      },
      {
        id: 'daftar-perintah-npm',
        title: 'Perintah NPM yang Tersedia',
        blocks: [
          {
            type: 'codeTabs',
            tabs: [
              {
                label: 'Dev & Build',
                language: 'bash',
                code: `# Jalankan Vite dev server + local /api/* middleware\nnpm run dev\n\n# Build produksi ke folder dist/\nnpm run build\n\n# Preview hasil build produksi\nnpm run preview`,
              },
              {
                label: 'Lint & Bot',
                language: 'bash',
                code: `# Jalankan static linter super cepat (Oxlint)\nnpm run lint\n\n# Jalankan Bot Telegram mode long-polling lokal\nnpm run bot`,
              },
            ],
          },
          {
            type: 'callout',
            variant: 'tip',
            title: 'Upload Gambar ke Supabase Storage',
            text: 'Tersedia pula skrip utilitas `scripts/upload-images-to-supabase.js` untuk menyinkronkan aset gambar produk lokal ke bucket Supabase.',
          },
        ],
      },
    ],
  },

  'konfigurasi-env': {
    id: 'konfigurasi-env',
    groupId: 'getting-started',
    title: 'Konfigurasi Environment',
    subtitle:
      'Daftar lengkap variabel lingkungan (.env) untuk sisi klien (Vite) dan backend serverless (Vercel / Node.js).',
    badge: 'CONFIGURATION',
    readTime: '5 mnt baca',
    sections: [
      {
        id: 'env-frontend',
        title: 'Variabel Klien (Prefix VITE_)',
        blocks: [
          {
            type: 'p',
            text: 'Variabel dengan prefix `VITE_` dibaca oleh Vite melalui `import.meta.env` dan digunakan oleh service di folder `src/services/`.',
          },
          {
            type: 'table',
            headers: ['Nama Variabel', 'Service Pengguna', 'Fungsi'],
            rows: [
              ['`VITE_DEEPSEEK_API_KEY`', '`src/services/deepseek.js`', 'API key DeepSeek (`api.deepseek.com`) atau token Netra (`sk_live_...`).'],
              ['`VITE_GEMINI_API_KEY`', '`src/services/gemini.js`', 'API key Google Gemini untuk Virtual Try-On & Visual Photo Search.'],
              ['`VITE_DEEPGRAM_API_KEY`', '`src/services/deepgram.js`', 'API key Deepgram untuk Speech-to-Text (`nova-2`) dan TTS (`flux-dewi-id`).'],
              ['`VITE_SUPABASE_URL`', '`src/services/supabase.js`', 'URL project Supabase untuk produk live, order, chat, dan tren.'],
              ['`VITE_SUPABASE_ANON_KEY`', '`src/services/supabase.js`', 'Public anon key Supabase untuk query sisi klien.'],
              ['`VITE_MIDTRANS_CLIENT_KEY`', '`src/services/midtrans.js`', 'Client key Midtrans untuk memuat `snap.js` di browser.'],
              ['`VITE_MIDTRANS_IS_PRODUCTION`', '`src/services/midtrans.js`', 'Set `"true"` untuk endpoint produksi Midtrans; default Sandbox.'],
            ],
          },
        ],
      },
      {
        id: 'env-backend',
        title: 'Variabel Backend & Serverless',
        blocks: [
          {
            type: 'p',
            text: 'Variabel server dibaca oleh `getServerConfig()` di `api/_lib/talakaServer.js` dan tidak pernah diekspos ke bundle browser.',
          },
          {
            type: 'table',
            headers: ['Nama Variabel', 'Endpoint Terkait', 'Keterangan'],
            rows: [
              ['`DEEPSEEK_API_KEY`', 'Bot & `/api/cron-analysis`', 'Fallback otomatis ke `VITE_DEEPSEEK_API_KEY` jika belum diset.'],
              ['`SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY`', 'Semua `/api/*`', 'Akses REST Supabase server-side (fallback ke `SUPABASE_ANON_KEY`).'],
              ['`MIDTRANS_SERVER_KEY`', '`/api/midtrans-token`', 'Server key rahasia untuk generate token transaksi Snap.'],
              ['`MIDTRANS_IS_PRODUCTION`', '`/api/midtrans-token`', '`"true"` mengarah ke `app.midtrans.com`, selain itu `app.sandbox.midtrans.com`.'],
              ['`TELEGRAM_BOT_TOKEN`', '`/api/telegram-webhook`, `npm run bot`', 'Token bot dari @BotFather Telegram.'],
              ['`TELEGRAM_ADMIN_CHAT_ID`', '`/api/notify-order`, `/api/cron-analysis`', 'Chat ID admin untuk menerima alert pesanan baru & laporan 3 harian.'],
              ['`FONNTE_TOKEN`', '`/api/whatsapp-webhook`, `/api/notify-order`', 'Token API Fonnte untuk kirim/terima pesan WhatsApp.'],
              ['`WHATSAPP_ADMIN_PHONE`', '`/api/notify-order`, `/api/cron-analysis`', 'Nomor WA admin penerima notifikasi.'],
              ['`APIFY_API_TOKEN`', '`/api/sync-trends`', 'Token Apify untuk menjalankan actor scraper TikTok/Instagram/X/Threads.'],
            ],
          },
          {
            type: 'callout',
            variant: 'security',
            title: 'Keamanan Kunci Rahasia',
            text: 'Jangan pernah menambahkan prefix `VITE_` pada `MIDTRANS_SERVER_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `TELEGRAM_BOT_TOKEN`, `FONNTE_TOKEN`, atau `APIFY_API_TOKEN`. Variabel berawalan `VITE_` akan ikut ter-bundle ke JavaScript publik.',
          },
        ],
      },
    ],
  },

  'arsitektur-direktori': {
    id: 'arsitektur-direktori',
    groupId: 'getting-started',
    title: 'Struktur Direktori',
    subtitle:
      'Pemetaan folder utama kode sumber Talaka agar tim pengembang cepat menemukan lokasi komponen, layanan AI, dan API.',
    badge: 'ARCHITECTURE',
    readTime: '3 mnt baca',
    sections: [
      {
        id: 'pohon-direktori',
        title: 'Tata Letak Repositori',
        blocks: [
          {
            type: 'code',
            filename: 'Struktur Proyek Talaka',
            language: 'text',
            code: `Talaka/
├── api/                        # Serverless endpoints (Vercel & Vite local middleware)
│   ├── _lib/
│   │   ├── talakaServer.js     # Helper config, Supabase REST, LLM, Telegram & Fonnte
│   │   └── telegramBot.js      # Logika command (/start, /reset, /status) & auto-photo
│   ├── cron-analysis.js        # Cron 3 harian: ringkasan AI + notif ke admin
│   ├── midtrans-token.js       # Generator Snap token Midtrans
│   ├── netra-chat.js           # Proxy streaming ke api.netra.sh
│   ├── notify-order.js         # Dispatcher notif order ke Telegram & WhatsApp
│   ├── sync-trends.js          # Eksekusi actor Apify & normalisasi tren
│   ├── telegram-webhook.js     # Webhook Telegram Bot
│   └── whatsapp-webhook.js     # Webhook WhatsApp Fonnte
├── public/
│   ├── images/                 # Foto produk katalog
│   └── models/                 # Aset 3D GLB (shoe.glb, jacket.glb, pants.glb)
├── scripts/
│   ├── telegram-local.js       # Runner bot Telegram long-polling lokal
│   └── upload-images-to-supabase.js
├── src/
│   ├── assets/                 # Logo SVG & animasi ekspresi/telepon Kak Tala
│   ├── components/             # UI Storefront, 3D Showcase, Chat, Admin, & DocsPage
│   ├── config/
│   │   └── botPrompt.js        # System prompt Kak Tala & parser checkout
│   ├── data/
│   │   ├── talakaCatalog.js    # Master katalog, color swatches, size chart, FAQ
│   │   └── talakaDocs.js       # Sumber konten dokumentasi produk Talaka
│   ├── lib/
│   │   ├── catalogRag.js       # Retrieval katalog, ekspansi sinonim & filter budget
│   │   └── sizeProfile.js      # Kalkulator ukuran TB/BB & penyimpanan profil fit
│   ├── services/               # Klien API: DeepSeek, Gemini, Deepgram, Midtrans, Supabase, PDF
│   ├── App.jsx                 # Root state, SPA routing, dan Live CS Agent Workspace
│   └── index.css               # Tailwind v4 tokens, animasi, & styling dokumentasi
└── supabase/
    └── schema.sql              # DDL lengkap 9 tabel PostgreSQL + RLS/policies`,
          },
        ],
      },
    ],
  },

  'katalog-stok': {
    id: 'katalog-stok',
    groupId: 'storefront',
    title: 'Katalog & Single Source of Truth',
    subtitle:
      'Bagaimana Talaka menyinkronkan data produk, warna, ukuran, dan stok secara real-time antara etalase web dan otak AI.',
    badge: 'CATALOG',
    readTime: '4 mnt baca',
    sections: [
      {
        id: 'skema-produk',
        title: 'Anatomi Objek Produk',
        blocks: [
          {
            type: 'p',
            text: 'Setiap produk di `src/data/talakaCatalog.js` (dan tabel `products` Supabase) menyimpan metadata fashion terstruktur sehingga Kak Tala bisa memberi saran gaya sekaligus mengecek stok per warna dan ukuran.',
          },
          {
            type: 'code',
            filename: 'src/data/talakaCatalog.js',
            language: 'javascript',
            code: `{
  sku: 'SNK-006',
  name: 'Talaka Aurora Mocca Runner',
  category: 'Sepatu',
  badge: 'Best Seller',
  image: '/images/sneaker-mocca.jpg',
  price: 549000,
  priceFormatted: 'Rp549.000',
  material: 'Breathable mesh & premium suede overlay, outsole EVA empuk',
  fit: 'True to Size (Unisex)',
  colors: ['Mocca', 'Espresso'],
  sizes: {
    Mocca: { 39: 4, 40: 6, 41: 2, 42: 5, 43: 0, 44: 3 },
    Espresso: { 39: 2, 40: 4, 41: 5, 42: 1, 43: 3, 44: 0 },
  },
  pairWith: 'Celana Kulot High-Waist (CLN-002) Krem atau Kemeja Linen Talaka (KMJ-001)',
  proportionTip: 'Sol tebal 3.5 cm membantu memberi ilusi kaki lebih jenjang tanpa terasa berat.',
  honestNote: 'Untuk tipe kaki yang sangat lebar (wide feet), sebaiknya naik 1 ukuran agar bagian depan tetap lega.'
}`,
          },
        ],
      },
      {
        id: 'aturan-tampil-stok',
        title: 'Masking Status Stok untuk Pelanggan',
        blocks: [
          {
            type: 'p',
            text: 'Secara default (`showExactStock = false` di `src/App.jsx` dan `fetchCatalogSummaryText()` di server), angka stok persis di gudang **tidak dibocorkan** ke pelanggan. Sistem memetakan jumlah stok menjadi tiga status ramah:',
          },
          {
            type: 'table',
            headers: ['Jumlah Stok', 'Label Status AI & Web', 'Perilaku Rekomendasi'],
            rows: [
              ['`<= 0`', '`Habis`', 'AI dilarang mengonfirmasi ready; wajib tawarkan warna/ukuran lain atau SKU alternatif.'],
              ['`1 – 3`', '`Stok tinggal sedikit`', 'AI memberi sinyal urgensi halus tanpa menyebut angka eksak.'],
              ['`> 3`', '`Tersedia` / `Ready`', 'AI langsung dapat menyiapkan kartu checkout jika pelanggan berminat.'],
            ],
          },
          {
            type: 'callout',
            variant: 'note',
            title: 'Sinkronisasi Lokal & Cloud',
            text: 'Saat pertama dimuat, `App.jsx` membaca `localStorage` (`talaka_live_products_v8`) dan melakukan fetch ke Supabase (`fetchLiveProducts()`). Path gambar selalu disinkronkan dengan katalog master agar pembaruan aset gambar langsung aktif.',
          },
        ],
      },
    ],
  },

  'showcase-3d': {
    id: 'showcase-3d',
    groupId: 'storefront',
    title: '3D Product Showcase (Three.js)',
    subtitle:
      'Etalase interaktif 360° berbasis WebGL menggunakan Three.js GLTFLoader, RoomEnvironment, dan transisi orbit GSAP.',
    badge: '3D WEBGL',
    readTime: '3 mnt baca',
    sections: [
      {
        id: 'model-3d-tersedia',
        title: 'Model GLB & Pencahayaan Studio',
        blocks: [
          {
            type: 'p',
            text: 'Komponen `src/components/ShoeShowcase.jsx` merender tiga model 3D berformat `.glb` langsung di hero section halaman depan menggunakan `GLTFLoader` dan `RoomEnvironment` (PMREMGenerator) untuk pantulan material PBR yang realistis.',
          },
          {
            type: 'table',
            headers: ['ID Slot', 'Judul Showcase', 'File Model', 'Karakteristik'],
            rows: [
              ['`shoe`', 'Talaka Runner 3D', '`/models/shoe.glb`', 'Sepatu streetwear dengan dukungan ganti varian warna/material langsung (`applyShoeVariant`).'],
              ['`jacket`', 'Talaka Studio Jacket 3D', '`/models/jacket.glb`', 'Outerwear berstruktur dengan detail hardware metalik.'],
              ['`pants`', 'Talaka Relaxed Denim 3D', '`/models/pants.glb`', 'Celana relaxed fit dengan siluet drape dinamis.'],
            ],
          },
        ],
      },
      {
        id: 'interaksi-orbit',
        title: 'Mekanisme Carousel Orbit & Drag',
        blocks: [
          {
            type: 'p',
            text: 'Fungsi `getRelativeSlot(index, activeIndex, total)` memetakan posisi tiga objek menjadi slot `0` (tengah depan aktif), `-1` (kiri belakang), dan `+1` (kanan belakang). Ketika pengguna mengganti item, GSAP menganimasikan rotasi dan skala ketiga model secara bersamaan tanpa reload scene.',
          },
          {
            type: 'callout',
            variant: 'tip',
            title: 'Integrasi Langsung ke Chat',
            text: 'Pengunjung dapat memutar model 360° dengan pointer drag lalu menekan tombol prompt cepat di bawah canvas untuk langsung menanyakan detail produk tersebut kepada Kak Tala.',
          },
        ],
      },
    ],
  },

  'panduan-ukuran': {
    id: 'panduan-ukuran',
    groupId: 'storefront',
    title: 'Size Profile & Kalkulator TB/BB',
    subtitle:
      'Menghilangkan tebak-tebakan ukuran pakaian melalui validasi TB/BB, preferensi fit pribadi, dan pencocokan stok otomatis.',
    badge: 'SIZING ENGINE',
    readTime: '4 mnt baca',
    sections: [
      {
        id: 'validasi-rentang',
        title: 'Validasi Input & Rumus Skor Ukuran',
        blocks: [
          {
            type: 'p',
            text: 'Untuk mencegah saran ukuran yang ngawur akibat typo pelanggan, Kak Tala memvalidasi rentang wajar **Tinggi Badan (`100–220 cm`)** dan **Berat Badan (`25–200 kg`)**. Input di luar rentang akan ditolak secara sopan untuk dikonfirmasi ulang.',
          },
          {
            type: 'p',
            text: 'Di sisi UI (`src/lib/sizeProfile.js`), `computeBaseApparelSize(profile)` menghitung skor gabungan menggunakan pembobotan berat dan tinggi badan, lalu menggeser indeks ukuran sesuai preferensi fit:',
          },
          {
            type: 'code',
            filename: 'src/lib/sizeProfile.js',
            language: 'javascript',
            code: `// Skor ukuran dasar ketika TB & BB tersedia
const score = w * 0.72 + (h - 100) * 0.28;

// Pemetaan skor ke tangga ukuran ['XS', 'S', 'M', 'L', 'XL', 'XXL']
if (score < 48) idx = 0;      // XS
else if (score < 56) idx = 1; // S
else if (score < 66) idx = 2; // M
else if (score < 76) idx = 3; // L
else if (score < 88) idx = 4; // XL
else idx = 5;                 // XXL

// Penyesuaian preferensi fit
if (profile.fitPreference === 'oversize') idx += 1;
else if (profile.fitPreference === 'slim') idx -= 1;`,
          },
        ],
      },
      {
        id: 'profil-tersimpan',
        title: 'Penyimpanan Size Profile Pengguna',
        blocks: [
          {
            type: 'p',
            text: 'Pengguna dapat menyimpan tinggi badan, berat badan, preferensi fit (`slim`, `regular`, `oversize`), dan ukuran sepatu (`37`–`45`) lewat `SizeProfileModal.jsx`. Data disimpan di `localStorage` dengan kunci `talaka_size_profile_v1_<username>` dan disuntikkan ke konteks percakapan AI via `buildSizeProfileContext()` serta dipakai otomatis oleh `OutfitBuilderModal`.',
          },
        ],
      },
    ],
  },

  'outfit-builder': {
    id: 'outfit-builder',
    groupId: 'storefront',
    title: 'Outfit Builder & Lookbook PDF',
    subtitle:
      'Penyusun paket Mix & Match otomatis dengan diskon bundling 10% serta pembaca/pengekspor Lookbook PDF langsung di browser.',
    badge: 'STYLING TOOLS',
    readTime: '4 mnt baca',
    sections: [
      {
        id: 'outfit-builder-bundle',
        title: 'Outfit Builder (Bundling Diskon 10%)',
        blocks: [
          {
            type: 'p',
            text: '`src/components/OutfitBuilderModal.jsx` memilihkan pasangan item komplementer secara otomatis dari produk yang sedang dilihat pengguna menggunakan `getComplementaryCategories()` dan SKU referensi pada field `pairWith`.',
          },
          {
            type: 'table',
            headers: ['Kategori Produk Utama', 'Kategori Pasangan Otomatis', 'Diskon Bundle'],
            rows: [
              ['`Sepatu`', '`Atasan` + `Bawahan`', '`10%` (`BUNDLE_DISCOUNT_RATE = 0.1`)'],
              ['`Atasan`', '`Bawahan` + `Sepatu`', '`10%`'],
              ['`Bawahan`', '`Atasan` + `Sepatu`', '`10%`'],
              ['`Outerwear`', '`Atasan` + `Bawahan` + `Sepatu`', '`10%`'],
              ['`Dress` / `Muslim`', '`Sepatu` + `Aksesoris`', '`10%`'],
            ],
          },
          {
            type: 'p',
            text: 'Ukuran setiap item otomatis disesuaikan lewat `recommendSizeForProduct()` jika pengguna sudah mengisi Size Profile.',
          },
        ],
      },
      {
        id: 'fitur-pdf',
        title: 'Ekstraksi PDF Acara & Ekspor Lookbook',
        blocks: [
          {
            type: 'p',
            text: 'Layanan `src/services/pdfService.js` menangani dua alur dokumen PDF tanpa mengirim file mentah ke server eksternal:',
          },
          {
            type: 'steps',
            items: [
              {
                title: 'Ekstrak Teks PDF (`extractTextFromPdfFile`)',
                desc: 'Menggunakan `pdfjs-dist` untuk membaca undangan kerja, itinerary trip multi-hari, atau dresscode acara (maksimal `15 MB` dan `24.000` karakter teks). Hasil teks dikirim ke Kak Tala untuk menyusun rekomendasi outfit per hari/sesi.',
              },
              {
                title: 'Ekspor Lookbook PDF (`exportLookbookPdf`)',
                desc: 'Menggunakan `jspdf` untuk merender ringkasan saran gaya Kak Tala lengkap dengan kartu produk dan foto item yang disebutkan (`findMentionedProducts`).',
              },
            ],
          },
        ],
      },
    ],
  },

  'system-prompt-rag': {
    id: 'system-prompt-rag',
    groupId: 'ai-engine',
    title: 'Persona Kak Tala & Catalog RAG',
    subtitle:
      'Bagaimana system prompt terstruktur dan mesin pencari katalog ringan memastikan jawaban AI akurat, hemat token, dan bebas halusinasi.',
    badge: 'AI CORE',
    readTime: '5 mnt baca',
    sections: [
      {
        id: 'kejujuran-suportif',
        title: 'Mode Nada & Kejujuran Suportif',
        blocks: [
          {
            type: 'p',
            text: 'Fungsi `buildSystemPrompt()` di `src/config/botPrompt.js` mendukung tiga level kejujuran (`HONESTY_OPTIONS`) dan satu mode adaptif default (`DEFAULT_HONESTY_LEVEL = "auto"`):',
          },
          {
            type: 'table',
            headers: ['Nilai `honestyLevel`', 'Label', 'Gaya Bahasa Kak Tala'],
            rows: [
              ['`auto` (Default)', 'Auto-Adaptive', 'Mendeteksi pesan user: ragu/minder -> lembut; santai/gaul ("gue-lo") -> terus terang sopan; normal -> seimbang.'],
              ['`lembut`', 'Lembut & Halus', 'Menenangkan dan sangat berhati-hati sebelum menyarankan alternatif potongan.'],
              ['`seimbang`', 'Seimbang (PRD)', 'Hangat, jelas, langsung pada alasan proporsi + rekomendasi pengganti.'],
              ['`terus-terang`', 'Terus Terang tapi Sopan', 'Blak-blakan suportif layaknya sahabat fashion, fokus ke pakaian (bukan tubuh).'],
            ],
          },
          {
            type: 'callout',
            variant: 'warning',
            title: 'Guardrail Etika & Privasi',
            text: 'Kak Tala dilarang keras menyebut tubuh pelanggan sebagai "masalah/kekurangan", memberi saran diet, meminta OTP/PIN/kartu kredit, atau membocorkan harga modal dan topik non-fashion (politik, medis).',
          },
        ],
      },
      {
        id: 'catalog-rag',
        title: 'Cara Kerja Catalog RAG (`catalogRag.js`)',
        blocks: [
          {
            type: 'p',
            text: 'Daripada mengirim seluruh dokumen besar tanpa filter, `src/lib/catalogRag.js` melakukan ekspansi sinonim (`SYNONYM_GROUPS`, misalnya `"ngampus"` -> `["kampus", "kuliah", "kerja", ...]`), mengekstrak kode SKU (`/[A-Z]{2,4}-\\d{2,4}/g`), dan mendeteksi batas budget pelanggan (misal `"di bawah 300rb"`).',
          },
          {
            type: 'code',
            filename: 'src/lib/catalogRag.js',
            language: 'javascript',
            code: `// Contoh scoring relevansi di searchCatalogProducts()
if (skus.includes(skuUpper)) score += 100;       // Cocok SKU eksplisit di pesan
if (contextSkus.has(skuUpper)) score += 30;  // Masih relevan dari riwayat chat/halaman aktif
// Token match pada nama (+14), kategori (+10), atau material/style/occasions (+4)
// Penalti -40 jika harga melebihi maxPrice yang diminta pelanggan`,
          },
        ],
      },
    ],
  },

  'deepseek-streaming': {
    id: 'deepseek-streaming',
    groupId: 'ai-engine',
    title: 'DeepSeek & Netra Streaming',
    subtitle:
      'Routing endpoint cerdas antara DeepSeek resmi dan Netra API dengan streaming token real-time (SSE) ke UI chat.',
    badge: 'LLM TRANSPORT',
    readTime: '4 mnt baca',
    sections: [
      {
        id: 'routing-endpoint',
        title: 'Resolusi Endpoint Otomatis',
        blocks: [
          {
            type: 'p',
            text: 'Model default yang dikonfigurasi adalah `deepseek/deepseek-v4.1-flash` (`DEFAULT_MODEL` di `src/config/botPrompt.js`), dengan batas konteks `MAX_CONTEXT_CHARS = 150000` dan jendela memori percakapan `MAX_HISTORY_MESSAGES = 12` pesan terakhir.',
          },
          {
            type: 'p',
            text: 'Di `src/services/deepseek.js`, fungsi `resolveApiEndpoint(apiKey, model)` otomatis menentukan jalur request:',
          },
          {
            type: 'table',
            headers: ['Kondisi Kunci / Model', 'Lingkungan', 'Target Endpoint'],
            rows: [
              ['Key berawalan `sk_live_` atau model mengandung `/`', 'Lokal (`localhost`)', '`/api/netra/v1/chat/completions` (via Vite proxy)'],
              ['Key berawalan `sk_live_` atau model mengandung `/`', 'Produksi (Vercel)', '`/api/netra-chat` (Serverless proxy `api/netra-chat.js`)'],
              ['Kunci standar DeepSeek (`sk-...`)', 'Lokal & Produksi', '`https://api.deepseek.com/chat/completions`'],
            ],
          },
        ],
      },
      {
        id: 'streaming-sse',
        title: 'Streaming SSE (`askDeepSeekStream`)',
        blocks: [
          {
            type: 'p',
            text: 'Baik `src/services/deepseek.js` maupun `api/netra-chat.js` meneruskan `text/event-stream` secara langsung menggunakan `ReadableStream` (`upstream.body.getReader()`) sehingga balasan Kak Tala muncul kata demi kata dengan latensi awal rendah.',
          },
        ],
      },
    ],
  },

  'virtual-tryon': {
    id: 'virtual-tryon',
    groupId: 'ai-engine',
    title: 'Virtual Try-On & Visual Search',
    subtitle:
      'Pipeline multimodal Google Gemini untuk mencoba outfit pada foto pelanggan serta mencari produk Talaka lewat unggahan gambar.',
    badge: 'GEMINI VISION',
    readTime: '4 mnt baca',
    sections: [
      {
        id: 'arsitektur-tryon',
        title: 'Virtual Try-On dengan Automatic Fallback',
        blocks: [
          {
            type: 'p',
            text: 'Fungsi `runVirtualTryOn({ bodyDataUrl, outfitDataUrl, note })` di `src/services/gemini.js` menggunakan dua model Gemini secara berjenjang:',
          },
          {
            type: 'steps',
            items: [
              {
                title: '1. Image Generation (`gemini-2.5-flash-image`)',
                desc: 'Menggabungkan foto tubuh pelanggan dan foto produk/baju untuk menghasilkan visualisasi try-on.',
              },
              {
                title: '2. Vision Fallback (`gemini-3-flash-preview`)',
                desc: 'Jika kuota image generation tidak tersedia (misalnya akun Free Tier), sistem otomatis melakukan fallback ke `analyzeTwoImagesWithVision()` yang menganalisis kecocokan potongan, bahu, warna kulit, dan proporsi dalam 3–5 kalimat suportif.',
              },
            ],
          },
        ],
      },
      {
        id: 'pencarian-foto',
        title: 'Visual Catalog Search (`searchCatalogByPhoto`)',
        blocks: [
          {
            type: 'p',
            text: 'Pelanggan juga dapat mengunggah foto inspirasi outfit ke kolom chat. `searchCatalogByPhoto` mengekstrak gaya, warna dominan, dan jenis pakaian lalu mencocokkannya dengan item paling mirip di katalog Talaka.',
          },
        ],
      },
    ],
  },

  'voice-call-ai': {
    id: 'voice-call-ai',
    groupId: 'ai-engine',
    title: 'Voice Call AI (Deepgram)',
    subtitle:
      'Simulasi panggilan suara real-time bersama Kak Tala lengkap dengan pengenalan suara Bahasa Indonesia, TTS, dan animasi ekspresi telepon.',
    badge: 'VOICE AI',
    readTime: '4 mnt baca',
    sections: [
      {
        id: 'pipeline-suara',
        title: 'Speech-to-Text & Text-to-Speech',
        blocks: [
          {
            type: 'p',
            text: 'Integrasi suara dikelola oleh `src/services/deepgram.js` dan antarmuka `src/components/VoiceCallModal.jsx`:',
          },
          {
            type: 'table',
            headers: ['Kemampuan', 'Endpoint & Model', 'Detail Implementasi'],
            rows: [
              ['Speech-to-Text (STT)', '`/v1/listen?model=nova-2&language=id`', 'Transkripsi rekaman mikrofon browser (`audio/webm`) dengan `smart_format=true` & `punctuate=true`.'],
              ['Text-to-Speech (TTS)', '`/v2/speak?model=flux-dewi-id`', 'Membersihkan tag `[TALAKA_CHECKOUT]`, markdown, dan URL lewat `cleanTextForSpeech()` (maks `950` karakter) sebelum disintesis ke MP3.'],
              ['Fallback Browser Speech', '`window.speechSynthesis`', 'Aktif otomatis via `speakIndonesianAuto()` apabila kuota/key Deepgram tidak tersedia.'],
            ],
          },
        ],
      },
      {
        id: 'state-ekspresi-telepon',
        title: 'State Machine Animasi Kak Tala',
        blocks: [
          {
            type: 'p',
            text: '`VoiceCallModal.jsx` memetakan 13 state panggilan (`connecting`, `greeting`, `listening`, `transcribing`, `thinking`, `speaking`, `happy`, `apologizing`, `confused`, `waiting`, `parting`, `muted`, `error`) ke aset GIF di `src/assets/telpon/` serta efek audio dering dari `src/services/callSound.js`. Deteksi silence `UTTERANCE_SILENCE_MS = 650` ms otomatis mengirim ucapan pengguna tanpa perlu menekan tombol kirim manual.',
          },
        ],
      },
    ],
  },

  'chat-checkout': {
    id: 'chat-checkout',
    groupId: 'commerce',
    title: 'Direct Chat Checkout & Ongkir',
    subtitle:
      'Cara Kak Tala memunculkan kartu checkout multi-item interaktif langsung di dalam percakapan beserta perhitungan tarif ongkir.',
    badge: 'COMMERCE',
    readTime: '5 mnt baca',
    sections: [
      {
        id: 'protokol-tag-checkout',
        title: 'Protokol Tag `[TALAKA_CHECKOUT]`',
        blocks: [
          {
            type: 'p',
            text: 'Saat pelanggan menyatakan ingin membeli 1 atau banyak produk sekaligus, system prompt menginstruksikan Kak Tala menyematkan payload JSON terstruktur di bagian paling akhir pesannya. `parseCheckoutDraftFromText()` di `src/config/botPrompt.js` mengekstrak tag tersebut dan merender `ChatCheckoutCard.jsx`.',
          },
          {
            type: 'code',
            filename: 'Format Output LLM -> ChatCheckoutCard',
            language: 'json',
            code: `[TALAKA_CHECKOUT]{
  "items": [
    { "sku": "KMJ-001", "color": "Putih", "size": "M", "qty": 1 },
    { "sku": "CLN-002", "color": "Krem", "size": "M", "qty": 1 }
  ],
  "customerName": "Rani",
  "customerPhone": "081234567890",
  "shippingAddress": "Jl. Pajajaran No. 12, Bogor",
  "paymentMethod": "COD"
}[/TALAKA_CHECKOUT]`,
          },
          {
            type: 'p',
            text: 'Pelanggan tetap dapat mengubah warna, ukuran, kuantitas, atau menghapus item langsung pada kartu checkout sebelum menekan **Konfirmasi Pesanan**.',
          },
        ],
      },
      {
        id: 'tarif-ongkir',
        title: 'Panduan Ongkir Resmi (Gudang Bogor)',
        blocks: [
          {
            type: 'p',
            text: 'Seluruh pengiriman berasal dari Gudang Talaka Bogor dengan promo **Gratis Ongkir hingga Rp25.000** untuk total belanja minimal **Rp350.000**:',
          },
          {
            type: 'table',
            headers: ['Zona Tujuan', 'Tarif Reguler', 'Estimasi Tiba'],
            rows: [
              ['Jabodetabek & Bogor', 'Rp9.000 – Rp12.000 (Same-Day Rp22.000–Rp35.000)', '1–2 hari kerja / hari sama'],
              ['Jawa Barat', 'Rp12.000 – Rp16.000', '1–3 hari kerja'],
              ['Jawa Tengah, DIY & Jawa Timur', 'Rp16.000 – Rp22.000', '2–3 hari kerja'],
              ['Bali & Sumatra', 'Rp24.000 – Rp35.000', '3–5 hari kerja'],
              ['Kalimantan & Sulawesi', 'Rp32.000 – Rp46.000', '4–6 hari kerja'],
              ['Maluku, NTT, NTB & Papua', 'Rp48.000 – Rp72.000', '5–8 hari kerja'],
            ],
          },
        ],
      },
    ],
  },

  'midtrans-snap': {
    id: 'midtrans-snap',
    groupId: 'commerce',
    title: 'Pembayaran Midtrans Snap',
    subtitle:
      'Integrasi pembayaran digital (QRIS, Virtual Account, E-Wallet, Kartu) melalui Midtrans Snap.js dan endpoint `/api/midtrans-token`.',
    badge: 'PAYMENTS',
    readTime: '4 mnt baca',
    sections: [
      {
        id: 'alur-snap',
        title: 'Alur Client & Server Midtrans',
        blocks: [
          {
            type: 'p',
            text: 'Saat metode pembayaran non-COD dipilih pada `ChatCheckoutCard.jsx`, `openMidtransPayment(order)` di `src/services/midtrans.js` menjalankan dua proses secara paralel (`Promise.all`): memuat skrip `snap.js` dari Midtrans CDN dan meminta Snap Token dari `POST /api/midtrans-token`.',
          },
          {
            type: 'code',
            filename: 'api/midtrans-token.js (Request & Response)',
            language: 'javascript',
            code: `// Request Body ke POST /api/midtrans-token
{
  "orderCode": "TLK-4821",
  "totalPrice": 549000,
  "customerName": "Rani",
  "customerPhone": "081234567890",
  "shippingAddress": "Bogor, Jawa Barat",
  "items": [
    { "sku": "SNK-006", "name": "Talaka Aurora Mocca Runner", "color": "Mocca", "size": "40", "qty": 1, "price": 549000 }
  ]
}

// Response 200 OK
{
  "ok": true,
  "token": "66e4fa55-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
  "redirectUrl": "https://app.sandbox.midtrans.com/snap/v2/vtweb/..."
}`,
          },
          {
            type: 'callout',
            variant: 'note',
            title: 'Validasi `item_details` & Webhook Notifikasi (`/api/midtrans-webhook`)',
            text: '`api/midtrans-token.js` membandingkan `itemsSum` dengan `grossAmount` agar transaksi tidak ditolak saat ada diskon. Sementara `api/midtrans-webhook.js` memverifikasi `signature_key` SHA-512 dari Midtrans, mencatat status ke `order_tracking_logs`, dan menandai pesanan lunas secara otomatis.',
          },
        ],
      },
    ],
  },

  'lacak-pesanan': {
    id: 'lacak-pesanan',
    groupId: 'commerce',
    title: 'Pelacakan Paket & Notifikasi',
    subtitle:
      'Lacak status pesanan secara real-time lewat kode `TLK-XXXX`, timeline log kurir, drawer Pesanan Saya, dan notifikasi omnichannel.',
    badge: 'FULFILLMENT',
    readTime: '3 mnt baca',
    sections: [
      {
        id: 'status-pesanan',
        title: 'Siklus Status & Tracking Logs',
        blocks: [
          {
            type: 'p',
            text: 'Setiap pesanan baru mendapat kode unik `TLK-XXXX`. Di `AdminDashboardPage.jsx`, admin dapat memperbarui progres status beserta kurir, nomor resi, dan lokasi terakhir:',
          },
          {
            type: 'table',
            headers: ['Status', 'Tahap (`step`)', 'Keterangan'],
            rows: [
              ['`diproses`', '1', 'Pesanan masuk dan menunggu verifikasi/pengemasan.'],
              ['`dikemas`', '2', 'Barang sedang disiapkan di Gudang Talaka Bogor.'],
              ['`dikirim`', '3', 'Paket diserahkan ke kurir dengan nomor resi aktif.'],
              ['`selesai`', '4', 'Paket telah diterima oleh pelanggan.'],
            ],
          },
          {
            type: 'p',
            text: 'Pelanggan bisa memantau status melalui `CustomerOrdersDrawer.jsx` (dengan badge unread notification), bertanya langsung di chat web (`lookupOrderByCodeOrTracking`), atau mengetik `/status TLK-1234` di Telegram dan WhatsApp.',
          },
        ],
      },
      {
        id: 'notifikasi-omnichannel',
        title: 'Dispatcher Notifikasi (`/api/notify-order`)',
        blocks: [
          {
            type: 'p',
            text: 'Fungsi `dispatchOmnichannelMessage()` di `src/services/omnichannel.js` memanggil `POST /api/notify-order` untuk mengirim pemberitahuan ke admin maupun pelanggan (mendeteksi nomor `08...`/`62...` untuk WhatsApp Fonnte dan chat ID numerik untuk Telegram).',
          },
        ],
      },
    ],
  },

  'telegram-bot': {
    id: 'telegram-bot',
    groupId: 'omnichannel',
    title: 'Bot Telegram (Webhook & Lokal)',
    subtitle:
      'Jalankan Kak Tala di Telegram menggunakan webhook Vercel atau skrip long-polling lokal lengkap dengan pengiriman foto produk otomatis.',
    badge: 'OMNICHANNEL',
    readTime: '4 mnt baca',
    sections: [
      {
        id: 'arsitektur-telegram',
        title: 'Mode Webhook vs Long-Polling Lokal',
        blocks: [
          {
            type: 'p',
            text: 'Inti logika balasan Telegram berada pada fungsi bersama `buildTelegramReply()` di `api/_lib/telegramBot.js`, sehingga perilaku bot di produksi (webhook) dan di laptop developer (long-polling) 100% identik.',
          },
          {
            type: 'codeTabs',
            tabs: [
              {
                label: 'Mode Lokal (npm run bot)',
                language: 'bash',
                code: `# Pastikan TELEGRAM_BOT_TOKEN & DEEPSEEK_API_KEY ada di .env\nnpm run bot\n\n# Runner scripts/telegram-local.js otomatis:\n# 1. Menghapus webhook lama (deleteWebhook)\n# 2. Melakukan long-polling getUpdates setiap saat\n# 3. Menyimpan riwayat chat per chatId hingga 8 turn`,
              },
              {
                label: 'Mode Produksi (Webhook)',
                language: 'bash',
                code: `# Daftarkan webhook Telegram ke deployment Vercel Anda:\ncurl "https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/setWebhook?url=https://domain-anda.vercel.app/api/telegram-webhook"`,
              },
            ],
          },
        ],
      },
      {
        id: 'command-dan-foto',
        title: 'Perintah Bot & Pengiriman Foto SKU',
        blocks: [
          {
            type: 'table',
            headers: ['Perintah / Trigger', 'Aksi Sistem'],
            rows: [
              ['`/start`', 'Menyapa pelanggan, mereset memori sesi, dan menampilkan daftar kemampuan Kak Tala.'],
              ['`/reset`', 'Membersihkan riwayat percakapan bot agar memulai konteks baru.'],
              ['`/status TLK-1234`', 'Memanggil `lookupOrderStatusMessage()` ke Supabase `orders` dan membalas posisi paket.'],
              ['Penyebutan SKU di balasan/pesan', '`resolveTelegramPhotos()` otomatis mengirim hingga 2–3 foto produk via `sendTelegramPhoto`.'],
            ],
          },
        ],
      },
    ],
  },

  'whatsapp-fonnte': {
    id: 'whatsapp-fonnte',
    groupId: 'omnichannel',
    title: 'Integrasi WhatsApp (Fonnte)',
    subtitle:
      'Menghubungkan Kak Tala ke WhatsApp bisnis menggunakan Fonnte Webhook tanpa server terpisah.',
    badge: 'OMNICHANNEL',
    readTime: '3 mnt baca',
    sections: [
      {
        id: 'alur-whatsapp',
        title: 'Endpoint Webhook WhatsApp',
        blocks: [
          {
            type: 'p',
            text: 'Endpoint `api/whatsapp-webhook.js` menerima payload POST dari Fonnte (`sender` / `from` dan `message` / `text`), mengecek apakah pesan merupakan perintah lacak pesanan (`/status`, `cek resi`, `lacak TLK-XXXX`), atau meneruskannya ke `askKakTalaServer()` dengan katalog live Supabase.',
          },
          {
            type: 'p',
            text: 'Setiap interaksi pengguna dan balasan Kak Tala langsung dicatat ke tabel `chat_messages` dengan `session_id: "whatsapp-<sender>"` dan `page_context: "whatsapp-bot"`, lalu dibalas lewat `sendWhatsAppFonnte()` (`https://api.fonnte.com/send`).',
          },
          {
            type: 'callout',
            variant: 'tip',
            title: 'Konfigurasi Cepat di Dashboard Admin',
            text: 'Buka `/admin` -> tab **Bot & Channel** (`AdminBotsTab.jsx`) untuk menyalin URL webhook siap pakai (`https://<origin>/api/whatsapp-webhook` dan `/api/telegram-webhook`) serta melihat log percakapan bot terbaru.',
          },
        ],
      },
    ],
  },

  'trend-radar-cron': {
    id: 'trend-radar-cron',
    groupId: 'omnichannel',
    title: 'Apify Trend Radar & Cron 3 Harian',
    subtitle:
      'Mengubah sinyal viral TikTok, Instagram, X, dan Threads menjadi insight restok dan rekomendasi promo otomatis.',
    badge: 'TREND AGENT',
    readTime: '4 mnt baca',
    sections: [
      {
        id: 'apify-actors',
        title: 'Katalog Actor Apify (`/api/sync-trends`)',
        blocks: [
          {
            type: 'p',
            text: 'Melalui tab **Analisis AI** di Dashboard Admin (`AdminAnalyticsTab.jsx`) dan `src/services/apifyTrends.js`, admin dapat memilih hashtag (mis. `ootdindonesia, fashionlokal, kemejalinen`) dan platform target untuk dijalankan oleh `/api/sync-trends`.',
          },
          {
            type: 'table',
            headers: ['Platform', 'Actor ID Apify', 'Output Utama'],
            rows: [
              ['TikTok Video', '`clockworks/tiktok-scraper`', 'Caption, views, likes, comments, dan URL video FYP.'],
              ['TikTok Komentar', '`clockworks/tiktok-comments-scraper`', 'Sentimen & pertanyaan netizen dari video terpopuler.'],
              ['Instagram Profile', '`apify/instagram-scraper`', 'Post dari akun Instagram target (`directUrls`).'],
              ['Instagram Hashtag', '`apify/instagram-hashtag-scraper`', 'Post terbaru berdasarkan hashtag fashion target.'],
              ['Threads', '`canadesk/threads`', 'Opini konsumen seputar sizing & brand lokal di Threads.'],
              ['X (Twitter)', '`apidojo/tweet-scraper`', 'Percakapan & rekomendasi outfit viral.'],
              ['Shopee Search', '`xtracto/shopee-search`', 'Riset produk terlaris, harga pasar, & keyword fashion di Shopee ID.'],
            ],
          },
        ],
      },
      {
        id: 'cron-3-harian',
        title: 'Otomasi Cron 3 Harian (`vercel.json`)',
        blocks: [
          {
            type: 'code',
            filename: 'vercel.json',
            language: 'json',
            code: `{
  "crons": [
    {
      "path": "/api/cron-analysis",
      "schedule": "0 2 */3 * *"
    }
  ]
}`,
          },
          {
            type: 'p',
            text: 'Setiap 3 hari pukul 02:00 UTC, `api/cron-analysis.js` menarik snapshot data `products`, `orders`, `chat_messages`, dan `social_trends` dari Supabase, meminta AI menghasilkan laporan JSON terstruktur, menyimpannya ke tabel `ai_reports`, lalu mengirimkan ringkasan (*digest*) otomatis ke Telegram (`TELEGRAM_ADMIN_CHAT_ID`) dan WhatsApp (`WHATSAPP_ADMIN_PHONE`).',
          },
        ],
      },
    ],
  },

  'skema-supabase': {
    id: 'skema-supabase',
    groupId: 'database-api',
    title: 'Skema Database Supabase',
    subtitle:
      'Struktur 9 tabel PostgreSQL di `supabase/schema.sql` yang menopang inventori, percakapan AI, pesanan, hingga laporan tren.',
    badge: 'DATABASE',
    readTime: '4 mnt baca',
    sections: [
      {
        id: 'daftar-tabel',
        title: '9 Tabel Utama Public Schema',
        blocks: [
          {
            type: 'table',
            headers: ['Nama Tabel', 'Peran di Ekosistem Talaka', 'Konsumen Utama'],
            rows: [
              ['`public.profiles`', 'Data akun pelanggan & peran admin (`role`).', '`LoginPage`, `App.jsx`'],
              ['`public.products`', 'Master produk, harga, warna, & map stok JSONB per ukuran.', 'Web Store, Kak Tala AI, Bot TG/WA'],
              ['`public.chat_messages`', 'Log percakapan lintas channel (`web`, `telegram-bot`, `whatsapp-bot`).', '`App.jsx`, `AdminBotsTab`, `cron-analysis`'],
              ['`public.handoff_tickets`', 'Tiket eskalasi ke admin manusia beserta ringkasan konteks.', '`App.jsx`, `AdminDashboardPage`'],
              ['`public.orders`', 'Header pesanan `TLK-XXXX`, item, total, metode bayar, status & resi.', '`ChatCheckoutCard`, `AdminDashboardPage`'],
              ['`public.order_tracking_logs`', 'Riwayat pembaruan posisi paket dan catatan kurir.', '`CustomerOrdersDrawer`, `AdminDashboardPage`'],
              ['`public.notifications`', 'Notifikasi status pesanan untuk pelanggan.', '`App.jsx`, `CustomerOrdersDrawer`'],
              ['`public.social_trends`', 'Hasil normalisasi tren sosmed dari Apify (engagement & insight).', '`sync-trends.js`, `AdminAnalyticsTab`'],
              ['`public.ai_reports`', 'Arsip laporan strategi AI 3 harian & manual.', '`cron-analysis.js`, `analyticsAi.js`'],
            ],
          },
        ],
      },
    ],
  },

  'referensi-api': {
    id: 'referensi-api',
    groupId: 'database-api',
    title: 'Referensi Serverless Endpoints',
    subtitle:
      'Ringkasan kontrak HTTP untuk seluruh fungsi serverless di direktori `api/`.',
    badge: 'API REFERENCE',
    readTime: '4 mnt baca',
    sections: [
      {
        id: 'daftar-endpoints',
        title: 'Daftar Endpoint `/api/*`',
        blocks: [
          {
            type: 'table',
            headers: ['Endpoint', 'Method', 'Payload / Kegunaan Utama'],
            rows: [
              ['`/api/netra-chat`', '`POST`', 'Meneruskan request chat completions (termasuk `stream: true` SSE) ke `api.netra.sh`.'],
              ['`/api/midtrans-token`', '`POST`', 'Menerima `orderCode`, `totalPrice`, `customerName`, `items`; mengembalikan `{ ok, token, redirectUrl }`.'],
              ['`/api/midtrans-webhook`', '`POST`', 'Menerima webhook Midtrans, memverifikasi `signature_key` SHA-512, dan memperbarui status bayar di Supabase.'],
              ['`/api/notify-order`', '`POST`', 'Mengirim `message` ke `telegramChatId` / `customerPhone` / admin melalui Telegram & Fonnte.'],
              ['`/api/sync-trends`', '`GET`, `POST`', 'Menjalankan actor Apify berdasarkan `hashtags`, `platforms`, `limitPerPlatform`, dan menyimpan ke `social_trends`.'],
              ['`/api/cron-analysis`', '`GET`, `POST`', 'Mengagregasi data toko + tren menjadi `ai_reports` dan mengirim digest ke admin.'],
              ['`/api/telegram-webhook`', '`GET`, `POST`', 'Menerima update webhook Bot Telegram dan membalas via `buildTelegramReply()`.'],
              ['`/api/whatsapp-webhook`', '`GET`, `POST`', 'Menerima webhook Fonnte WhatsApp, melayani lacak resi & chat Kak Tala.'],
            ],
          },
          {
            type: 'callout',
            variant: 'note',
            title: 'Health Check Endpoint Webhook',
            text: 'Endpoint `/api/telegram-webhook` dan `/api/whatsapp-webhook` mendukung request `GET` untuk memverifikasi bahwa layanan aktif sebelum Anda menempelkan URL ke BotFather atau Dashboard Fonnte.',
          },
        ],
      },
    ],
  },
};

export function getOrderedDocPages() {
  const ordered = [];
  for (const group of DOC_GROUPS) {
    for (const item of group.pages) {
      const full = DOC_PAGES[item.id];
      if (full) {
        ordered.push({ ...full, groupTitle: group.title });
      }
    }
  }
  return ordered;
}

export function resolveDocPageIdFromPath(pathname) {
  const cleaned = String(pathname || '')
    .replace(/^\/docs\/?/, '')
    .replace(/\/+$/, '')
    .trim();
  if (!cleaned) return 'pengenalan';
  return DOC_PAGES[cleaned] ? cleaned : 'pengenalan';
}

export function searchTalakaDocs(query) {
  const q = String(query || '').trim().toLowerCase();
  const ordered = getOrderedDocPages();
  if (!q) {
    return ordered.slice(0, 7).map((page) => ({
      pageId: page.id,
      pageTitle: page.title,
      groupTitle: page.groupTitle,
      sectionId: page.sections[0]?.id || '',
      sectionTitle: page.sections[0]?.title || '',
      snippet: page.subtitle,
    }));
  }

  const results = [];
  const tokens = q.split(/\s+/).filter(Boolean);

  for (const page of ordered) {
    const pageHaystack = `${page.title} ${page.subtitle} ${page.groupTitle} ${page.badge}`.toLowerCase();
    const pageMatches = tokens.every((t) => pageHaystack.includes(t));

    if (pageMatches) {
      results.push({
        pageId: page.id,
        pageTitle: page.title,
        groupTitle: page.groupTitle,
        sectionId: page.sections[0]?.id || '',
        sectionTitle: page.sections[0]?.title || '',
        snippet: page.subtitle,
        score: 10,
      });
    }

    for (const sec of page.sections) {
      const blockStrings = [];
      for (const blk of sec.blocks) {
        if (blk.text) blockStrings.push(blk.text);
        if (blk.title) blockStrings.push(blk.title);
        if (blk.code) blockStrings.push(blk.code);
        if (blk.rows) {
          blk.rows.forEach((r) => blockStrings.push(r.join(' ')));
        }
        if (blk.items) {
          blk.items.forEach((it) => blockStrings.push(`${it.title || ''} ${it.desc || ''}`));
        }
        if (blk.tabs) {
          blk.tabs.forEach((tb) => blockStrings.push(`${tb.label} ${tb.code}`));
        }
      }
      const secText = blockStrings.join(' ');
      const secHaystack = `${sec.title} ${secText}`.toLowerCase();
      if (tokens.every((t) => secHaystack.includes(t))) {
        const cleanSnippet = secText.replace(/`|\*\*/g, '').trim();
        results.push({
          pageId: page.id,
          pageTitle: page.title,
          groupTitle: page.groupTitle,
          sectionId: sec.id,
          sectionTitle: sec.title,
          snippet:
            cleanSnippet.length > 135
              ? `${cleanSnippet.slice(0, 135)}...`
              : cleanSnippet || page.subtitle,
          score: sec.title.toLowerCase().includes(q) ? 14 : 6,
        });
      }
    }
  }

  // Deduplicate by pageId + sectionId keeping highest score
  const seen = new Set();
  return results
    .sort((a, b) => b.score - a.score)
    .filter((item) => {
      const key = `${item.pageId}#${item.sectionId}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 14);
}
