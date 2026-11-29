# DhenLee AI Multi Runner — Browsa API

Aplikasi Vercel untuk menjalankan prompt melalui beberapa Browsa API key secara terpisah, memantau job, dan mengumpulkan hasil.

## Integrasi Browsa

- Backend mengirim request server-side ke `https://browsa.io/v1/tasks` dengan header `X-API-Key` dan mengambil status dari `GET /v1/jobs/{id}`.
- Key harus berupa Browsa API key berawalan `agt_live_`; buat atau kelola key di [dashboard Browsa](https://app.browsa.io/dashboard/keys).
- Model hosted yang tersedia di menu adalah `browsa`, `browsa-fast`, dan `browsa-smart`. Model/provider lainnya dapat dimasukkan sebagai ID khusus jika workspace memiliki key LLM yang tersimpan sesuai dokumentasi Browsa.
- API server adalah `https://browsa.io`; `https://app.browsa.io/` adalah dashboard/aplikasi, bukan base URL endpoint API.
- `live_url` Browsa ditampilkan di iframe ketika tersedia. Tautan Live View bersifat sensitif: jangan membagikannya kepada pihak yang tidak dipercaya.
- API key tidak disertakan ke layanan lain selain API Browsa. Frontend aplikasi ini masih menyimpan key di `localStorage` browser, yang tidak dienkripsi.

## Deploy ke Vercel

1. Ekstrak ZIP ini dan unggah isi folder `dhenlee` ke repository (file `package.json` harus berada di root repository).
2. Import repository di Vercel, pilih Node.js, lalu deploy.
3. Buka situs dan masukkan satu atau lebih Browsa API key dari dashboard.
4. Pilih tier/model, tulis prompt, lalu jalankan.

## Penggunaan dan batasan

- Setiap key terpilih membuat satu task Browsa sendiri; biaya, credits, batas concurrent task, dan batas akun mengikuti workspace Browsa.
- Default model adalah `browsa-fast`, reasoning `medium`, dan maksimal 20 langkah. Max steps dapat diatur hingga 100.
- Task dipoll setiap 3,5 detik selama maksimal 10 menit. Job yang lebih lama perlu diperiksa di dashboard Browsa.
- Aplikasi ini tidak lagi memakai pilihan agent/provider khusus Hyperbrowser. Browsa menentukan framework browser untuk AI task di sisi layanannya.
- Shortcut Generate Key Hyperbrowser dan prompt pendaftarannya telah dihapus.
- Jangan masukkan password, OTP, cookie, atau token login website ke prompt. Gunakan hanya akun/situs yang Anda berwenang akses.

## Referensi

- [Dokumentasi API Browsa](https://browsa.io/docs)
- [Spesifikasi OpenAPI Browsa](https://browsa.io/openapi.yaml)
- [Dashboard API keys Browsa](https://app.browsa.io/dashboard/keys)
