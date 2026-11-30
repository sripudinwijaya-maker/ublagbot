# DhenLee AI Multi Runner — Server A

Aplikasi Vercel ini menjalankan prompt melalui satu atau lebih API key Server A. Monitor menampilkan status, progress, hasil yang sedang diproses, dan output akhir dari tiap API key dalam panel yang sama.

## Server dan model

Task dimulai melalui `POST https://browsa.io/v1/tasks` dan dipantau melalui `GET /v1/jobs/{id}`. API key harus berformat `agt_live_` diikuti 24 karakter hex. Kelola key melalui [dashboard Browsa](https://app.browsa.io/dashboard/keys). Model yang tersedia: `browsa-fast`, `browsa`, dan `browsa-smart`.

## Menjalankan

Ekstrak ZIP, unggah isi folder `dhenlee` ke repository, lalu import repository ke Vercel dan deploy. Tambahkan API key Server A di menu API, tulis prompt, pilih model, lalu tekan **Kirim**. Semua key yang tersimpan akan dijalankan secara paralel.

API key disimpan di `localStorage` browser tanpa enkripsi. Hindari perangkat bersama dan hapus key setelah selesai. API key lama yang bukan berformat Server A akan diabaikan dan dibersihkan dari daftar lokal saat aplikasi dibuka.

Polling status dilakukan tiap 3,5 detik hingga maksimal 10 menit. Max steps default 20 dan batas validasi 100. Gunakan hanya akun dan situs yang berwenang diakses.

## Dokumentasi

- [Browsa API](https://browsa.io/docs) dan [OpenAPI](https://browsa.io/openapi.yaml)
