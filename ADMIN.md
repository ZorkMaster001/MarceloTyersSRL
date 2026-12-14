# Administrarea Marcelo Tyres

Panoul este la `/admin`. Pagina de intrare este publică și exclusă din sitemap. Datele sunt disponibile numai cu o sesiune validă. Configurația inițială permite un singur proprietar cu o cheie de acces. Nu trimite coduri, tokenuri sau capturi cu conversații în chat.

## 1. Probă locală

Rulează `npm run admin:local` cu Java 21+ și Node 24. La prima rulare pe un proiect fără .env.local, comanda pregătește configurarea și afișează un cod privat. Deschide http://localhost:3000/admin, alege „Prima activare” și confirmă cu Windows Hello. Dacă .env.local exista deja fără setări de administrare, rulează întâi `node scripts/admin-setup.mjs --local`. Oprește cu Ctrl+C pentru export local. Testele folosesc o bază demo separată. Rulează `npm run build` urmat de `npm run test:admin` cu Edge.

## 2. Activarea pe domeniul final

1. [Firestore Marcelo Tyres SRL](https://console.firebase.google.com/project/marcelo-tyres-srl/firestore) este deja creat în Frankfurt pe Spark. Păstrează regulile private. Aplicația creează documentele automat. Nu este necesară înregistrarea unei aplicații web Firebase.
2. În Vercel, exclusiv Production, setează ADMIN_ORIGIN la domeniul HTTPS fără slash final și FIREBASE_SERVICE_ACCOUNT cu JSON-ul compact al unui cont dedicat proiectului cu rol Cloud Datastore User. Folosește o variabilă sensibilă, exclusiv server. Nu copia cheia în chat, în repo sau în NEXT_PUBLIC. Nu configura FIRESTORE_EMULATOR_HOST în Vercel.
3. Rulează `node scripts/admin-setup.mjs`, setează doar ADMIN_SETUP_HASH în Production, păstrează codul privat. După publicarea autorizată activează cheia la /admin pe domeniul final, verifică reconectarea, apoi elimină hash-ul și reconstruiește. Cheia localhost este separată. Pentru revocarea sesiunilor elimină documentele din tokens prin consola autorizată. Păstrează MFA pe conturile de administrare și urmărește cota de citiri în Firebase.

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
