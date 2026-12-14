# Administrarea Marcelo Tyres

Panoul este la `/admin`. Pagina de intrare este publică și exclusă din sitemap. Datele sunt disponibile numai cu o sesiune validă. Configurația inițială permite un singur proprietar cu o cheie de acces. Nu trimite coduri, tokenuri sau capturi cu conversații în chat.

## 1. Probă locală

În folderul proiectului, cu serverul oprit, rulează o singură dată `node scripts/admin-setup.mjs --local`. Scriptul adaugă setările în `.env.local` și afișează codul privat. Rulează `npm run dev` și deschide `http://localhost:3000/admin`. Dacă portul diferă, ajustează și `ADMIN_ORIGIN` și repornește serverul. Folosește „Prima activare”, introdu codul și confirmă prin Windows Hello, telefon sau cheia fizică. Apoi folosește „Intră cu passkey”. Baza locală `admin-local.db` și secretele nu se comit. Cheia localhost este separată de cea de producție.

Pentru test automat cu date fictive, rulează `npm run build` și `node scripts/verifica-admin.mjs` pe un calculator cu Edge. Scriptul folosește un autentificator virtual, o bază temporară separată și un webhook simulat. Nu trimite mesaje. `node scripts/verifica-seo.mjs` verifică separat paginile publice în ambele configurații.

## 2. Activarea proprietarului pe domeniul final

1. Finalizează configurarea HTTPS conform [ghidului de lansare](LANSARE-SEO.md). Folosește domeniul stabil pentru passkey. Schimbarea domeniului poate necesita o cheie nouă.
2. Creează o bază [Turso](https://docs.turso.tech/sdk/ts/quickstart) dedicată firmei, de preferat în UE. Configurează accesul echipei, copiile de siguranță și limitele de consum. Tabelele se creează la prima utilizare. În Vercel → Settings → Environment Variables, exclusiv Production, adaugă `TURSO_DATABASE_URL` (libsql://…), `TURSO_AUTH_TOKEN` cu drepturi de scriere și `ADMIN_ORIGIN` exact ca adresa publică HTTPS, fără slash final. Nu folosi prefixul NEXT_PUBLIC pentru aceste variabile.
3. Pe dispozitivul proprietarului rulează `node scripts/admin-setup.mjs`. Pune doar valoarea `ADMIN_SETUP_HASH` în Production și păstrează codul privat pentru activare. După publicarea autorizată și redeploy, activează cheia la `/admin`. Verifică deconectarea și reconectarea. Elimină `ADMIN_SETUP_HASH` și fă din nou redeploy. Protejează și versiunile Vercel vechi. Nu folosi baza de producție în Preview.
4. Folosește un manager de passkeys cu recuperare, protejează conturile Vercel, Meta, Turso și Git cu MFA. Sesiunea expiră după o oră. Folosește „Ieșire” pe dispozitive comune. Pentru revocare de urgență administratorul bazei poate executa `DELETE FROM tokens;`. Dacă cheia este compromisă, oprește accesul, revocă sesiunile, înlocuiește hash-ul de activare, elimină exclusiv înregistrarea proprietarului din tabelul owner și înregistrează o cheie nouă. Păstrează copiile de siguranță private.

## 3. Conectarea WhatsApp Business

1. În [Meta for Developers](https://developers.facebook.com/documentation/business-messaging/whatsapp/overview/) configurează WhatsApp Business Platform pentru **0728 290 270**. Confirmă eligibilitatea numărului existent și posibilitatea folosirii simultane a aplicației mobile înainte de migrare. Nu șterge contul de pe telefon pentru a face o probă.
2. Adaugă în Production secretele de mai jos, apoi reconstruiește aplicația. Folosește un token dedicat firmei cu acces la cont și număr, cu permisiunile whatsapp_business_management și whatsapp_business_messaging.

| Variabilă | Valoare |
|---|---|
| WA_TOKEN | Tokenul Meta pentru server |
| WA_WABA_ID | ID-ul contului WhatsApp Business |
| WA_PHONE_ID | ID-ul numărului în Meta, diferit de numărul de telefon |
| WA_VERSION | Versiunea Graph API suportată, în format vNN.N |
| WA_APP_SECRET | Secretul aplicației Meta |
| WA_VERIFY_TOKEN | Șir aleatoriu privat de minimum 32 de octeți, identic în Meta și Vercel |

3. În Meta configurează webhook-ul pentru WhatsApp Business Account folosind adresa afișată în tabul WhatsApp, `https://domeniul.ro/api/whatsapp`, și WA_VERIFY_TOKEN. Abonează câmpul `messages`. Asigură-te că URL-ul primește cereri Meta fără interstiții de autentificare Vercel. Aplicația verifică semnătura HMAC a notificărilor.
4. În panou → WhatsApp apasă „Conectează numărul”. Panoul verifică asocierea numărului firmei cu acel cont și [abonează aplicația](https://www.postman.com/meta/whatsapp-business-platform/request/c1ai24q/subscribe-to-your-waba). Verifică recepția de pe un al doilea telefon, răspunde din panou și confirmă pe telefon că mesajul a sosit.
5. Panoul preia mesajele noi ale numărului conectat, inclusiv cele inițiate în afara site-ului. Nu importă automat conversațiile vechi și nu atribuie persoane vizitatorilor anonimi. Afișează ultimele 100 de mesaje din fiecare conversație. Răspunsurile sunt text liber, în cele 24 h după mesajul clientului. Atașamentele apar ca tip de mesaj. Nu sunt implementate șabloane, descărcări media sau sincronizarea răspunsurilor date de pe telefon.

## 4. Utilizare și protecția datelor

- În „Conversații” caută după nume, telefon sau notițe. Notează dimensiunea, cantitatea și detaliile utile. Apasă „Salvează”. Notițele rămân interne. Verifică identitatea și adresa înaintea livrării, fiindcă numele de profil este declarat de expeditor.
- „Livrări” urmărește o comandă curentă pe număr. Marcarea livrării nu trimite un mesaj. Un mesaj ulterior redeschide fișa ca „Nou” și păstrează notițele. Indicatorul de livrări numără fișele aflate acum în etapa Livrat. Panoul se actualizează la 20 de secunde.
- Traficul numără evenimente, inclusiv vizite repetate. Aceste contoare pot conține trafic automat. Nu folosesc cookie-uri de analiză și nu salvează adrese IP. Furnizorii de infrastructură pot păstra propriile jurnale. Nu înregistra secrete în notițe.
- Înainte de folosirea cu clienți reali stabilește perioada de păstrare și procedura de ștergere pentru mesaje, contacte, jurnalul de operațiuni și copii. Datele persistă până la ștergere. Completează informarea de confidențialitate cu furnizorii, scopurile, drepturile și datele de contact ale firmei. Configurează limite suplimentare de trafic la Vercel pentru API-urile de autentificare și statistici. Verifică facturarea Meta, accesul, restaurarea din backup și expirarea tokenurilor.
