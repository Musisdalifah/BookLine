# BookLine — Online Bookstore

BookLine adalah starter project toko buku online berbasis React + Vite, Supabase PostgreSQL/Auth/Storage, dan Vercel. Tema visual: dark green, cream, gold. Logo dibuat sebagai SVG inline; dua huruf O divisualisasikan sebagai kacamata.

## Fitur yang sudah disiapkan
- Homepage, katalog, pencarian judul/penulis, filter kategori, detail buku.
- Registrasi/login Supabase Auth.
- Keranjang belanja sisi client.
- Checkout dengan transfer manual (upload bukti opsional) dan COD.
- Riwayat pesanan pelanggan.
- Admin: ringkasan, tambah/edit/hapus buku, stok, kategori, pesanan, status pesanan, moderasi ulasan.
- Ulasan pelanggan pada detail buku (pelanggan harus memiliki pesanan selesai untuk buku tersebut).
- Supabase Storage untuk sampul buku dan bukti pembayaran.
- Animasi entrance/scroll/hover dengan Framer Motion.

## 1. Persiapan
Install Node.js LTS dan Git. Buka terminal di folder project:

```bash
npm install
npm run dev
```

## 2. Buat project Supabase
1. Buka https://supabase.com dan buat project baru.
2. Masuk ke **SQL Editor** → **New query**.
3. Buka `supabase/schema.sql`, salin seluruh isinya, lalu Run.
4. Buka **Project Settings → API**. Salin Project URL dan `anon` / publishable key.
5. Buat file `.env` di root project dengan isi:

```env
VITE_SUPABASE_URL=https://PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

Jangan pernah memasukkan `service_role` key ke frontend, GitHub, atau Vercel.

## 3. Buat akun admin
1. Jalankan website, pilih Register, lalu buat akun menggunakan email kamu.
2. Jika email confirmation aktif, verifikasi email terlebih dahulu.
3. Di Supabase → Authentication → Users, salin UUID akun tersebut.
4. Di SQL Editor jalankan perintah berikut dengan UUID akunmu:

```sql
update public.profiles
set role = 'admin'
where id = 'GANTI_DENGAN_UUID_AKUN_ADMIN';
```

5. Logout lalu login kembali agar role admin dimuat. Halaman admin ada di `/admin`.

## 4. Tambahkan buku
Login dengan akun admin, buka `/admin`, lalu tab Kelola buku. Tambahkan buku dan sampulnya. Kategori awal sudah dibuat oleh SQL. Data buku disimpan di PostgreSQL dan gambar di bucket `book-covers`.

## 5. Atur rekening transfer
Sebelum menerima pesanan nyata, ubah bagian informasi rekening di `src/pages/Checkout.jsx` pada komponen `bank-info`. Isi nama bank, nomor rekening, dan nama pemilik rekening resmi toko. Saat ini bukti transfer bersifat opsional dan pembayaran perlu diverifikasi admin secara manual.

## 6. Jalankan dan build lokal
```bash
npm run dev
npm run build
npm run preview
```

## 7. Upload ke GitHub
1. Buat repository baru di GitHub, misalnya `bookline-storefront`.
2. Pastikan `.env` tidak ikut di-commit (sudah masuk `.gitignore`).
3. Jalankan dari folder project:

```bash
git init
git add .
git commit -m "Initial BookLine bookstore"
git branch -M main
git remote add origin https://github.com/USERNAME/bookline-storefront.git
git push -u origin main
```

Ganti URL remote dengan URL repository milikmu.

## 8. Deploy ke Vercel
1. Buka https://vercel.com dan login menggunakan GitHub.
2. Pilih **Add New → Project**, lalu import repository BookLine.
3. Framework preset: Vite. Build command `npm run build`, output directory `dist`.
4. Di **Environment Variables**, tambahkan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` dengan nilai yang sama seperti `.env`.
5. Klik Deploy. Setiap push ke branch utama akan memicu deployment baru.
6. Di Supabase → Authentication → URL Configuration, atur **Site URL** ke domain Vercel dan tambahkan URL preview/development yang digunakan ke **Redirect URLs** bila diperlukan.

## 9. Catatan penting sebelum produksi
- Ini starter project untuk tugas/prototipe. Uji alur checkout, stok, dan RLS dengan akun customer dan admin terpisah sebelum demo.
- Checkout membuat row order lalu row order_items melalui dua request. Untuk toko produksi, pindahkan pembuatan order + validasi harga/stok ke satu PostgreSQL RPC/transaction agar benar-benar atomik dan jangan mempercayai total harga dari browser.
- Stok dikurangi oleh trigger ketika item pesanan disimpan. Pesanan yang dibatalkan memerlukan proses pengembalian stok; belum otomatis diimplementasikan.
- Ongkir belum dihitung. Tambahkan kurir/ongkir bila diperlukan.
- Nomor rekening belum diisi. Isi data rekening resmi sebelum menerima pembayaran.
- Bukti transfer opsional pada prototipe; untuk operasional nyata, jadikan wajib dan tambahkan proses verifikasi pembayaran.
- Status pesanan diubah admin. Pembayaran transfer tidak otomatis terverifikasi.
- Untuk review, pelanggan hanya dapat mengirim ulasan setelah pesanan yang memuat buku tersebut berstatus `completed`.
- Untuk keamanan, jangan pernah expose Supabase service role key di browser.
