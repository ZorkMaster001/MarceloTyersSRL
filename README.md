<div align="center">

<img src="public/img/logo-lg.webp" alt="Marcelo Tyres SRL" width="420" />

# Marcelo Tyres SRL — site de prezentare

**Anvelope OTR și agricole · Reșapare anvelope camion · Service pe teren**
Techirghiol (CT) · Abrud (AB) · 0728 290 270

![Next.js](https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-149eca?logo=react)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8?logo=tailwindcss)
![Three.js](https://img.shields.io/badge/Three.js-WebGL-000?logo=threedotjs)
![Vercel](https://img.shields.io/badge/deploy-Vercel-000?logo=vercel)

</div>

---

## Ce conține

| Secțiune | Ce face |
|---|---|
| **Preloader + intro** | Roată 3D (Three.js) care rulează în ecranul de încărcare, apoi „camera” trece în hero |
| **Intro pe scroll** | Video derulat cadru cu cadru (150 de cadre WebP), logo-ul zboară în navbar la final |
| **Servicii** | Anvelope OTR/agricole, reșapare camion și OTR, service, reparații, livrare și montaj |
| **Gama** | Anvelope OTR, camion, reșapate — fiecare cu buton direct spre cererea de ofertă |
| **Încredere** | Vechime, diplome (video), insigne de încredere |
| **Reels** | Clipuri scurte de pe teren: livrare, service OTR, reparații |
| **Cerere de ofertă** | Formular în 3 pași |
| **Contact rapid** | Buton flotant: telefon / WhatsApp (bottom sheet pe mobil) |

Pe telefoane fără WebGL roata devine 2D, cu aceeași coregrafie. Cu *reduced motion* intro-ul e sărit.

## Tehnologii

- **Next.js 16** (App Router, Turbopack, Cache Components), **React 19**, **TypeScript**
- **Tailwind CSS 4**
- **GSAP + ScrollTrigger**, **Lenis** (scroll fin), **Motion**
- **Three.js / React Three Fiber / Drei** pentru roata 3D

## Rulare locală

```bash
npm install
npm run dev        # http://localhost:3000
```

Build de producție, exact ca pe server:

```bash
npm run build
npm start
```

> Testare pe telefon în aceeași rețea Wi-Fi: adaugă IP-ul laptopului în `allowedDevOrigins` din `next.config.ts`.

## Deploy

### Vercel (acum)

1. [vercel.com/new](https://vercel.com/new) → *Import Git Repository* → `MarceloTyersSRL`
2. Framework: **Next.js** (detectat automat), fără alte setări
3. *Deploy*. Fiecare `git push` pe `main` publică automat o versiune nouă.

### Domeniu propriu / alt host (mai târziu)

- Pe Vercel: *Settings → Domains* → adaugă domeniul și setează DNS-ul cum îți arată acolo.
- Setează variabila de mediu `NEXT_PUBLIC_SITE_URL=https://domeniul-tau.ro`
  (folosită pentru link-urile din preview-urile WhatsApp / Facebook).
- Pe un VPS sau alt host cu Node.js ≥ 20: `npm ci && npm run build && npm start` (port 3000, pus în spatele unui Nginx / Caddy).

## Structură

```
src/
  app/            layout, pagina principală, iconițe, stiluri globale
  components/     secțiunile site-ului (HeroIntro, Sections, Trust, Reels, Offer, Footer…)
    intro/        scena 3D a roții
public/
  intro/sm|lg/    cadrele videoului de intro (mobil / desktop)
  img/brand/      identitatea vizuală (iconițe, fundaluri, pași)
  video/          clipuri comprimate (mp4 / webm + postere)
```

---

<div align="center">
© Marcelo Tyres SRL. Toate drepturile rezervate.
</div>
