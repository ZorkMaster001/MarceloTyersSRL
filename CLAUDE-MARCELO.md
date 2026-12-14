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

## Depinde de proprietar (nefăcut încă)

1. `npm run firebase:login`, apoi `npm run google:configurare -- --echipa <slug> [--aplica]`. Scriptul creează un cont de serviciu fără cheie, cu rol Cloud Datastore User și WIF doar pentru proiectul Vercel `marcelo-tyres` în Production. E acces persistent, așa că trebuie cerut acordul înainte de `--aplica`.
2. Variabile de mediu Vercel (doar Production): `ADMIN_ORIGIN`, `GCP_WORKLOAD_PROVIDER`, `GCP_SERVICE_ACCOUNT`; mai târziu cele `WA_*`.
3. Domeniul, publicarea și `npm run admin:cod` pentru prima intrare.
4. Aplicația Meta și numărul 0728 290 270 (verificare coexistence).
