# Portfolio — Gani Gustio

Website portofolio pribadi Gani Gustio, seorang Full Stack Developer. Frontend React + Vite yang di-prerender, backend kecil Express.js untuk form kontak.

## Tentang

- **Hero** dengan nama besar, parallax berlapis, dan kartu ID bertali yang bisa ditarik, dilempar, dan dibalik
- **Proyek** dalam panel bertumpuk saat di-scroll, detail berisi fitur dan teknologi
- **Sertifikat** yang bisa diperbesar
- **Keahlian** per bagian dengan kartu yang miring mengikuti kursor
- **Form kontak** yang dikirim lewat API Express, langsung masuk ke email
- **Chat global realtime** menggunakan Firebase Firestore

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, anime.js, font Inter
- **Backend:** Express.js (jalan sebagai Vercel Function di `/api`)
- **Realtime Database:** Firebase Firestore

## Menjalankan Proyek

```bash
npm install --legacy-peer-deps
npm run dev:api   # API Express di http://localhost:8787
npm run dev       # Vite, /api diteruskan ke API di atas
```

Tes API dan build production:

```bash
npm test
npm run build
```

## Kontak

- Email: ghanigustio28@gmail.com
- Instagram: [@ganzeventeen](https://instagram.com/ganzeventeen)
- LinkedIn: [Gani Gustio](https://www.linkedin.com/in/gani-gustioa75a393b6)

---

© 2026 Gani Gustio. Dibuat dengan React, Tailwind CSS & Express.
