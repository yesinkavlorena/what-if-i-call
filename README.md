# Lirik jadi kode

Animasi teks yang "diketik" seperti kode, dengan kamera 3D yang bergerak halus
(berputar, zoom, dan sedikit motion blur) dan lagu sebagai pengiring.
Dibuat dengan React + Vite. Ukuran layar mengikuti jendela browser (landscape maupun portrait).

## Menjalankan

```bash
npm install
npm run dev      # buka alamat yang muncul (biasanya http://localhost:5173)
```

Klik **PLAY**. Tombol: `Spasi` jeda/lanjut, `R` ulang, `F` layar penuh.

## Mengisi baris (satu-satunya file yang perlu diedit)

Buka `src/lyrics.js`, ganti isi `LYRICS`:

```js
export const LYRICS = [
  { t: 1.07, text: '...' },   // t = detik mulai baris itu
  { t: 5.07, text: '...' },
]
```

- `text` boleh **sudah berupa sintaks** (kode apa adanya, hanya diwarnai), atau **teks biasa**
  yang akan diubah otomatis jadi gaya kode.
- Jumlah baris bebas. Urutkan dari `t` terkecil.
- `WATERMARK` = komentar di paling atas layar (sekarang `// belong to adin`).

### Prompt untuk AI lain

> Ubah teks berikut menjadi baris-baris sintaks Rust (satu baris teks = satu baris kode,
> boleh pakai `if`, `loop`, `Option`, `return`, rantai method `a.b(c)`, dsb.).
> Keluarkan HANYA array JavaScript dengan format `{ t: <detik>, text: '<baris kode>' }`.
> Waktu `t` dibagi rata dari 0 sampai <durasi lagu> detik. Teksnya: ...

Lalu tempel hasilnya ke `LYRICS` dan geser nilai `t` sampai pas dengan lagunya.

## Menyetel kamera

Di `src/App.jsx`:
- `SHOTS` = gaya kamera per baris (`rx` condong, `ry` menoleh, `rz` miring, `z` zoom, `px/py` geser).
- `SMOOTH_TIME` = kelembutan gerak (makin besar makin lembut).
- `BLUR_MAX` = batas motion blur dalam px (0 untuk mematikan).

## Deploy ke GitHub Pages

1. Unggah proyek ke GitHub (cabang `main`).
2. Di repo: **Settings → Pages → Source: GitHub Actions**.
3. Setiap `git push`, workflow di `.github/workflows/deploy.yml` otomatis build dan publish.

> Catatan: `public/lagu.mp3` ikut terunggah. Kalau lagunya milik orang lain (berhak cipta),
> pertimbangkan repo **private**, atau jangan unggah mp3-nya dan pakai file lokal saja,
> karena GitHub Pages bersifat publik.
