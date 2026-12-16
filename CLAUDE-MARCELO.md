Continuă în C:\React\site tudi\marcelo-tyres pe codex/seo-20261214. Citește AGENTS.md, documentația Next.js locală relevantă, ADMIN.md și LANSARE-SEO.md. Verifică git status și log. Scrie doar în repo, commit-uri locale mici în română. Fără push, deploy sau activarea facturării fără acordul proprietarului.

## Stare (14 dec 2026, Claude)

Panoul /admin a fost refăcut ca CRM:
- `src/app/admin`: Desk (schelet, sincronizare, rute #view/id), Inbox, Clients, Orders, Stats, Settings, Login, parts.
- `src/app/api/admin/route.ts`: acțiunile sync, thread, stats, contact.*, order.*, send, wa.*, device.*.
- `src/lib/desk`:
  - `db`: emulator / Vercel OIDC / cheie JSON;
  - `auth`: sesiuni semnate, mai multe passkey-uri, cod de activare din Vercel sau Firestore;
  - `meta`: verificare WhatsApp pas cu pas;
  - `messages`.

Model Firestore:
- `contacts/{telefon}` + `messages`;
- `orders/{id}`, cu ștergere logică prin `deleted`;
- `traffic/{zi}`;
- `private/keyring` (secret, epocă, chei), `private/setup`, `private/whatsapp`;
- `audit`, `limits`.

Nu sunt necesari indecși compuși.

Teste:
- `npm run lint`, `npm run build`;
- `npm run test:admin` (cu `ADMIN_SCREENSHOT=1` salvează capturi în `.next/qa`);
- `node scripts/verifica-seo.mjs`.

Toate au trecut la ultimul commit.

## Făcut în cloud (14 dec 2026)
- Firebase CLI autentificat local (.firebase/config, contul proiectului). Firestore (default) europe-west3: reguli private verificate, protecția la ștergere ACTIVĂ, baza goală (fără date de test).
- Google: `npm run google:configurare -- --echipa zorkmaster001s-projects --aplica` rulat. Contul panou-site@marcelo-tyres-srl.iam.gserviceaccount.com are 0 chei, doar roles/datastore.user; WIF pool „vercel” / provider „vercel-oidc” (issuer https://oidc.vercel.com/zorkmaster001s-projects) acceptă doar proiectul prj_Nng41AWbHrO9tQSA7mlAbY9tl1Bh în production.
- Vercel (Production): GCP_WORKLOAD_PROVIDER și GCP_SERVICE_ACCOUNT setate; OIDC federation Enabled, issuer mode team.

## Lansat (16 dec 2026)
- Domeniul marcelo-tyres.eu (Namecheap, cont marcelotyresty): A @ 216.198.79.1 și 64.29.17.1, CNAME www → 5a5a538d2784639b.vercel-dns-017.com.
- Vercel Production: ADMIN_ORIGIN și NEXT_PUBLIC_SITE_URL = https://marcelo-tyres.eu. main = producție.
- Lanțul OIDC → Firestore verificat live: /api/admin răspunde, încă fără niciun dispozitiv înregistrat.
- Roata din hero: `node scripts/verifica-roata.mjs <adresa>` verifică șase situații (fără WebGL, animații oprite etc.).
- Panou: „Intră cu Google” verificat live cu marcelotyres@gmail.com (src/lib/desk/google.ts). Search Console: domeniu confirmat, sitemap trimis, indexare cerută pentru 9 pagini; IndexNow: scripts/indexnow.mjs.
- Previzualizarea linkurilor: /api/share/[pagina], doar pentru WhatsApp, Facebook etc. (next.config.ts).
- Rămâne: WhatsApp (nu adăuga 0728 290 270 în Cloud API fără coexistence, vezi ADMIN.md). Lista de mai jos e cea veche.

## Rămas
1. Domeniul; apoi ADMIN_ORIGIN=https://domeniu în Vercel Production; NEXT_PUBLIC_SITE_URL (vezi LANSARE-SEO.md).
2. Push + merge în main (= deploy Vercel), doar cu acordul proprietarului. Lanțul OIDC → Firestore se poate verifica abia pe producție (condiția acceptă doar environment=production): deschide /admin, apoi `npm run admin:cod`.
3. Aplicația Meta + variabilele WA_* (ghidul e în panou → Setări).
