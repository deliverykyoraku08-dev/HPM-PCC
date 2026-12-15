# HPM Label & Delivery Monitoring System (Supabase + Vercel)

Aplikasi web monitoring delivery, import data Weekly/PCC/SLIP, rekap matriks bulanan, dan pencetakan label PCC serta dokumen SLIP HPM.

## Cara Setup & Deploy

1. **Isi Koneksi Supabase**:
   Buka file `config.js`, lalu ganti `YOUR_SUPABASE_URL` dan `YOUR_SUPABASE_ANON_KEY` dengan kunci dari project **HPM PCC** di Supabase (`Project Settings -> Data API`).
2. **Upload ke GitHub**:
   Upload seluruh file di dalam folder ini ke repository GitHub Anda.
3. **Deploy ke Vercel**:
   Import repository GitHub tersebut di Vercel (Framework Preset: `Other`, Root Directory: `./`), lalu klik **Deploy**.
