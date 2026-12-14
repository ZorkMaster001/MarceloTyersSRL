# Lansarea Marcelo Tyres în motoarele de căutare

1. **Cumpără domeniul pe numele firmei.** Folosește un cont la care firma păstrează accesul pentru reînnoire și administrarea DNS. În exemplele de mai jos, înlocuiește `domeniul.ro` cu numele cumpărat.

2. **Conectează domeniul la proiectul Marcelo Tyres.** În Vercel → Settings → Domains, adaugă `domeniul.ro` și `www.domeniul.ro` la Production. Alege adresa fără `www` ca destinație finală. În panoul furnizorului DNS copiază exact tipul, numele și valoarea indicate de Vercel pentru fiecare adresă. Păstrează înregistrările folosite de e-mail. Așteaptă confirmarea configurării și certificatul HTTPS pentru ambele nume. [Ghidul Vercel pentru domenii](https://vercel.com/docs/domains/working-with-domains/add-a-domain)

3. **Activează domeniul în versiunea de producție.** Persoana care publică site-ul integrează ramura `codex/seo-20261214` în versiunea destinată lansării. În Settings → Environment Variables adaugă `NEXT_PUBLIC_SITE_URL` cu valoarea `https://domeniul.ro`, exclusiv în **Production**. În Deployments, reconstruiește acea versiune cu **Redeploy**. Preview și Development trebuie să aibă câmpul gol. [Variabilele de mediu din Vercel](https://vercel.com/docs/environment-variables/managing-environment-variables)

4. **Verifică ce primește un vizitator fără autentificare.** Înainte de activare, versiunea cu aceste schimbări trebuie să afișeze `Disallow: /` în robots.txt, fără linie Sitemap, și `noindex, nofollow` în sursa paginilor. După redeploy, verifică următoarele pe domeniul cumpărat.

   | Adresa de deschis | Rezultatul așteptat |
   | --- | --- |
   | `https://domeniul.ro/robots.txt` | `User-Agent: *`, `Allow: /` și `Sitemap: https://domeniul.ro/sitemap.xml` |
   | `https://domeniul.ro/sitemap.xml` | Nouă elemente `<loc>` pe domeniul propriu, fiecare cu `<lastmod>` |
   | `https://domeniul.ro/service-anvelope-otr` | În „Afișează sursa paginii”, caută `name="robots"` cu `content="index, follow"` și `rel="canonical"` cu adresa exactă a paginii. În instrumentele browserului, Network → Document → Headers, verifică să nu existe `X-Robots-Tag: noindex`. |
   | `https://www.domeniul.ro/contact` și `https://domeniul.ro/contact/` | Ambele ajung la `https://domeniul.ro/contact` |
   | `https://domeniul.ro/test-pagina-inexistenta` | Pagina românească de eroare, cu linkuri spre servicii și răspuns HTTP 404 în Network |

5. **ACUM poți pune sitemap-ul și indexa.** După verificările de la pasul 4, deschide Google Search Console → Adaugă proprietate → **Domeniu**. Introdu `domeniul.ro`, copiază valoarea TXT dată de Google în DNS la rădăcina domeniului și apasă „Verifică”. Păstrează TXT-ul și după confirmare. În **Sitemaps**, trimite `https://domeniul.ro/sitemap.xml`. În **Inspecție URL**, verifică pe rând adresele complete de mai jos, testează versiunea live și apasă „Solicită indexarea”. [Verificarea proprietății](https://support.google.com/webmasters/answer/9008080) · [Trimiterea sitemap-ului](https://support.google.com/webmasters/answer/7451001)

   - `https://domeniul.ro/`
   - `https://domeniul.ro/servicii`
   - `https://domeniul.ro/anvelope-otr-agricole`
   - `https://domeniul.ro/anvelope-otr-second-hand`
   - `https://domeniul.ro/resapare-anvelope-camion`
   - `https://domeniul.ro/reparatii-anvelope`
   - `https://domeniul.ro/service-anvelope-otr`
   - `https://domeniul.ro/despre-noi`
   - `https://domeniul.ro/contact`

6. **Importă site-ul în Bing Webmaster Tools.** Alege importul din Google Search Console, autorizează contul care deține proprietatea, selectează domeniul Marcelo Tyres și confirmă. În Sitemaps verifică dacă apare adresa de la pasul 5 și trimite-o dacă lipsește. [Instrucțiunile Bing](https://www.bing.com/webmasters/help/add-and-verify-site-12184f8b)

7. **Verifică prezența în Google Maps pentru ambele locații.** Caută mai întâi fișele existente și revendică-le. Pentru fiecare locație eligibilă, confirmă numele real al firmei, telefonul **0728 290 270**, site-ul, categoria, serviciile, fotografiile și programul real. Sediul este pe **Str. Alunului nr. 2, Techirghiol, jud. Constanța**, iar punctul de lucru pe **Str. Decebal nr. 11, Abrud, jud. Alba**. Afișează adresa dacă locația primește clienți și respectă cerințele Google. Pentru o echipă care se deplasează exclusiv la client, configurează zona deservită. Urmează metoda de verificare oferită pentru fiecare profil. [Regulile Google Business Profile](https://support.google.com/business/answer/3038177)

8. **Urmărește săptămânal rezultatele în primele 2–4 săptămâni.** Verifică data ultimei citiri a sitemap-ului, paginile descoperite și indexate, motivele de excludere, canonicul ales de Google și eventualele erori 404 sau 5xx. În Performanță urmărește afișările, clicurile și căutările care aduc vizitatori pe fiecare serviciu. Verifică experiența pe mobil și raportul Core Web Vitals pe măsură ce apar date. În profilurile locale urmărește apelurile și solicitările de traseu. Dacă o pagină principală rămâne exclusă, verifică motivul și versiunea live prin Inspecție URL.
