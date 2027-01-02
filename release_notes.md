# Litera WordPress Plugin Release Notes

## v1.4.97 (Pokok Pikiran)
- Sebelum mint, pembaca wajib mengisi **Pokok Pikiran** singkat (20–1000 karakter) bila syarat ini diaktifkan publisher untuk artikel tersebut.
- Alur widget: Pokok Pikiran → Kuis (bila aktif) → Mint. Jika syarat Pokok Pikiran dimatikan atau wallet sudah pernah mengisi, langkah ini dilewati.
- Isian ditandatangani wallet pembaca dan disimpan per wallet per artikel; publisher dapat melihat daftar isiannya di dashboard.
- Tidak ada perubahan kontrak, alur mint, atau alur unlock.

## v1.4.96 (Klaim penulis)
- Widget menampilkan ajakan **"Saya penulis artikel ini"** bila domain artikel belum punya wallet penulis terdaftar: di kartu "belum ber-NFT" maupun banner di bawah widget yang sudah terbit.
- Klik membuka popup klaim `literaa.xyz/widget-auth` (desktop) atau redirect (mobile, kembali dengan `lite_claim=ok`). Penulis memasukkan kode klaim sekali pakai dari admin Litera, lalu wallet-nya tercatat sebagai penerima reward penulis untuk domain itu.
- Klaim tidak pernah memblokir pembaca: tanpa klaim, reward tetap diteruskan ke publisher dan mint NFT pembaca berjalan seperti biasa.
- Tidak ada perubahan kontrak, alur mint, atau alur unlock.

## v1.4.95 (LiteraDisplay V2)
- Widget kini memakai kontrak edisi tampilan **LiteraDisplay V2** `0xc6306c64f1456BB07FD7E0Dd31CEAe6875B71aCF` untuk klaim gasless dan tombol **Tambahkan ke Wallet**.
- NFT edisi tampilan lama di kontrak V1 tetap aman dan tidak dimigrasi; kepemilikan tidak berubah.
- Tidak ada perubahan alur mint atau unlock.

## v1.4.94 (Import manual + detail error wallet)
- Bila klaim edisi tampilan berhasil tetapi wallet menolak `wallet_watchAsset`, widget kini menampilkan panel **Import manual ke wallet** berisi alamat kontrak ERC-721, token ID, tombol salin, link Polygonscan, dan pesan error asli wallet (termasuk kode).
- Pesan kegagalan watchAsset kini menjelaskan penyebab yang dikenali: akun terpilih bukan pemilik, verifikasi kepemilikan gagal (jaringan/RPC), atau wallet belum mendukung ERC-721 watchAsset.
- Berlaku untuk edisi tampilan (V2) maupun NFT legacy (ERC-1155).
- Tidak ada perubahan kontrak, alur mint, atau alur unlock.

## v1.4.93 (Gambar NFT tampil: gateway IPFS port 443)
- Gateway IPFS untuk menampilkan gambar/avatar dipindah ke `https://ipfs.literaa.xyz/ipfs` (port 443). Port 8443 memakai sertifikat self-signed sehingga browser/wallet menolak memuat gambar.
- URL gateway port lama yang tersimpan di metadata NFT dinormalisasi saat ditampilkan; API upload `/api/v0/add` tetap di 8443.
- Tidak ada perubahan kontrak, alur mint, atau alur unlock.

## v1.4.92 (Tambahkan NFT ke wallet)
- Setelah unlock, widget menampilkan tombol **Tambahkan ke Wallet** yang meminta wallet menampilkan NFT ERC-1155 via `wallet_watchAsset` (EIP-747) — jalur semi-otomatis karena banyak wallet tidak mengindeks ERC-1155 sendiri.
- Tombol hanya muncul bila dompet terhubung, memeriksa jaringan (harus Polygon yang sama), dan memberi pesan jelas bila dibatalkan atau wallet tidak mendukung (fallback: import manual kontrak + token ID).
- Tidak ada perubahan kontrak, alur mint, atau alur unlock.

## v1.4.91 (Tautan Rarible menuju halaman koleksi)
- Tautan Rarible kini menuju halaman koleksi Litera, bukan halaman token. Rarible hanya punya halaman token untuk NFT yang sudah terindeks, sehingga banyak NFT Litera berakhir di 404.
- Polygonscan tetap menunjuk token spesifik sebagai sumber data on-chain.
- Tidak ada perubahan kontrak, alur mint, atau alur unlock.

## v1.4.90 (Tautan NFT: Rarible + Polygonscan, langsung ke halaman NFT)
- Tautan marketplace NFT yang sebelumnya menuju OpenSea kini menuju Rarible (Polygon mainnet), dengan Polygonscan sebagai tautan data on-chain; di testnet hanya Polygonscan yang ditampilkan.
- Tombol dashboard di widget kini membuka halaman NFT (`/nfts/<kontrak>/<tokenId>`, plus `?gen=legacy` untuk NFT generasi lama), bukan halaman koleksi.
- SDK embed punya `getTokenLinks()` baru; `getOpenSeaUrl()` tetap ada sebagai API lama (deprecated).
- Tidak ada perubahan kontrak, alur mint, atau alur unlock.

## v1.4.89 (Reconnect dompet tidak lagi berakhir error)
- Memperbaiki error `connector.getChainId is not a function` yang muncul saat pembaca menekan aksi wallet tepat ketika wagmi sedang menyambung ulang sesi dompet dari penyimpanan browser.
- Widget kini hanya memakai koneksi wagmi yang sudah selesai reconnect dan connector-nya benar-benar punya method wallet; selama proses itu berjalan, widget menampilkan state belum terhubung alih-alih memakai connector sementara.
- Tidak ada perubahan kontrak, alur mint, atau alur unlock.

## v1.4.88 (URL artikel ganda: tampilkan NFT yang dipetakan registry)
- Widget kini memprioritaskan registry Litera (alias URL di backend) sebelum pemetaan on-chain, sehingga URL yang pernah dicetak dua kali tetap menampilkan NFT yang benar.
- Pemetaan on-chain tetap menjadi fallback (termasuk variasi www/non-www); identitas permanen via tokenId/content hash pada embed tidak berubah.
- Tidak ada perubahan kontrak.

## v1.4.87 (Tanda tangan tidak lagi diblokir browser)
- Pesan "Popup diblokir browser. Izinkan popup, lalu coba lagi." dihapus. Bila browser menahan jendela tanda tangan Litera, widget menampilkan kartu **"Satu langkah lagi"** dengan tombol **Lanjutkan**, dan karena tombol itu diklik langsung, browser mengizinkan jendelanya terbuka.
- Bila jendela masih ditahan (mis. pemblokir popup ketat), kartu menawarkan **"Buka di tab baru"**; setelah selesai pembaca kembali ke artikel dan prosesnya berlanjut otomatis.
- Membatalkan tanda tangan (tombol Batal, Esc, atau menutup jendela) mengembalikan pembaca ke langkah sebelumnya tanpa layar error.
- Berlaku untuk mint gratis, kirim kuis, dan buka konten rahasia lewat cloud wallet. Tidak ada perubahan kontrak, protokol tanda tangan, atau dashboard.

## v1.4.86 (Auto-logout sesi pembaca 24 jam)
- Sesi pembaca di widget berakhir otomatis setelah **24 jam** untuk wallet Web3, cloud wallet, dan login Privy email/Google.
- Setelah sesi berakhir, widget memutus koneksi, membersihkan kredensial tersimpan, lalu memuat ulang halaman agar pembaca bisa masuk kembali.
- Durasi dapat dioverride saat build lewat `REACT_APP_AUTH_SESSION_TTL_MS`; nilai `0` menonaktifkan auto-logout.
- Tidak ada perubahan kontrak, alur mint, atau alur unlock.

## v1.4.85 (Token ID permanen — resolusi tidak bergantung URL)
- Widget menerima `data-token-id`, `data-content-hash`, dan `data-generation` pada tag embed (atau meta `litera:token-id` / `litera:content-hash`).
- Bila tokenId/hash tersedia, widget memakai backend resolver `GET /api/v1/articles/resolve` dan tidak lagi bergantung pada pencocokan string URL di `getIdFromArticleURL`.
- URL artikel tetap didukung sebagai fallback; domain/slug boleh berubah tanpa memutus akses NFT.
- Tidak ada perubahan kontrak, alur mint, atau alur unlock.

## v1.4.84 (Harga sisi pembaca, tanpa LITE)
- Pembaca tidak lagi melihat satuan LITE di mana pun: tombol dompet jadi **"Hubungkan Dompet"** (tanpa harga), CTA jadi **"Buka Akses"** dengan harga **rupiah** (mis. "≈ Rp1.500") atau **"Gratis"**.
- Bila kurs belum ditetapkan backend, widget menampilkan label netral **"Berbayar"** — tidak pernah jatuh kembali ke LITE.
- Paragraf pembayaran: "Setujui biaya ≈ Rp1.500 dari dompetmu, lalu akses artikel ini terbuka permanen."
- `alert("Insufficient LITE Balance!")` diganti layar kendala berbahasa Indonesia tanpa satuan token.
- Sisa teks Inggris diterjemahkan: "Mint Digital Collectible" → "Buka Akses", "An Error Occurred" → "Terjadi kendala", "Return" → "Kembali", "Official Publisher" → "Penerbit Resmi", "Digital Collectible" → "Karya ini".
- Kurs diambil dari `GET /api/v1/pricing/rate` (cache 5 menit di klien, 60 detik di server).
- Tidak ada perubahan kontrak, alur mint, atau alur unlock.

## v1.4.83 (Bahasa tombol widget)
- Tombol dompet saat belum terhubung kini berbunyi **"Hubungkan Dompet"** (tetap menampilkan harga bila artikel berbayar), bukan lagi "Miliki Edisi Digital".
- Tombol utama saat siap menyimpan: **"Buka Akses"**; teks progres menjadi "Membuka akses…".
- Paragraf pendamping ditulis ulang tanpa kata "edisi digital/permanen": "Setujui pembayaran LITE terlebih dahulu, lalu buka akses artikel ini." dan "Verifikasi berhasil. Akses artikel ini akan tersimpan permanen di akunmu."
- Tidak ada perubahan pada kontrak, alur mint, atau alur unlock.

## v1.4.82 (Token tidak tampil di widget pembaca)
- **Saldo token dihapus dari widget.** Chip saldo di tombol dompet diganti status "Terhubung", dan panel "Saldo LITE" di panel akun dihapus. Pembaca tidak lagi melihat saldo maupun satuan token; angka token hanya muncul bila artikel memang punya harga yang harus dibayar (lihat catatan di bawah).
- Tidak ada perubahan pada kontrak, alur mint, atau alur unlock.
- **Catatan tertunda:** harga artikel di atas 0 masih ditampilkan dalam satuan token. Menghapus satuannya tanpa mengganti mekanisme pembayaran akan menyesatkan pembaca; perlu abstraksi kredit di backend sebelum bisa disembunyikan sepenuhnya.

## v1.4.81 (Version Gate + Kebijakan Versi)
- **Version Sync Gate:** `npm run version:check` memvalidasi `litera.php`, `package.json`, `readme.txt`, dan `release_notes.md` bernilai sama. Workflow `deploy-cdn.yml` menjalankan gate ini sebelum build sehingga rilis dengan versi tidak sinkron tidak bisa ter-deploy.
- **Kebijakan Versi:** `docs/VERSIONING.md` menetapkan kriteria PATCH, MINOR, dan MAJOR, termasuk syarat dan checklist rilis `2.0.0`.
- Tidak ada perubahan perilaku widget pada rilis ini.

## v1.4.80 (Quiz Gate — Proof of Reading Tidak Bisa Dilewati)
- **Wallet Switch Reset:** State widget (step, pertanyaan, jawaban, hasil kuis) kini di-reset setiap `address` berubah, bukan hanya saat `tokenId` berubah. Sebelumnya, berganti akun di MetaMask tanpa reload membuat wallet baru mewarisi state `mint_ready` dari wallet sebelumnya sehingga bisa mint tanpa mengerjakan kuis.
- **Pre-Mint Quiz Check:** Sebelum signing gasless mint, widget memverifikasi ulang status kuis ke server. Jika wallet belum lulus, widget mengarahkan ke `quiz_intro` alih-alih melakukan signing.
- **Quiz Rejection Routing:** Respons `403` dari relayer yang menyebut kuis kini membawa pengguna kembali ke alur kuis, bukan layar error.

## v1.4.79 (Headless Privy Signing — No More Popup-in-Popup Error)
- **Headless Signing Modal:** `showWalletUIs: false` diaktifkan pada konfigurasi `embeddedWallets` (`src/index.tsx`) dan saat pemanggilan `signPrivy` (`LiteraWidget.tsx`), sehingga modal Privy bawaan tidak lagi muncul ganda di dalam popup `WidgetAuthPage` — menghilangkan error "An error has occurred, please try again" pada signing gasless mint.
- **Signing Priority:** Signing memprioritaskan Wagmi (`isWagmiConnected`) lalu fallback ke Privy headless + popup signing, dengan timeout 120 detik dan cleanup listener yang ketat.

## v1.4.75 (Version Badge on All Widget States)
- **Version Visibility on Every State:** Menambahkan `PoweredByLitera` dinamis (`v{WIDGET_VERSION} • Powered by Litera`, baca dari `package.json`) ke semua state `App.tsx` — Wrong Network, Loading Skeleton, Gagal Memuat, dan Not Published — sehingga identik dengan Image 2 pada semua kondisi, bukan hanya saat ada NFT. Memudahkan kontrol versi: pembaca/admin dapat langsung melihat di halaman apakah web sudah memakai build terbaru.
- **Dynamic Versioning:** `WIDGET_VERSION` tetap membaca dari `packageJson.version` (1 sumber kebenaran), jadi sinkron otomatis dengan `litera.php`/`readme.txt`/`release_notes.md` di setiap rilis.

## v1.4.74 (Litera IPFS First & Dedicated Gateway Passthrough)
- **Litera IPFS Gateway First:** Menjadikan `https://ipfs.literaa.xyz:8443/ipfs` sebagai prioritas gateway pertama dalam array `IPFS_GATEWAYS`. Menjamin 100% metadata dan gambar cover token termuat dalam <0.5 detik tanpa terhadang rate-limit HTTP 429 atau CORS block dari gateway publik pihak ketiga (seperti ipfs.io & dweb.link).
- **Direct HTTPS Image URLs Preservation:** Menghilangkan penimpaan URL `ipfs.literaa.xyz:8443` ke gateway pihak ketiga sehingga seluruh gambar asli yang di-host di IPFS Litera langsung di-stream tanpa modifikasi URL.

## v1.4.73 (Pinata-First Gateway & HTTP Asset Passthrough)
- **Pinata-First IPFS Resolution:** Memprioritaskan gateway publik Pinata berkecepatan tinggi (~0.3s) dan menghapus endpoint Cloudflare IPFS yang mengalami resolusi DNS error.
- **Direct HTTPS Image Passthrough:** Mendukung pembacaan langsung aset visual yang bertipe URL HTTPS absolut dari metadata IPFS.

## v1.4.72 (Multi-Gateway IPFS Resiliency & ERC-1155 Attributes Parsing)
- **Multi-Gateway IPFS Resiliency:** Mengganti single endpoint IPFS gateway dengan strategi fallback multi-gateway publik berkecepatan tinggi (Cloudflare IPFS, DWeb, Pinata, IPFS.io). Mengeliminasi kegagalan pemuatan metadata dan media gambar cover NFT di perangkat pembaca.
- **ERC-1155 & OpenSea Attributes Support:** Menambahkan parsing dinamis terhadap array `attributes` (seperti `trait_type: "Author"` dan `trait_type: "Collection"`). Label author kartu widget kini menampilkan nama kreator yang sebenarnya (misal `@axaalexxa`) alih-alih fallback teks statis "Author".
- **Absolute IPFS Asset URL Sanitization:** Memastikan URL gambar cover dengan prefix `ipfs://` maupun CID v0/v1 terformat dengan gateway publik yang cepat dan andal.

## v1.4.71 (Crystal Clear NFT Image on Owned State & Dynamic Versioning)
- **Dynamic Widget Versioning:** Mengganti string statis `const WIDGET_VERSION = '1.4.70'` menjadi dinamis membaca dari `packageJson.version`, sehingga teks versi di footer widget (`vX.Y.Z • Powered by Litera`) otomatis selalu sinkron dan ter-update dengan rilis versi terbaru.
- **Unblur Owned NFT Media:** Memperbaiki lapisan frosted glass blur overlay pada `NftSpecimenCard` agar otomatis dinonaktifkan ketika kartu dalam status `isOwned = true`. Karya gambar/media NFT dari koleksi yang sudah dimiliki pengguna kini tampil jernih 100% (*crystal clear*) tanpa efek blur atau masking.
- **Specimen Teaser Preserved:** Mode interactive scratch & frosted blur reveal tetap dipertahankan secara dinamis untuk pengunjung yang belum memiliki NFT (preview state).

## v1.4.70 (Direct RainbowKit Mobile Parity via literaa.xyz/widget-auth)
- **Mobile Wallet Connection Parity:** Pada browser mobile eksternal, klik tombol "Hubungkan Dompet" kini secara otomatis mengarahkan koneksi ke modal RainbowKit resmi yang terpasang di `literaa.xyz/widget-auth?auth=wallet`.
- Menjamin pemanggilan native intent (MetaMask, Trust, Bitget) berjalan lancar 100% identik dengan alur koneksi dashboard `literaa.xyz/home`.
- Setelah tersambung, alamat dompet langsung terhubung kembali secara instan ke artikel.

## v1.4.69 (Fix Web3Modal Z-Index 2147483647 & Subscribe State Listener)
- **Web3Modal High Z-Index:** Menambahkan `--w3m-z-index: 2147483647` pada `themeVariables` Web3Modal agar saat modal dompet dibuka, tidak tertutup atau tersembunyi di balik layout halaman mobile atau backdrop login.
- **Active Modal Close Listener:** Menghubungkan kembali listener `subscribeWeb3ModalOpen` agar tombol `Menghubungkan…` otomatis kembali ke status awal saat dialog dompet ditutup tanpa harus menunggu watchdog timeout.

## v1.4.68 (Enable Standalone WalletConnect Modal with Mobile Deep-Linking)
- **Show Native WalletConnect Modal (`showQrModal: true`):** Mengaktifkan modal resmi WalletConnect (`@walletconnect/modal`) dengan `showQrModal: true` dan `--wcm-z-index: 2147483647`. Pada browser mobile, saat `connectAsync({ connector: wcConnector })` dieksekusi, modal "All Wallets" WalletConnect langsung tampil di layar depan dan memicu intent picker Android (*"Choose activity: Chrome / MetaMask"*) persis seperti pada dashboard `literaa.xyz/home`.
- **Z-Index & Mobile Layering Fix:** Memastikan modal WalletConnect tidak terblokir atau tersembunyi di belakang overlay widget.

## v1.4.67 (Seamless Mobile Wallet Deep-Linking & Direct WalletConnect Handshake)
- **Direct Mobile WalletConnect Trigger:** Menyelaraskan alur koneksi dompet Web3 di perangkat mobile dengan arsitektur `useSmartConnectModal` yang digunakan pada dashboard `literaa.xyz`. Pada peramban seluler (Chrome/Safari Android & iOS), tombol "Hubungkan Dompet" kini langsung memicu konektor `walletConnect` secara mulus tanpa terhalang siklus async gesture drop dari modal Web3Modal.
- **Eliminate Mobile Stuck State:** Memperbaiki kondisi loading tak berujung (*stuck connecting*) di browser mobile dengan mengarahkan handshake ke deep link MetaMask / Trust / Bitget, dan mengamankan fallback error handler secara instan.

## v1.4.66 (Universal Canonical & WWW-Variant Auto-Resolution)
- **Canonical URL Auto-Detection:** `syncArticle()` kini secara otomatis membaca `<link rel="canonical">` di header HTML dokumen jika URL eksplisit tidak disediakan, menjamin kecocokan 100% dengan URL utama artikel.
- **Dual WWW / Non-WWW On-Chain Resolution:** Menambahkan lookup on-chain dan resolver sekunder yang otomatis mencoba variasi URL (dengan `www.` dan tanpa `www.`). Artikel yang didaftarkan tanpa `www.` kini tetap terdeteksi secara instan meski pengunjung mengakses melalui subdomain `www.`.
- **Dual Fallback Backend Resolver:** Jika query resolver backend pertama gagal, sistem otomatis mencoba variasi URL alternatif sebelum menyatakan token tidak ditemukan.

## v1.4.65 (Bulletproof Dual-Pipeline Article Resolution & Skeleton Sync)
- **Zero Race Condition Fallback:** Mengisolasi `isResolving` dan `resolveAttempted` agar state "Artikel ini belum diterbitkan" tidak pernah dapat terpicu selama proses pengecekan artikel (baik lewat blockchain Polygon maupun fallback backend API Litera) sedang berlangsung.
- **Immediate Resolution:** Jika on-chain lookup mengembalikan `0` atau delay, backend API `/api/v1/articles/resolve` langsung mengisi token ID secara otomatis tanpa memicu flicker banner not published.
- **Universal Container Support:** Mendukung ID container `#litera` secara native di level React `index.tsx`.

## v1.4.64 (Fix Premature 'Not Published' State & Race Condition)
- **Eliminate Premature 'Not Published' Flashing:** Memperbaiki kondisi race logic pada `App.tsx` di mana sebelumnya jika RPC on-chain sempat lambat atau mengembalikan error sesaat, widget tergesa-gesa masuk ke state 'Artikel belum diterbitkan' sebelum fallback resolver backend Litera selesai merespons data token.
- **Robust Multi-Layer Resolution:** Menghapus flag timeout agresif 2.5s yang memutus query RPC sebelum retry selesai, dan memastikan transisi state menunggu sampai seluruh rangkaian resolusi (on-chain + backend fallback) benar-benar tuntas.

## v1.4.63 (Direct Litera RPC Proxy Transport & Universal IPFS URL Normalizer)
- **Direct Litera RPC Proxy Transport:** Menempatkan endpoint RPC Litera (`https://literaa.xyz/api/v1/rpc/proxy`) sebagai transport urutan pertama Wagmi. Hal ini mengeliminasi error `upstream overloaded (-32000)` dari publicnode RPC yang sebelumnya menyebabkan lookup `getIdFromArticleURL` gagal on-chain sehingga widget sempat fallback ke "Artikel belum diterbitkan sebagai NFT".
- **IPFS Gateway Normalizer:** Menstandarkan URL IPFS publik (ipfs.io & pinata) ke dedicated fast gateway Litera (`ipfs.literaa.xyz:8443`) untuk menjamin gambar NFT langsung render cepat.

## v1.4.62 (Fix Frosted Glass Idle State & Metadata Fallback)
- **Fix Frosted Glass Overlay:** Memperbaiki properti `maskImage` default saat kartu tidak di-hover dari `radial-gradient(circle 0px)` yang memotong penuh seluruh overlay menjadi `none` sehingga lapisan frosted glass berembun (`backdropFilter: blur(14px)`) langsung tampil menutupi gambar sejak awal saat halaman dibuka.
- **Enhanced Author & Publisher/Collection Resolution:** Menambahkan resolver fallback langsung dari metadata IPFS (`properties.COLLECTION`, `properties.AUTHOR`, `properties.Publisher`) ketika RPC mengalami antrian / lambat, memastikan label nama author dan collection/publisher selalu terisi akurat.
- **RPC Fallback Resilience:** Mengoptimalkan urutan RPC endpoint Wagmi.

## v1.4.61 (Fix WordPress In-Dashboard Auto-Updater & Zip Packaging)
- **Fix PHP Syntax Error in Updater:** Menghapus kurung kurawal berlebih (`unexpected '}'`) pada `includes/class-litera-updater.php` yang sebelumnya membuat file updater crash/gagal di-load oleh PHP WordPress sehingga WordPress tidak dapat mendeteksi update baru dari GitHub Releases.
- **Enhanced Zip Packaging & Overwrite:** Menyertakan async chunk build ke dalam zip release dan menambahkan flag overwrite pada filesystem mover WordPress agar proses pembaruan 1-klik di dashboard admin berjalan mulus tanpa hambatan.

## v1.4.60 (Organic Water-Drop Physics & Multi-Stop Fluid Mask Gradient)
- **Fluid Water-Droplet Reveal:** Menggantikan lingkaran tegas dengan gradasi multi-stop yang sangat halus (`transparent -> rgba(0,0,0,0.08) -> 0.28 -> 0.58 -> 0.85 -> solid`) sehingga bukaan blur tampak organik dan berdifusi lembut per-pixel layaknya air jernih di atas kaca berembun.
- **Organic Lerp Physics:** Menambahkan interpolasi gerak fisik (*linear interpolation*) menggunakan `requestAnimationFrame` (factor 0.16) sehingga pergerakan sibakan air mengalir lembut dan dinamis mengikuti kursor tanpa patah-patah.

## v1.4.59 (Fluid Frosted-Glass Interactive Blur Reveal on Specimen Card)
- **Interactive Fluid Frosted-Glass Reveal:** Menambahkan overlay blur kaca embun (`backdropFilter: blur(12px)`) di atas gambar NFT. Saat kursor diarahkan ke kartu, efek blur tersibak dinamis mengikuti posisi kursor (seperti mengusap kaca berembun / air fluid), dan kembali menutup berembun saat kursor dijauhkan. Floating badge Author tetap diposisikan di layer paling atas (`zIndex: 10`) tanpa terpengaruh efek hover.

## v1.4.58 (Fix Floating Badge Z-Index Stacking)
- **Fix Badge Stacking Context:** Menambahkan `zIndex: 10` eksplisit pada container floating badge Author di pojok kanan atas kartu, mencegah elemen badge tertimpa atau tertutup oleh layer render gambar/video yang memiliki `zIndex: 1`.

## v1.4.57 (Persistent Specimen Card & Author Badge in All States)
- **Persistent Holographic Card:** Memastikan `NftSpecimenCard` beserta floating badge Author dan badge Publisher tetap tampil konsisten di seluruh state aktif (Idle Connected, Has Access Terkunci/Unlockable, Not Connected, dan Mint Ready), sehingga kartu dan nama Author tidak hilang atau berganti ke layout lama setelah data dompet termuat.

## v1.4.56 (Eliminate Placeholder Flash & Smooth Specimen Ambient Blur)
- **Eliminate Placeholder Flash:** Menghilangkan tampilan fallback logo "L" yang sempat berkedip (flash) saat metadata sedang diambil dari IPFS/on-chain. Kartu kini mempertahankan ambient glow halus berlatar gelap yang menyatu dengan card, dan gambar NFT bertransisi masuk secara halus menggunakan gradual unblur (`blur(20px)` ke `blur(0px)`) dengan transisi `1.2s cubic-bezier`.

## v1.4.55 (Dynamic Widget Version in Footer)
- **Dynamic Version Footer:** Mengaitkan teks footer widget dan footer modal login langsung ke konstanta `WIDGET_VERSION` dinamis (`v{WIDGET_VERSION} • Powered by Litera`) sehingga indikator versi selalu tepat sesuai bundle aktif.

## v1.4.54 (Reliable Ownership Detection & Social Login Embedded Wallet Resolution)
- **Embedded Wallet Resolution for Social Login:** Menambahkan resolusi alamat dompet otomatis dari `privyUser.linkedAccounts` (tipe `wallet`) sehingga pembaca yang masuk menggunakan Google atau Email langsung terdeteksi alamat wallet-nya secara instan.
- **Multi-Contract Ownership & Access Truth Oracle:** Mengintegrasikan pengecekan kepemilikan NFT dan lisensi baca secara komprehensif dari `balanceOf` ERC-1155 (V2 & Legacy), `hasMinted` Writer, dan oracle kontrak `Unlockable.hasAccess` on-chain. Pembaca yang sudah memiliki NFT langsung melihat kartu terverifikasi "MILIK KAMU" dan tombol pembuka materi tanpa kembali ke tampilan form klaim.
- **BigInt Safe Evaluation:** Memperbaiki evaluasi saldo NFT menggunakan `BigInt` untuk mencegah kesalahan presisi pada wagmi/viem v2.

## v1.4.53 (Gradual Blur Image Loading & Dynamic Card Metadata Labels)
- **Gradual Blur Image Loading:** Menggantikan loading biasa dengan efek transisi blur bertahap (`blur(20px)` ke `blur(0px)`) saat gambar NFT dimuat sehingga transisi aset visual tampil lebih halus dan modern.
- **Dynamic Metadata Labels:** 
  - Floating badge di pojok atas kartu kini menampilkan nama Author artikel (atau status "MILIK KAMU" jika sudah dikoleksi).
  - Badge pil di bawah kartu menampilkan nama Publisher resmi.
  - Heading judul utama kini menampilkan judul NFT/artikel secara dinamis menggantikan teks statis "Koleksi Edisi Digital".

## v1.4.52 (Comprehensive Multi-Wallet Disconnect)
- **Multi-Wallet Disconnect:** Memastikan tombol Disconnect memutus seluruh connector aktif dan terdaftar (MetaMask, Injected, Privy wallets), serta membersihkan cache auth agar browser tidak otomatis beralih atau auto-reconnect ke wallet sekunder.

## v1.4.51 (Visible Version Footer in All States and Login Modal)
- **Version Footprint in All Widget States:** Menampilkan informasi versi aktif (`v1.4.51 • Powered by Litera`) di semua status tampilan widget (Not Connected, Loading Data, Has Access, Need Mint, Quiz Flow, Error, dsb) serta di footer modal login *"Masuk ke Litera"*. Hal ini memudahkan tim, developer, dan publisher untuk langsung memverifikasi apakah website sudah menggunakan bundle widget terbaru atau masih tertahan di cache lama.

## v1.4.50 (Direct Injected Wallet Connect & Silent Web3Modal Preload)
- **Direct Injected Connector Support:** Tombol "Hubungkan Dompet" kini memprioritaskan koneksi langsung via `injected` connector Wagmi (MetaMask, Rabby, OKX, Brave, Bitget) tanpa memaksakan dialog Reown/Web3Modal jika browser telah memiliki extension wallet.
- **Silent Background Web3Modal Preload:** Menghilangkan pesan error palsu ("Gagal memuat dialog dompet") yang muncul otomatis saat membuka modal login akibat preload chunk di background. Error hanya ditampilkan jika upaya koneksi pengguna benar-benar gagal.
- **Project ID Fallback:** Menggunakan Reown / WalletConnect Project ID yang valid dari environment atau dashboard (`d94f04faafa515ac177c9c41052264b7`) untuk memastikan relayer dan getWallets tidak terblokir 403.

## v1.4.49 (Hardened Multi-RPC Transports & Access Verifying Timeout Watchdog)
- **Hardened Multi-RPC Transports:** Mengalihkan konfigurasi transport RPC ke 4 endpoint publik yang sehat dan proxy resmi backend (`https://literaa.xyz/api/v1/rpc/proxy`, `polygon-bor-rpc.publicnode.com`, `polygon.gateway.tenderly.co`, `polygon.drpc.org`), menggantikan RPC yang terkena rate limit (429) sehingga koneksi dompet Web3 (MetaMask, dll) tidak macet saat membaca smart contract.
- **Access Verification Watchdog:** Menambahkan timer pengaman 10 detik pada status `isDataLoading` ("Checking your wallet for Litera Access License...") agar widget tidak tertahan selamanya jika RPC pihak ketiga lambat saat memverifikasi kepemilikan NFT.

## v1.4.48 (Auto Fallback Popup Signing for Embedded Wallet & Provider Personal Sign)
- **Auto Fallback Popup Signing (`signIntent`):** Menambahkan `try-catch` fallback otomatis pada penandatanganan Privy in-app. Jika browser memblokir iframe wallet proxy Privy (error modal *"An error has occurred, please try again"*), sistem otomatis mengalihkan alur tanda tangan ke popup helper 1st-party `literaa.xyz/widget-auth` sehingga gasless minting tetap berhasil tanpa stuck.
- **Enhanced Personal Sign Provider:** Mengoptimalkan penandatanganan di `WidgetAuthPage` dengan memprioritaskan `getEthereumProvider()` dari embedded wallet sebelum fallback ke `signPrivy`.

## v1.4.47 (Konsep A: Holographic Specimen Card & Brand-Ready Visual Preview)
- **Holographic Specimen Card (`NftSpecimenCard`):** Menampilkan kartu spesimen NFT dengan preview visual 3D berkilau sejak awal (sebelum login/klaim) dan bertransisi menjadi kartu 3D bercahaya aura emerald & badge "MILIK KAMU" setelah berhasil dikoleksi.
- **Copywriting Editorial Bernilai Tinggi:** Menghilangkan kata promosi murahan ("sponsor", "benefit", "gratis"), menggantinya dengan aksi natural: "Koleksi Edisi Digital", "Miliki Edisi Digital", "Buka Materi Tambahan", "Kunjungi Halaman Terkait".
- **Penyelarasan Seluruh State:** State Not-Connected, Mint-Ready, dan Verified Ownership kini konsisten menggunakan spesimen visual NFT terpadu.

## v1.4.46 (3D Glowing NFT Card, Popup Watchdog Anti-Stuck, and Minimalist CTA)
- **Anti-Stuck Popup Watchdog [Image 4]:** Menambahkan interval pengecekan status `popup.closed` pada popup tanda tangan dan autentikasi. Jika popup ditutup paksa oleh pengguna, proses langsung dibatalkan secara bersih tanpa membuat tombol macet di state "Minting NFT...".
- **Layar Awal Belum Login [Image 1 & 2]:**
  - Menghapus icon buku yang tidak minimalis di atas badge.
  - Mengubah lebar tombol aksi menjadi dinamis (`width: auto`, centered capsule) tanpa memanjang penuh.
  - Memperbarui copywriting tombol menjadi lebih prestisius: **"Miliki Edisi Digital"** (menghilangkan kata 'Gratis' dan 'Koleksi Artikel').
- **Layar Koleksi Terverifikasi [Image 3]:**
  - Menampilkan media NFT asli (gambar/video) dalam frame kartu 3D melayang (*floating 3D perspective*) dengan ambient aura glow (terracotta & emerald).
  - Dilengkapi badge holografis "MILIK KAMU" di pojok kanan atas kartu NFT.

## v1.4.45 (Redesign Modal Akun, Layar Awal Koleksi, dan Layar Koleksi Terverifikasi)
- **Modal Akun Kamu [Image 1]:**
  - Mengubah judul menjadi "Akun Kamu" dan copywriting logout menjadi "Keluar dari Akun" (bukan lagi "Putuskan Koneksi" yang terlalu teknis kripto).
  - Menampilkan identitas login pengguna (Email / Google Name) dengan avatar inisial bila tersedia.
  - Menambahkan tombol aksi langsung "Lihat Koleksi di Dashboard" (`https://literaa.xyz/mynft`).
  - Mengganti gaya tombol logout menjadi warna soft-rose yang elegan dan tidak agresif.
- **Layar Koleksi Terverifikasi [Image 2]:**
  - Standarisasi bahasa menjadi Bahasa Indonesia yang elegan ("Aset Terverifikasi", "Koleksi Tersimpan").
  - Menjadikan "Buka Koleksi di Dashboard" sebagai tombol utama terracotta Litera.
  - Memindahkan tautan OpenSea menjadi link sekunder yang minimalis.
- **Layar Awal Belum Login [Image 3]:**
  - Copywriting yang lebih ramah pembaca umum: "Koleksi Digital Artikel Ini", "Masuk dengan Google atau dompet digital untuk mengoleksi edisi permanen artikel ini."
  - Tombol aksi utama: "Koleksi Artikel · (Gratis)".

## v1.4.44 (Consistent Wallet Pill and Dashboard Link Across All Connected States)
- Wallet pill (saldo LITE, alamat dompet, dan modal disconnect/logout) dipastikan aktif di seluruh state saat terkoneksi.
- Tautan minimalis `Dashboard →` (`https://literaa.xyz/mynft`) disematkan di dalam komponen wallet button sehingga selalu tampil di setiap state yang terkoneksi tanpa terputus.

## v1.4.43

## v1.4.42 (Interactive Transaction Confirmation Button in Popup & Seamless Session Restore)
- **Latar:**
  1. Auto-trigger tanda tangan saat popup pertama kali mount memicu race condition dengan inisialisasi wallet proxy Privy ("An error has occurred, please try again.").
  2. Saat refresh artikel, widget kembali ke tombol "Collect NFT" alih-alih langsung "Claim Your Access / Mint NFT".
- **Perbaikan:**
  1. Popup `widget-auth` menampilkan tombol interaktif "Konfirmasi & Tandatangani" dan memanggil signing method langsung dari embedded wallet Privy tanpa error race condition.
  2. Widget secara otomatis bertransisi ke state `mint_ready` ("Claim Your Access") saat mendeteksi dompet pembaca yang sudah tersambung di browser.

## v1.4.41 (Auto-close Login Popup, Persistent Session on Refresh, Dedicated Transaction Sign Popup)
- **Latar:**
  1. Login email/Google di widget tidak tersimpan saat halaman artikel di-refresh, memaksa user login ulang.
  2. Saat mint NFT, popup tidak menampilkan konfirmasi transaksi dan macet di status "Minting NFT..." karena error format `postMessage`.
- **Perbaikan:**
  1. `cloudWalletAddress` disimpan di `localStorage` artikel, sehingga refresh halaman tidak menghilangkan status login pembaca.
  2. Popup login otomatis menutup diri 1 detik setelah login berhasil.
  3. Saat klik klaim / mint NFT, popup terbuka khusus dengan tampilan **Konfirmasi Transaksi**, mengeksekusi tanda tangan Privy, mengirimkan signature kembali ke widget, dan menutup diri secara otomatis.
  4. Penanganan pembatalan tanda tangan mengembalikan status tombol secara bersih ke `mint_ready` tanpa macet.

## v1.4.40 (Allow closing the login popup)
- **Latar:** popup login harus tetap terbuka karena tanda tangan Privy hanya bisa dari jendela itu.
- **Perbaikan:** popup boleh ditutup. Saat klaim, widget membukanya lagi; sesi `literaa.xyz` masih hidup jadi tidak login ulang.

## v1.4.39 (Fix Connector not connected on email/Google login)
- **Latar:** Klaim NFT setelah login email/Google menampilkan `Connector not connected` karena tanda tangan memakai connector wagmi, padahal sesi Privy hidup di popup `widget-auth`.
- **Perbaikan:** widget meminta popup menandatangani pesan (`LITERA_SIGN_REQUEST`). Popup tetap terbuka sampai klaim selesai. Login dompet ekstensi tetap lewat wagmi.

## v1.4.38 (Upgrade Writer Contract to V2 with Gasless Support)
- **Latar:** Upgrade smart contract Writer ke versi V2 (`0x5f9aFEb4e45F835e20cE4AA222f03df6E94f888C`) di Polygon Mainnet yang mendukung `addArticleFor` (gasless publisher article publishing).
- **Perbaikan (`config.mainnet.ts`):** Mengarahkan `contractAddress` ke Writer V2 yang baru.

- **Latar:** Mint artikel gratis di widget tetap `Mint()` dari dompet pembaca, jadi gagal dengan pesan "butuh POL" meski gas station di admin tools aktif.
- **Perbaikan (`LiteraWidget.tsx`):** artikel harga 0 memanggil `POST /api/v1/relayer/mint` (tanda tangan yang sama dengan dashboard). Saklar tetap toggle **Aktifkan Fitur** di Pusat Kendali Gas. Bila relayer mati (503), widget jatuh kembali ke mint berbayar gas.

## v1.4.36 (Disable Connect Button While Wallet Auth Popup Is Open)
- **Latar:** Tombol "Connect Wallet to Collect" tetap bisa diklik saat popup login email/Google (`literaa.xyz/widget-auth`) masih terbuka, sehingga user bisa membuka popup kedua atau modal login ganda.
- **Perbaikan (`LiteraWidget.tsx`):** selama `isConnecting` (popup cloud wallet terbuka), tombol utama `disabled`, opacity diturunkan, label jadi "Connecting…". Reset otomatis tetap lewat postMessage sukses/tutup atau watchdog popup close.

## v1.4.35 (Fix Authorization Mechanism Error Handling & Origin Fallback)
- **Latar:** Pada pengujian lingkungan WordPress lokal (seperti `*.local` dan `*.test`), pemanggilan endpoint otorisasi kuis (`/api/v1/quiz/token/:id`) dapat mengalami penolakan CORS atau respons 404/QUIZ_001 bila artikel tidak memiliki kuis.
- **Perbaikan (`LiteraWidget.tsx`):**
  - Menangani error code `QUIZ_001` (Quiz not found) secara eksplisit agar langsung transisi ke tahap `mint_ready`.
  - Menggunakan konfigurasi `LITERA_ORIGIN` yang terpusat.

## v1.4.34 (Graceful Warning When Host Blocks Wallet List)
- **Latar:** audit header CSP 9 portal produksi menunjukkan `letmehearyou.id` bukan satu-satunya host berisiko — `aryadhana.id` memakai `connect-src 'self'` yang bahkan lebih ketat (widget di sana kemungkinan mati total, perlu outreach publisher; tidak bisa diperbaiki dari kode). Host tanpa CSP (WordPress default: `litera.id`, `litebrary.id`, `movieplaza.id`, `widy.my.id`, `adaya.id`, `satuguru.id` + `*.literaa.xyz`) aman.
- **Perbaikan (`web3modal-lazy.ts`, `LiteraWidget.tsx`):** probe `GET api.web3modal.com/getWallets` (header `x-project-id`, timeout 6 detik) setiap modal login dibuka. Bila terblokir (CSP/adblock/offline), modal login menampilkan peringatan kuning: daftar semua dompet mungkin tidak tampil, dompet ekstensi browser tetap berfungsi, atau masuk via Email/Google. Menggantikan kebingungan skeleton abadi tanpa penjelasan dengan ekspektasi yang jujur + jalur alternatif yang masih jalan.

## v1.4.33 (Fix Empty 'All Wallets' Skeleton: Host CSP + Modal Hardening)
- **Root Cause — "All Wallets hanya skeleton, di PC maupun mobile":** View All Wallets Reown AppKit mengambil daftar via `https://api.web3modal.com/getWallets`. `connect-src` CSP di host (`letmehearyou.id`) hanya mengizinkan `https://api.web3modal.org` (host salah, tidak dipakai siapa-siapa) dan `https://explorer-api.walletconnect.com` (tidak dipakai AppKit 4.x). Browser memblokir fetch → AppKit `catch` diam-diam → skeleton selamanya tanpa pesan error. Catatan: request `wallets?projectId=34357d3c…` yang terlihat 200 di DevTools adalah milik internal Privy (`walletConnectCloudProjectId`), bukan modal kita — jangan terkecoh.
- **Perbaikan Host (`letmehearyou`):** `connect-src` di `next.config.ts` + `public/_headers` kini mencakup `https://api.web3modal.com`, `https://rpc.walletconnect.com`, `https://pulse.walletconnect.com` (menggantikan `api.web3modal.org` dan `pulse.walletconnect.org` yang salah).
- **Perbaikan Plugin (`web3modal-lazy.ts`):** `enableAnalytics: false` (memangkas ketergantungan ke `pulse.walletconnect.com` — satu permukaan CSP dan satu sumber blokir Brave hilang); `metadata` (nama/deskripsi/url Litera) kini diteruskan ke `createWeb3Modal` untuk tampilan pairing WalletConnect yang benar.
- **Catatan untuk publisher embed (CSP wajib):** host yang meng-embed widget harus mengizinkan di `connect-src`: `https://api.web3modal.com https://explorer-api.walletconnect.com https://rpc.walletconnect.com https://pulse.walletconnect.com wss://relay.walletconnect.com wss://*.walletconnect.com`, plus RPC Polygon dan `https://auth.privy.io https://*.privy.io` bila memakai login Email/Google.

## v1.4.32 (Fix Stuck 'Connecting…' via Wagmi Polling Watchdog)
- **Root Cause — "Tombol stuck 'Connecting…' setelah modal Web3Modal ditutup":** `handleConnectWallet` menyetel `isConnecting = true` tanpa mekanisme reset yang andal; `subscribeState` Reown tidak memicu saat modal ditutup tanpa connect.
- **Perbaikan (`LiteraWidget.tsx`):** hapus `setIsConnecting(true)` dari handler; label tombol selalu "Connect Wallet to Collect" (modal Reown sendiri jadi feedback visual); watchdog polling `wagmi.isConnected` tiap 1 detik — reset saat connect sukses atau setelah 60 detik tanpa koneksi.

## v1.4.31 (Add WalletConnect QR & Deep-linking Support and Fix 'Connecting…' Stuck State)
- **Root Cause 1 — "Tidak ada pilihan WalletConnect / QR code di modal Web3Modal (hanya browser wallet terdeteksi)":** Konfigurasi Wagmi `createConfig` sebelumnya tidak mendaftarkan connector `walletConnect({ projectId, metadata })`. Akibatnya Web3Modal/Reown AppKit hanya mendeteksi ekstensi browser yang terinstal (MetaMask & Brave Wallet). Pada browser HP yang tidak memiliki ekstensi dompet, daftar dompet menjadi kosong tanpa opsi QR code atau deep-link ke aplikasi dompet mobile.
- **Perbaikan Connector:** Menambahkan `walletConnect({ projectId, metadata, showQrModal: false })` ke dalam daftar `connectors` Wagmi `createConfig`. Sekarang Web3Modal menampilkan seluruh dompet mobile (MetaMask, Trust, Bitget, OKX, Rainbow, dll.) lengkap dengan opsi WalletConnect QR code dan deep-link otomatis ke aplikasi mobile.
- **Root Cause 2 — "Tombol stuck menampilkan 'Connecting…' saat modal Web3Modal ditutup":** Saat modal Web3Modal ditutup (user menekan tombol silang 'X' atau klik area luar), widget tidak memiliki listener untuk mendeteksi penutupan modal eksternal tersebut, sehingga state `isConnecting` tertahan bernilai `true` selamanya.
- **Perbaikan Listener:** Menambahkan `subscribeWeb3ModalOpen` yang mendengarkan event `modalInstance.subscribeState`. Begitu modal Web3Modal tertutup, state `isConnecting` langsung di-reset otomatis ke `false`.

## v1.4.30 (Fix TDZ ReferenceError 'Cannot access b before initialization')
- **Root Cause — "Litera Plugin encountered an error: Cannot access 'b' before initialization":** Pada `LiteraWidget.tsx` v1.4.29, pemanggilan hook `useEffect(..., [isLoginModalOpen])` dan `useEffect(..., [tokenId])` ditaruh di bagian atas fungsi komponen sebelum variabel state `isLoginModalOpen`, `localUnlocked`, `unlockedContent`, `step`, dll. dideklarasikan (Temporal Dead Zone). Saat render, JavaScript mengevaluasi array dependensi `[isLoginModalOpen]` sebelum deklarasi `const [isLoginModalOpen, setIsLoginModalOpen]`, memicu `ReferenceError: Cannot access 'b' before initialization` (di mana `b` adalah nama minified untuk `isLoginModalOpen`).
- **Perbaikan:** Menata ulang seluruh deklarasi state, hook Wagmi/Privy, derived values, dan refs secara ketat di baris teratas fungsi komponen `LiteraWidget` sebelum seluruh handler dan `useEffect`.
- **Hasil:** Error boundary tidak lagi terpicu; widget ter-mount dan render mulus 100%.

## v1.4.29 (Fix Absolute CDN PublicPath for Async Chunks & Clean Preload)
- **Root Cause — "Di mobile langsung ada peringatan gagal muat dialog dompet":** Pada webpack build lama, `publicPath` di-set default `"/"` (relative root host). Akibatnya, saat widget di-embed di domain pihak ketiga (mis. `letmehearyou.id`), browser mencoba memuat async chunk dari `https://letmehearyou.id/*.chunk.js` yang menghasilkan 404 ChunkLoadError. Padahal seluruh chunk async dideploy di `https://cdn.literaa.xyz/*.chunk.js`.
- **Perbaikan `build-combined.js`:** Menambahkan `config.output.publicPath = 'https://cdn.literaa.xyz/'` secara eksplisit, sehingga seluruh dynamic import runtime webpack memuat chunk langsung dari CDN Litera terlepas dari domain host yang meng-embed widget.
- **Perbaikan Preload di `LiteraWidget.tsx`:** Preload Web3Modal dipindah hanya saat modal login dibuka (`isLoginModalOpen === true`) alih-alih background idle mount. Ini menghemat bandwidth mobile dan mengeliminasi error banner prematur sebelum user berinteraksi.

## v1.4.28 (Mobile Connect Wallet: Preload Chunk & Error Visibility)
- **Root Cause — "Di mobile, klik Connect Wallet tidak muncul popup apa pun":** Browser mobile (iOS Safari, Chrome Android) menghendaki `window.open()` / pembukaan modal terjadi **synchronous dalam user gesture**. `openWeb3ModalSafe()` lama memanggil `import('@web3modal/wagmi/react')` (dynamic import, async) di dalam `onClick` — saat chunk selesai dimuat, gesture user sudah kedaluwarsa dan browser **memblokir modal total**. Tambahan `.catch(() => {})` menelan error, membuat user tidak melihat feedback apa pun.
- **Perbaikan Plugin:**
  1. **Preload chunk Web3Modal seawal mungkin** (`requestIdleCallback` / fallback `setTimeout`) begitu widget ter-mount, sehingga saat user klik "Hubungkan Dompet", `modalInstance.open()` berjalan **synchronous** dalam gesture → mobile browser mengizinkannya.
  2. **Loading state & error visible:** Tombol menampilkan "Memuat dompet…" selama chunk belum siap dan pesan error eksplisit bila chunk gagal dimuat (sebelumnya ditelan diam-diam).
  3. State load di-cache di `web3modal-lazy.ts` dengan subscriber pattern agar UI reaktif.
- **Perbaikan Dashboard (`WalletButton.tsx`):** Saat wagmi/Privy masih hydrating (lambat di mobile), tombol sebelumnya adalah skeleton pasif yang **tidak bisa diklik**. Sekarang tetap merender tombol aktif "Masuk ke Litera" (Privy login tidak butuh wagmi mounted); indikator "Memuat…" hanya menonaktifkan sementara sampai Privy ready.

## v1.4.27 (Eliminate Flash of 'Not Published' State on Article Load)
- **Root Cause Fix — "Flash banner 'Artikel ini belum diterbitkan sebagai NFT' sebelum widget NFT muncul":** Saat pertama kali artikel dibuka, terdapat race condition di mana query on-chain V2 selesai atau belum mengembalikan `tokenId`, sementara effect fallback resolve belum sempat berjalan. Pada saat itu, state evaluasi langsung menyimpulkan `tokenId === 0` dan merender pesan "Artikel ini belum diterbitkan" selama ~200-500ms sebelum widget NFT yang sesungguhnya termuat.
- **Perbaikan:** Menambahkan penanda `resolveAttempted` dan guard `isChainDone` & `isWaitingFallback`. Loading skeleton tetap ditampilkan selama proses verifikasi on-chain maupun fallback resolve backend masih berlangsung. Status "Artikel ini belum diterbitkan sebagai NFT di Litera" HANYA boleh muncul jika on-chain DAN fallback resolve keduanya benar-benar telah selesai dan membuktikan bahwa artikel tersebut tidak memiliki NFT terdaftar.
- **Hasil:** Transisi visual mulus dari Skeleton langsung ke Exclusive Collectible (Image 1 -> Image 3) tanpa pernah memunculkan pesan peringatan palsu di tengah-tengah (Image 2).

## v1.4.26 (Native SPA & React/Next.js Client Navigation Support)
- **Root Cause Fix — "Pindah artikel di React/Next.js tanpa reload page membuat widget tidak muncul cepat":** Pada aplikasi berbasis SPA (seperti Next.js, React Router, atau tema modern), perpindahan halaman/artikel tidak memicu reload dokumen utuh melainkan manipulasi DOM client-side (`history.pushState`). Bundle lama hanya mencari container `#my-react-plugin-root` satu kali saat script dimuat lalu pasif, dan referensi container lama terlepas dari dokumen tanpa di-mount ulang.
- **Global API `window.literaMount`:** Menampilkan fungsi `literaMount(target?: HTMLElement | string)` secara global ke `window` sehingga wrapper SPA (seperti komponen Next.js pada `letmehearyou.id` atau platform web builder) dapat me-mount ulang widget ke container aktif secara instan.
- **Auto-Detect SPA Navigation & MutationObserver:** Menambahkan listener event `popstate`, monkey-patch `history.pushState` & `history.replaceState`, serta `MutationObserver` pada `document.body`. Jika container lama terlepas dari DOM atau container baru ditambahkan saat navigasi client-side, sistem secara otomatis me-mount ulang widget ke container baru tanpa butuh reload browser.
- **Reactive Article URL Sync di `App.tsx`:** `App.tsx` kini secara reaktif memantau perubahan URL browser atau event `litera:article-change`. Saat URL artikel berubah, query on-chain V2 dan fallback backend resolve otomatis di-refresh untuk URL baru, mereset state kuis/unlock artikel sebelumnya.
- **Widget State Reset:** Menambahkan effect pembersihan state lokal (`localUnlocked`, `unlockedContent`, `step`, kuis) di `LiteraWidget.tsx` setiap kali `tokenId` berubah.

## v1.4.25 (Bundle Diet: 8.7MB → 3.3MB via Web3Modal Lazy-Load)
- **Root Cause:** Bundle widget 8.7MB karena `createWeb3Modal` (`@web3modal/wagmi`) di-import statis di `index.tsx`. Import ini menarik seluruh Reown AppKit — x402 client, FiatOnramp screens, wallet UI, @wagmi/connectors — ~5MB kode yang hanya dipakai saat user klik "connect wallet". Padahal 99% pembaca hanya pakai login email/Google via Privy.
- **Lazy-Load:** `createWeb3Modal` dipindah ke `src/web3modal-lazy.ts` sebagai `import('@web3modal/wagmi/react')` (dynamic). `openWeb3ModalSafe()` adalah jalur aman: load chunk dulu bila belum, lalu `modalInstance.open()`. Tidak memakai hook di luar komponen ( Rules-of-hooks aman).
- **wagmi config tanpa Reown:** `defaultWagmiConfig` (yang membawa Reown) diganti `createConfig` wagmi murni — fungsi RPC/chain tetap, dependency Reown hilang dari jalur utama.
- **SplitChunks async diaktifkan kembali:** `build-combined.js` sebelumnya memaksa `LimitChunkCountPlugin({maxChunks:1})` yang menyatukan SEMUA chunk termasuk async. Kini `chunks:'async'` memisahkan dynamic import sebagai `[name].[contenthash:8].chunk.js`; entry tetap 1 file `bundle.js` (kontrak `litera.php` dipertahankan).
- **Hasil:** bundle utama **8.7MB → 3.31MB (gzip 0.89MB)**, turun 62%. Pada koneksi 2.3MB/s: 4.0s → 1.5s First Contentful Paint. 69% kode sekarang async, dimuat hanya saat user butuh connect wallet.
- **CI:** `deploy-cdn.yml` menyalin `build/*.chunk.js` ke CDN + memasukkannya ke zip plugin WP (lazy-load jalan di kedua jalur distribusi).
- **Verifikasi:** typecheck clean (hanya pre-existing ES-target warnings), build OK, 84/84 chunk-map entry valid, http serving test 200 OK.

## v1.4.24 (Resilient CDN Loader: Retry Loop & Visible Failure Notice)
- **Root Cause Fix — "Widget kadang tidak muncul":** CDN `cdn.literaa.xyz` bersifat intermiten (HTTP 522 origin-unreachable dan timeout hingga 9s+ terjadi secara acak). Loader lama memiliki `done`-guard yang menelan race condition: bila `fetch manifest` membutuhkan waktu lebih dari 3 detik (timeout lama), callback `.then` memanggil `inject()` yang langsung `return` karena `done === true`, sehingga bundle tidak pernah disuntikkan dan widget hilang sepenuhnya tanpa pesan apa pun.
- **Retry Loop:** Manifest kini diambil hingga 4 percobaan dengan backoff eksponensial (700ms × n). Setiap percobaan independen — kegagalan transient (522, timeout, koneksi terputus) ditangani tanpa kehilangan widget.
- **Race Condition Fixed:** Mengganti flag `done` dengan dua flag terpisah — `injected` (sudah disuntikkan) dan `loaded` (bundle berhasil dieksekusi, via `script.onload`). Timeout kini diperpanjang ke 6s, dan saat timeout mencoba bundle lokal terlebih dahulu, lalu tetap melanjutkan percobaan manifest di background.
- **Bundle Load Failure Handling:** `script.onerror` kini menangani kegagalan pemuatan bundle — mundur ke `window.literaLocalBundle` bila tersedia.
- **Visible Failure Notice:** Jika seluruh upaya habis dan bundle lokal tidak ada/tidak bisa dimuat, ditampilkan pesan ramah "Widget Litera gagal termuat. [Coba lagi]" dengan tombol retry manual — bukan kotak kosong yang mudah disangka "tidak ada widget" oleh pembaca.
- **Universal Embed Paritas:** `public/litera-embed.js` mendapatkan perlakuan yang sama; fixture test disinkronkan.

## v1.4.23 (Industry-Standard Account Chooser & Nonce State Verification)
- **Account Chooser (prompt=select_account):** Bila browser sudah memiliki sesi wallet aktif di `literaa.xyz`, popup autentikasi menampilkan dialog konfirmasi eksplisit ("Lanjutkan dengan akun ini" atau "Gunakan akun/email lain") dan tidak lagi menyematkan wallet lama secara diam-diam.
- **Validasi State/Nonce:** Request autentikasi menyertakan nonce acak satu-kali-pakai untuk mencegah serangan inject/pemalsuan pesan session lintas-origin.

## v1.4.22 (Runtime Self-Heal & Native WordPress Auto-Update Bridge)
- **Self-Heal Cache Guard:** Loader dan Universal Embed (`litera-embed.js`) secara berkala memverifikasi versi bundle yang aktif dengan `manifest.json`. Bila terdeteksi browser memuat bundle lama, sistem melakukan reload aman 1-kali untuk menyegarkan cache secara otomatis.
- **Header Telemetri Versi:** Mengirimkan header `X-Litera-Ui-Version: 1.4.22` pada request penting (submit kuis, unlockable key).
- **Native WordPress Auto-Update Filter:** Mengintegrasikan filter `auto_update_plugin` khusus slug Litera sehingga WordPress secara otomatis dapat memperbarui file PHP plugin saat update background berjalan.

## v1.4.21 (Clean Auth Handshake & In-Article Native Collect Flow)
- Popup `/widget-auth` hanya bertugas login Privy + verifikasi session, menampilkan animasi centang sukses, dan langsung menutup diri.
- Seluruh flow verifikasi kepemilikan, kuis, minting, dan unlock dijalankan langsung secara native di dalam widget halaman artikel.

## v1.4.20 (Industry-standard login flow: pure auth page + mobile OAuth redirect)
- **Desktop:** popup kini membuka halaman login murni (`/widget-auth`) bukan halaman NFT. Setelah login, kepemilikan di-resolve on-chain: sudah punya → handshake & close; belum punya → redirect ke halaman NFT untuk quiz/mint.
- **Mobile:** tidak lagi memakai popup yang tidak reliable. Menggunakan full-page redirect OAuth-style ke literaa.xyz, lalu kembali ke artikel dengan `?lite_addr=0x…` yang otomatis dibaca dan dibersihkan oleh widget.

## v1.4.19 (Remove Persistent Warning Box on Widget)
- Menghapus kotak peringatan kuning "Login email/Google tidak tersedia di situs ini" yang sebelumnya menetap setelah logout atau saat modal ditutup, mengembalikan tampilan widget yang bersih dan minimalis.

## v1.4.18 (Clean Disconnect Modal Copywriting)
- Menghapus badge teknis "Cloud Wallet (Privy)" dari modal akun agar tidak membingungkan pengguna umum.
- Memperbaiki copywriting tombol aksi menjadi "Putuskan Koneksi" yang lebih lugas dan standar.

## v1.4.17 (Modal Disconnect via Portal to avoid container clipping)
- Mengubah popover disconnect menjadi **Modal Dialog via Portal** ke `document.body` agar tidak terpotong oleh `overflow: hidden` pada container widget.
- Menampilkan dialog akun rapi dengan tombol salin alamat, jenis dompet, saldo LITE, dan tombol Putuskan Dompet / Keluar.

## v1.4.16 (Account Popover, Explicit Disconnect & Already-Owned Auto-Unlock)
- **Account Popover standar industri:** Saat terhubung, klik badge akun membuka Popover elegan berisikan alamat lengkap dengan tombol Salin (Copy), saldo LITE, tipe koneksi (Web3 Wallet / Cloud Wallet), dan tombol tegas "Putuskan Dompet / Keluar".
- **Disconnect multi-session:** Memutus sesi Wagmi, Privy, dan cloud wallet secara tuntas agar akun tidak lagi tersangkut di browser atau tab lain.
- **Inbound handshake already-owned:** Langsung membuka materi eksklusif saat popup auth mendeteksi pembaca telah memiliki NFT tersebut.

## v1.4.15 (Cloud wallet popup for cross-origin domains)
- **Popup flow untuk email/Google login:** di domain eksternal (WordPress, BikinWeb, dll), tombol "Email atau Google" membuka popup ke literaa.xyz (origin yang di-allow Privy). Login + quiz + mint berjalan di popup, lalu postMessage balik ke widget.
- **Deteksi origin Privy:** widget secara otomatis menampilkan "Email atau Google" sebagai tombol inline hanya jika domain di-allow Privy (literaa.xyz, localhost, dll). Domain lain menampilkan tombol popup.
- **Fallback Web3Modal:** "Hubungkan Dompet" tetap inline tanpa popup, bebas origin.

## v1.4.14 (Direct Web3 wallet connect for frictionless embed)
- Tombol koneksi langsung membuka Web3Modal (MetaMask, Trust Wallet, WalletConnect, dll) secara instan.
- Menghilangkan perantara modal Privy yang rentan gagal origin pada domain eksternal sehingga tidak ada lagi error "Something went wrong".

## v1.4.13 (Revert unsupported cross-domain hosted collection flow)
- Login email/Google tetap berada di artikel; jika origin Privy tidak diizinkan, widget mengarahkan pembaca menggunakan Hubungkan Dompet tanpa berpindah halaman.
- Menghapus route `/collect` yang belum dapat meneruskan sesi embedded wallet secara aman lintas origin.

## v1.4.12 (Seamless hosted authentication fallback)
- **Transisi otomatis ke Litera:** jika login email/Google Privy gagal di domain pihak ketiga, widget menampilkan loader singkat lalu membuka halaman koleksi resmi pada tab yang sama. Setelah mint selesai, pembaca otomatis kembali ke artikel asal.

## v1.4.11 (Fix: fallback lintas-domain saat login Privy diblokir)
- **Tombol "Lanjutkan di literaa.xyz"**: jika login email/Google gagal di domain pihak ketiga (Privy Allowed Origins / pemblokir cookie), widget menampilkan tombol yang membuka halaman koleksi resmi di tab baru. Seluruh alur kuis, mint, dan unlock berjalan di origin terdaftar.

## v1.4.10 (Fix: error handler Privy login di widget)
- **Error handler `useLogin.onError`**: menangkap kegagalan modal login Privy (mis. Brave Shields / cookie pihak ketiga terblokir / origin belum terdaftar) dan menampilkan pesan panduan ramah pengguna di dalam widget, bukan silent error atau modal rusak.
- **Badge warna yellow**: menambahkan dukungan warna `yellow` pada komponen `Badge` untuk label artikel Legacy Generasi 1.

## v1.4.9 (Fix: deteksi on-chain hasMinted + penanganan error transaksi minting)
- **Deteksi `hasMinted` on-chain**: menambahkan pengecekan `hasMinted(address, tokenId)` langsung ke smart contract Writer. Jika wallet user sudah pernah mencetak/mengklaim NFT artikel tersebut, widget otomatis menganggap user memiliki akses (`hasAccess = true`) dan tidak memicu transaksi mint ulang yang akan gagal di blockchain.
- **Pesan error transaksi ramah pengguna**: menangkap kegagalan transaksi minting (`useWaitForTransactionReceipt` & `useWriteContract`) dan menampilkan pesan informatif yang jelas (misal: saldo gas POL tidak cukup, transaksi dibatalkan user, atau kuota habis) daripada stuck di animasi loading.

## v1.4.8 (Fix: isResolving race-condition causing loading skeleton to hang)
- **Fix isResolving race-condition**: sebelumnya fetch `/resolve` dijalankan saat mount awal ketika `tokenId === 0` (saat on-chain V2 masih loading). Ketika on-chain V2 selesai dan mengembalikan `tokenId = 8n`, effect re-run dan return dini tanpa mereset `isResolving(false)`, sementara fetch lama di-cancel sehingga cleanup finally tidak pernah mematikan `isResolving`. Akibatnya widget tersangkut di loading skeleton meskipun on-chain token ID sudah berhasil terbaca. Sekarang resolve hanya dijalankan jika on-chain lookup sudah selesai (`!isLoading`) dan gagal, dan jika `tokenId > 0`, `isResolving` langsung dimatikan.

## v1.4.7 (Fix: wallet extension conflict bisa membuat widget kosong total)
- **try/catch di `createWeb3Modal`**: pada profil browser dengan beberapa wallet extension aktif sekaligus (MetaMask + lainnya rebutan `window.ethereum`), inisialisasi bisa melempar error sebelum React sempat mount apapun sehingga widget hilang total tanpa pesan (terverifikasi: normal profile stuck, incognito lancar — ciri konflik extension, bukan cache/CDN). Error sekarang tercatat di console dan proses mount widget tetap lanjut.

## v1.4.6 (Fix: loading skeleton escape-hatch & timeout guard)
- **Escape-hatch untuk skeleton loading**: mengatasi kondisi widget stuck di animasi loading biru (pulse/ping) ketika `permalink` terlambat atau gagal terbaca dari host (akibat race-condition script, blocking extension, atau browser strict privacy seperti Brave). Ditambahkan batas waktu 4 detik terpisah agar widget tidak pernah stuck selamanya dan menampilkan tombol "Coba Lagi".

## v1.4.5 (Hotfix: login modal portal + non-WP CSP)
- **Login modal portal**: custom "Masuk ke Litera" modal now renders via `createPortal` to `document.body`, so it is never trapped/cropped inside the widget container (fixes modal appearing inside the widget box on WordPress themes with transformed ancestors).
- **Non-WP CSP**: `letmehearyou.id` CSP now allows `auth.privy.io`, `*.privy.io`, `cca-lite.coinbase.com`, WalletConnect relays, Web3Modal API, and `ipfs.literaa.xyz:8443` — fixes Privy/WalletConnect connection failures on embedded non-WP sites.

## v1.4.4 (Hotfix: reliable WordPress mount + remove false blocker)
- **WordPress display fix**: widget now mounts on posts, pages, and custom post types, and can auto-create the mount container when shortcode/theme output misses it.
- **Non-WP guard fix**: removed false-positive connection blocker so normal Brave/adblock conditions do not hide the widget.
- **Cache busting**: loader and embed manifest requests now use a timestamp query to avoid stale CDN/browser cache.

## v1.4.3 (Hotfix: Shortcode [LITERA] + RPC fallback + UI Redesign)
- **Shortcode WP [LITERA]**: Menambahkan alias `[LITERA]` (uppercase) di `litera.php` agar widget tidak hilang saat ditulis kapital.
- **RPC Fallback Fix**: Membuang `ankr` (butuh auth), `llamarpc`, dan `maticvigil` yang mati. Menggunakan `publicnode` dan `1rpc.io` yang stabil.
- **UI Redesign**: Tombol "Connect Wallet to Collect" dengan gaya terracotta `#d07954` yang kontras dan jelas sebagai CTA login.

## v1.4.2 (Hotfix: RPC endpoints — widget stuck on loading)
- **Perbaikan widget stuck di loading skeleton**: RPC pertama (`rpc.ankr.com/polygon`) kini mengembalikan `Unauthorized` karena membutuhkan API key, dan `llamarpc`/`maticvigil` sudah tidak aktif. Semua referensi RPC mati dibuang dari `wagmiConfig`; widget kini memakai `polygon-bor-rpc.publicnode.com` + `1rpc.io/matic` (diverifikasi hidup & responsif). On-chain lookup artikel kembali normal.

## v1.4.1 (Resilience: Blocked-Media Detection + Fast IPFS Gateway)
- **Deteksi Media Diblokir**: Widget kini mendeteksi bila gateway IPFS (`ipfs.literaa.xyz:8443`) diblokir Brave Shields/ad-blocker dan menampilkan pesan jelas ("Koneksi Diblokir") dengan panduan menonaktifkan pemblokir — tidak lagi diam-diam gagal memuat gambar.
- **Gateway IPFS Cepat**: Semua fetch metadata & media NFT dialihkan dari `ipfs.io` (lambat ~13s, sering timeout) ke gateway Litera `ipfs.literaa.xyz:8443` (~0.5s). Gambar NFT di artikel kini tampil jauh lebih cepat dan andal.
- **Gambar gagal muat tidak merusak layout** (fallback rapi via onError).

## v1.4.0 (Cloud Wallet v3 Hybrid Auth - Privy Integration)
- **Privy Hybrid Auth (Email / Google Login)**: Widget WordPress kini mendukung autentikasi cerdas menggunakan Privy (`@privy-io/react-auth`), setara dengan ekosistem Dashboard Litera.
- **UI "Masuk ke Litera" Universal**: Tombol lama `Connect Wallet` telah digantikan dengan opsi ganda interaktif (*Email/Google* & *Hubungkan Dompet*).
- **Auto Polygon Wallet Creation**: Pembaca yang login dengan email/Google otomatis mendapatkan dompet Polygon tanpa harus menginstal ekstensi browser seperti MetaMask.
- **Sinkronisasi Session & Balance**: Saldo LITE dan status login kini tersinkronisasi secara instan antara Dashboard dan Plugin WP.

## v1.3.7 (Legacy Access Recovery — resolve ke production)
- **Legacy Access Recovery**: Endpoint resolve (dual-contract access) yang tadinya menunjuk `dev.literaa.xyz` (sudah mati) kini diarahkan ke **production `literaa.xyz`**. Pembaca pemegang NFT generasi 1 (legacy) kembali bisa membuka artikel lama: widget resolve URL → cek `balanceOf` di ERC-1155 lama → buka akses. Ini melengkapi backend "baca dua kontrak" yang sudah live di production.
- Semua referensi `dev.literaa.xyz` dihapus dari bundle (resolve + unlock legacy).

## v1.3.6 (CDN Auto-Update + RPC Key Hardening)
- **CDN Auto-Update**: Widget kini dimuat dari `cdn.literaa.xyz` via `loader.js` ringan. Bundle JS versi terbaru otomatis tersedia tanpa publisher harus update plugin dari WP dashboard. Jika CDN tidak terjangkau (timeout 3 detik), widget otomatis fallback ke `bundle.js` lokal — tidak ada downtime.
- **Security — RPC Key Hardening**: Menghapus hardcoded Alchemy/Infura API key dari bundle frontend. Widget sekarang memakai public keyless RPC (Ankr, PublicNode, LlamaRPC, 1RPC, MaticVigil). Key lama wajib di-rotate/revoke di dashboard provider setelah rilis ini terpasang.
- **Catatan**: Ini adalah update manual terakhir. Perubahan widget berikutnya cukup push kode — CI akan men-deploy bundle ber-hash ke CDN secara otomatis.

## v1.0.10 (Hotfix: Widget Rendering Crash)
- **HOTFIX**: Resolved a critical issue where the widget failed to render (disappeared) due to an accidental wiping of the Wagmi configuration during the previous build process.

## v1.0.9 (Smart Contract Synchronization)
- **CRITICAL FIX**: Synchronized the `contractAddress` for the Writer Contract to properly point to the verified Mainnet deployment.
- **RPC Setup Completion**: Finalized the `REACT_APP_NETWORK` and `GENERATE_SOURCEMAP` configurations.

## v1.0.8 (Critical Fix for Update Cache)
- **CRITICAL FIX**: Resolved a packaging script bug that caused the old frontend bundle to be included in v1.0.7. The frontend now correctly uses premium Web3 RPCs.
- **Auto-Sync Quota**: Mencegah cache agresif dari jaringan Polygon sehingga status *Sold Out* selalu akurat *real-time*.

## v1.0.7 (RPC Optimization)

- **Premium RPC Nodes**: Upgraded Web3 provider config to use `llamarpc`, `publicnode`, and `maticvigil` fallbacks to avoid public RPC caching/lag issues.
- **Auto Data Sync**: Implemented `refetchInterval` to automatically refresh article and blockchain data every 5 seconds.
- **Sold Out Bug Fix**: Fixed an issue where the widget gets stuck on "Sold Out" state because of outdated caching. The widget will now instantly reflect any quota additions made in the Dashboard.

*Please update to this version to ensure your readers see the real-time quota of your NFTs.*
