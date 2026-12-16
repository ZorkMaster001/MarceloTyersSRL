# Administrarea Marcelo Tyres

Panoul e la `/admin` pe domeniul firmei. E un mic CRM:

- **Conversații:** mesajele WhatsApp ale clienților și răspunsurile date din panou.
- **Clienți:** fișe cu notițe și etichete. Clienții se pot adăuga și manual, pentru cei care sună.
- **Comenzi:** oricâte per client, pe etape (Nou → Ofertat → Confirmat → În livrare → Livrat / Anulat), cu istoric și dată de livrare.
- **Statistici:** vizite, clickuri pe WhatsApp și telefon, comenzi.

Intrarea se face cu **„Intră cu Google”**, doar pentru adresele din `ADMIN_GOOGLE_EMAILS` (Vercel, Production; separate prin virgulă, apoi Redeploy). Ca alternativă, fără parolă, cu passkey: amprenta, fața sau PIN-ul dispozitivului. Clientul OAuth se configurează cu `node scripts/configureaza-intrarea-google.mjs <adresa>`. Siguranța panoului depinde de contul Google: ține pornită verificarea în doi pași. Pagina nu apare în Google.

## Ce face proprietarul (o singură dată)

### 1. Baza de date: legătura Vercel → Firestore, fără cheie

Proiectul Firebase `marcelo-tyres-srl` există deja (Firestore în Frankfurt, plan gratuit Spark, reguli care blochează tot accesul direct).

```
npm run firebase:login                                     # te autentifici o dată cu contul Google al proiectului
npm run google:configurare -- --echipa <slug-vercel>       # arată ce se creează, nu schimbă nimic
npm run google:configurare -- --echipa <slug-vercel> --aplica
```

`<slug-vercel>` e partea din adresa `vercel.com/<slug>` a echipei care deține proiectul `marcelo-tyres`.

Scriptul creează un cont de serviciu **fără cheie**. Contul are un singur rol, Cloud Datastore User, și poate fi folosit **doar** de funcțiile proiectului Vercel `marcelo-tyres`, în mediul Production. Totul e gratuit.

La final scriptul afișează două valori. Pune-le în Vercel → Settings → Environment Variables, doar la Production:

| Variabilă | De unde |
|---|---|
| `ADMIN_ORIGIN` | `https://domeniul.ro`, fără slash la final |
| `GCP_WORKLOAD_PROVIDER` | afișată de script |
| `GCP_SERVICE_ACCOUNT` | afișată de script |

În Vercel → Settings → Security, opțiunea „Secure backend access with OIDC federation” trebuie să fie Enabled, cu Issuer Mode = Team. Apoi apasă Redeploy.

Varianta de rezervă, nerecomandată: `FIREBASE_SERVICE_ACCOUNT`, cu JSON-ul unei chei de cont de serviciu, marcat ca Sensitive. Când ambele variante sunt setate, OIDC are prioritate.

### 2. Prima intrare în panou

```
npm run admin:cod
```

Comanda afișează un cod valabil 30 de minute, de o singură folosință. Nu e nevoie de redeploy.

1. Deschide `https://domeniul.ro/admin` și alege „Prima activare sau dispozitiv pierdut”.
2. Lipește codul și confirmă cu amprenta, fața sau PIN-ul.
3. Din **Setări → Dispozitive cu acces → Adaugă un dispozitiv**, adaugă și telefonul. Pe computer alegi „Folosește un telefon” și scanezi codul QR.

Dacă pierzi toate dispozitivele, rulezi `npm run admin:cod` din nou: același cod servește și la recuperare.

Varianta fără CLI: generezi codul cu `node scripts/admin-setup.mjs`, pui `ADMIN_SETUP_HASH` în Vercel și faci redeploy. Merge doar cât nu există nicio cheie. După activare, șterge variabila.

### 3. WhatsApp Business

Panoul are în **Setări → WhatsApp Business** un ghid pas cu pas, cu verificări live. Pe scurt:

1. Creează în [Meta for Developers](https://developers.facebook.com/apps) o aplicație de tip Business, cu produsul WhatsApp. Adaugă numărul **0728 290 270**.
   - Înainte, verifică dacă numărul poate rămâne și în aplicația WhatsApp Business de pe telefon (modul „coexistence”).
   - Atenție: modul „coexistence” trece prin Embedded Signup, printr-un Solution Partner / Tech Provider Meta. Fără el, NU adăuga 0728 290 270 în Cloud API: numărul poate ieși din aplicația de pe telefon. Probele se fac cu numărul de test Meta.
   - Nu șterge contul de pe telefon ca să faci probe.
2. Pune în Vercel, doar la Production și marcate Sensitive: `WA_TOKEN` (token permanent de System User), `WA_APP_SECRET`, `WA_PHONE_ID`, `WA_WABA_ID`.
   - `WA_VERSION` e opțional (implicit `v24.0`).
   - `WA_VERIFY_TOKEN` e opțional: panoul îl generează și îl afișează.
   - Apoi fă Redeploy.
3. În Meta → WhatsApp → Configurare → Webhook, lipește Callback URL și Verify token copiate din panou. Abonează câmpul `messages`.
4. În panou apasă „Verifică și conectează”. Panoul confirmă tokenul și numărul, apoi abonează aplicația.
5. Proba finală: de pe alt telefon, trimite un mesaj. Răspunde din panou și verifică pe telefon că a sosit.

Limite impuse de Meta:
- Din panou poți răspunde liber doar în 24 h de la ultimul mesaj al clientului. După aceea, butonul deschide WhatsApp pe telefon.
- Conversațiile vechi nu se importă.
- Șabloanele (mesajele inițiate de firmă, posibil taxate) nu sunt folosite.

## Consum (plan gratuit Spark: 50.000 citiri și 20.000 scrieri pe zi)

- **Panoul deschis:** prima încărcare citește o dată toți clienții și comenzile. Apoi, la 15 secunde, citește doar ce s-a schimbat (2 citiri dacă nu e nimic nou) și numai cât fila e vizibilă. Resincronizarea completă se face o dată la 30 de minute.
- **Sesiunea** e un cookie semnat: nu costă citiri la fiecare cerere. Documentul cu chei e citit cel mult o dată pe minut.
- **Statisticile** se încarcă doar pe pagina lor (≤ 30 de citiri, cache 5 minute).
- **Un mesaj primit** costă 2 citiri și 2 scrieri.
- **Site-ul public:** o vizită pe o pagină înseamnă 1 scriere și 0 citiri, numărată o singură dată per vizită.

Exemplu realist: panoul deschis 10 h pe zi, cu 300 de clienți și 500 de comenzi, înseamnă sub 10.000 de citiri pe zi.

## Securitate și date

- **Acces direct:** regulile Firestore interzic orice acces din browser. Doar serverul (funcțiile Vercel) citește și scrie.
- **Sesiuni:** cookie `__Host-` HttpOnly, SameSite=Strict, semnat HMAC, valabil 12 h și prelungit cât lucrezi.
- **Revocare:** „Ieși de pe toate dispozitivele” invalidează imediat toate sesiunile. Eliminarea unui dispozitiv îi taie accesul.
- **Cereri și webhook:** fiecare cerere din panou e verificată după `Origin`. Webhook-ul Meta e acceptat doar cu semnătura HMAC a aplicației.
- **Ștergere:** „Ștergere definitivă” din fișa clientului șterge mesajele, comenzile și fișa (dreptul de ștergere).
- **Statistici:** fără cookie-uri și fără salvarea adreselor IP.

Înainte de lucrul cu clienți reali:
- stabilește cât timp păstrezi datele;
- completează informarea de confidențialitate a site-ului (Meta și Google ca furnizori, scopuri, drepturi, contact);
- păstrează autentificarea în doi pași pe conturile Google, Meta și Vercel.

## Probă locală

- `npm run admin:local`: emulator Firestore plus `next dev`, pe http://localhost:3000/admin, cu date de probă separate.
- `npm run build && npm run test:admin`: testul complet în Edge, cu passkey virtual. Acoperă CRM-ul, sincronizarea, afișarea pe telefon, revocarea și recuperarea.
