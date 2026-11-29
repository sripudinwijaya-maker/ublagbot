# DhenLee AI Multi Runner — Browsa + Hyperbrowser

Aplikasi Vercel ini menjalankan prompt melalui beberapa API key. Setiap key memilih provider-nya sendiri, jadi Browsa dan Hyperbrowser dapat dipakai bersama pada satu run. Daftar API menampilkan nomor API, provider, dan status dalam satu baris.

## Provider dan endpoint

Browsa task dibuat melalui `https://browsa.io/v1/tasks` dan statusnya dibaca dari `GET /v1/jobs/{id}`. Key Browsa menggunakan format `agt_live_` diikuti 24 karakter hex; buat atau kelola di [dashboard Browsa](https://app.browsa.io/dashboard/keys). Model hosted: `browsa-fast`, `browsa`, dan `browsa-smart`.

Hyperbrowser menggunakan endpoint resmi Browser Use `POST https://api.hyperbrowser.ai/api/task/browser-use`, kemudian membaca status dan hasil dari `GET /api/task/browser-use/{id}`. Autentikasi dikirim server-side lewat header `x-api-key`. Aplikasi dikunci ke model `gpt-6.1-terra` sesuai permintaan. Catatan: ID ini tidak tercantum dalam daftar model Browser Use publik yang diperiksa; bila API menolak, pastikan akses model tersebut tersedia pada akun Hyperbrowser.

Live View memakai URL yang dikembalikan masing-masing provider dan hanya menerima HTTPS dari domain provider. Tautan dibuka manual di tab baru. Jangan membagikan URL Live View.

## Menjalankan

Ekstrak ZIP, unggah isi folder `dhenlee` ke repository, lalu import repository ke Vercel dan deploy. Pada Menu API, pilih server untuk key yang sedang ditambahkan, masukkan API key, kemudian tambahkan. Jika mengimpor TXT, setiap baris dianggap key untuk server yang sedang dipilih. Setelah itu tulis prompt dan jalankan.

Untuk Hyperbrowser, key diteruskan ke server `api.hyperbrowser.ai`; untuk Browsa, key diteruskan ke `browsa.io`. Key disimpan di `localStorage` browser tanpa enkripsi, jadi jangan gunakan perangkat bersama. Setiap API key terpilih memulai task sendiri dan biaya/concurrency mengikuti akun provider masing-masing.

Task dipantau tiap 3,5 detik hingga maksimal 10 menit. Max steps default 20 dengan batas 100. Gunakan hanya akun dan situs yang berwenang diakses.

## Dokumentasi

- [Browsa API](https://browsa.io/docs) dan [OpenAPI](https://browsa.io/openapi.yaml)
- [Hyperbrowser Browser Use](https://hyperbrowser.ai/docs/agents/browser-use), [start task](https://hyperbrowser.ai/docs/api-reference/start-a-browser-use-task), dan [status/hasil](https://hyperbrowser.ai/docs/api-reference/get-browser-use-task-status-and-results)
