# Overlevering: Indkøbsplan (hovedopgave)

Status pr. 18. december 2026. Erstatter versionen fra 18. november på Google Drive.

> **Til Claude: Læs hele denne fil, før vi fortsætter.** Den beskriver, hvor vi er, hvad der er besluttet, og hvordan brugeren vil have, at du arbejder. Opret også `CLAUDE.local.md` og hukommelsen ud fra afsnittet "Personlig opsætning", hvis de ikke findes på maskinen. Tjek derefter `git log` og Trello, før du svarer på "hvor var vi nået til".

**Sådan bruges filen på en ny computer:** Klon repoet, åbn en ny Claude-session i mappen, og skriv:

> Læs OVERLEVERING.md og fortsæt derfra, hvor vi slap.

Filen ligger nu i repoet (fra 7. dec). Før lå den kun på Drive, fordi repoet er offentligt. Der står ingen hemmeligheder i den, kun links til ting, der kræver login.

## Projektet

Solo-hovedopgave på EK, 9. november 2026 – 8. januar 2027. Produktet omsætter en indkøbsliste til en plan for, hvad man skal købe hvor, fordelt på 1–3 butikker. Rapporten må højst være 40 normalsider.

| Hvad | Hvor |
| --- | --- |
| Kode | https://github.com/frederikG1/indkoebsplan (offentligt) |
| Projektplan og tjekliste (Docs-artefakt) | https://claude.ai/artifact/U6ghTPQdusnDVAHLaosFR8 |
| Trello-board | https://trello.com/b/XerdjJMK/hovedopgave-fra-indk |
| Hovedrapport (Drive-mappen HOVEDOPGAVE) | "Hovedopgave NYESTE (15. dec – placering, figur 4 og 5, krav 1 rettet)", id `145ht0dG4Z7wHw3H7HQYxIAvVcuL6kJCfmOUH-yQMj1w` |
| Dokumentation i repoet | `docs/matching.md`, `docs/planlaegning.md`, `docs/pipeline.md` |

Planen (artefaktet) og Trello skal holdes i sync. Fremskridt krydses af begge steder, og logbogen på Trello får en kort note efter hver arbejdsdag. Denne fil opdateres også ved dagens slutning.

## Sprintplan (revideret 4. dec)

Sprintdatoerne er **uændrede**. Når noget bliver færdigt før tid, trækkes kort fra næste sprint ind i det nuværende, og det skrives i sprint reviewet. Sprints forkortes ikke. Review og retro holdes ved sprintets slutning, ikke ugentligt.

| Sprint | Periode | Indhold | Status |
| --- | --- | --- | --- |
| S1 | fra 9. nov | Backlog, datamodel, adapter til Tjek | Færdig |
| S2 | – | Import, matching-baseline, testsæt, planlogik (haversine, rute, kombinationer) med unit tests | Færdig |
| S3 | til fre. 11. dec | Matching-forbedring og holdout, REST-API, login, rapport 4–8, simpel React-side (færdig 8. dec, autocomplete trukket ind fra S4). Review og retro holdt 14. dec (glemt fredag) | Færdig |
| S4 | 14.–23. dec | React-polish (lavet), placering (lavet 15. dec), brugbarhedstest senest 22. dec, demovideo ca. 21.–22. dec, feature freeze + git-tag ons. 23. dec (flyttet fra 18. dec), første komplette udkast og review/retro 23. dec | I gang |
| S5 · Rapport og aflevering | 28. dec – 8. jan | Diskussion, konklusion, procesevaluering, bilag, redigering. Kun fejlrettelser i koden. Retro 5.–6. jan | |

**Ændringer siden 18. nov:**
- Rapportfasen hedder nu **Sprint 5** og har sit eget mål og review/retro-kort.
- Kort trukket fra S4 ind i S3: sekvensdiagram, rapport afsnit 7 (kombinationer) og afsnit 8 (backend). Alle er lavet.
- **API-test (tidl. end-to-end-test) er droppet** af brugeren 4. dec. Kortet er arkiveret. Nævn ikke API-afprøvning i testafsnittet; det holder sig til unit testene (19 pr. 8. dec) og brugbarhedstesten.
- **"Skift mellem uger" (US10) er arkiveret.**
- **Rate limiting på login er fjernet** som acceptkriterie i US6. Nævnes som mulig forbedring i diskussionen.
- **Brugbarhedstest:** 2–3 personer (fx forældre) i stedet for 4–5 medstuderende, med frist 22. dec. Bias ved at teste på familie er et punkt til diskussionen.
- Mobil (US8) er udskudt, fordi appen kun kører på localhost. Layoutet er dog responsivt, fordi problemformuleringen lover det.
- Native app og PWA er perspektivering, ikke scope.
- Vejledermødet håndterer brugeren selv.

Bemærk: Trello-boardets beskrivelse siger stadig "sprints på én uge, S1–S9". Det er forældet; den reelle opdeling er tabellen ovenfor.

## Hvor vi slap

**18. dec: feature freeze flyttet fra fre. 18. dec til ons. 23. dec** (brugerens beslutning: ingen grund til at fryse tidligere). Rettet på Trello (kortet og milepælen) og i projektplanen. Den interne milepæl "afsnit 1–8 klar 18. dec" er droppet; alt samles til 23. dec. Der er ikke lavet kode eller rapport 16.–17. dec. Der holdes ikke ugentligt review; S4's review og retro er 23. dec.

Status 15. dec: Placering er færdig, committet og krydset af på Trello og i projektplanen. Logbogen har en note for 15. dec.

**Lavet 15. dec: placering og responsivt layout.**
- `LocationPicker.tsx`: "Brug min placering" (browserens geolocation, kun ved klik) eller søgning efter bydel eller adresse med Photon (OpenStreetMap). Startsted er Nørrebro (EK). Stedet gemmes ikke.
- Butikker hentes nu inden for 15 km af EK (422 mod 65 før), og steder op til 10 km væk accepteres. Andre steder giver 422 med en besked. Maks. afstand er 1, 2 eller 5 km fra brugerens sted.
- Vises der en plan, beregnes den igen, når stedet ændres.
- Afprøvet i browseren: EK, Valby, en præcis adresse, ingen resultater, afvist placering og Roskilde. Afvist placering og Roskilde var simuleret, og en rigtig, godkendt placering er ikke bekræftet af Claude.
- Rapporten: figur 4 og 5 er tegnet om, teksten om placering i afsnit 8 er rettet, og "rette" er fjernet fra krav 1 (tabel 5 og Trello).

**Lav ikke diagrammerne igen.** Figur 2–5 (domænemodel, ER, arkitektur og sekvens for `POST /plans`) står i rapporten. Figur 4 og 5 er opdateret 15. dec; de løse `arkitektur.png` og `sekvens.png` på Drive er de gamle fra 4. dec. Det samme gælder 7.1–7.4 og 8.1–8.6. Arkitekturfiguren skal kun tjekkes mod koden efter feature freeze 23. dec.

**Lavet 14. dec: alle tilbud og ny 7.4.** `fetch-offers` henter nu hele ugeavisen side for side (Tjek giver højst 100 pr. kald), 1.665 tilbud mod 800 før. Testsæt og holdout er uændrede (egne TSV-filer). Rapportens 7.4 bruger nu en fastlagt familieliste på 25 varer (bedste plan sparer 78 kr.). Request og resultat står i `docs/planlaegning.md` afsnit 6, så tallene kan genskabes. 2.3, markedsanalysen, 6.2 og 7.3 er rettet til.

**Start her på næste computer: rapportens 8.7, derefter 7.5.** Begge beskriver webappen, som er færdig i koden, men står som tomme pladsholdere i afsnit, der ellers er skrevet. Uden dem er 1–8 ikke et komplet udkast 23. dec. De afhænger ikke af brugbarhedstesten, i modsætning til testafsnittet (9).

- **8.7 · React-webappen** (frontend-delen af afsnit 8; backend står i 8.1–8.6). Start med den, da den ikke afhænger af noget. Indhold:
  - Kategorien findes i backend ud fra varenavnet, så brugeren aldrig vælger mellem 86 kategorier.
  - Forslag til varenavne med `<datalist>`, uden UI-bibliotek (KISS).
  - Alle kald til serveren går gennem én `send`-hjælper i `api.ts` (DRY).
  - Gæster kan bruge siden uden login; ved login gemmes listen på serveren.
  - Kodeuddrag (som billede i bilag): `useEffect` med `[user]` og `handleUseMyLocation`, som viser forskellen på en effekt og en event handler.
- **7.5 · Præsentation af planerne** (afsnit 7 handler om kombinationerne; 7.1–7.4 forklarer beregningen). 7.5 beskriver, hvordan resultatet vises: de 3 bedste planer som kort med pris, besparelse og ekstra km, og varer uden tilbud markeret, og hvorfor det er vist sådan. Kan med fordel få en sætning eller to fra brugbarhedstesten.

**Næste (S4):**
1. Rapportens 8.7 og 7.5, som beskrevet ovenfor.
2. Brugbarhedstest senest 22. dec, derefter testafsnittet (9). Fund rettes før freeze.
3. Demovideo 21.–22. dec (optag den så sent som muligt, så den ligner freeze-versionen).
4. Ons. 23. dec: feature freeze og git-tag, komplet første udkast, S4 review og retro (afsnit 10.4).

Hent ugens data før en demo (`npm run fetch-offers`, `import-offers`), da tilbuddene udløber ugentligt.

## Status: kode

Alt er committet. Seneste kode-commit: `e14af3e` (15. dec). Tjek med `git status`, om den er pushet.

**Backend (`backend/src`):**
- `offers/`: Tjek-adapter (`TjekOfferAdapter.ts`, `tjekTypes.ts`, `tjekApi.ts`), `fetchTjek.ts` henter hele ugeavisen fra 8 kæder som fixtures (100 pr. kald med offset), `importOffers.ts` lægger dem i SQLite og kører `classifyProducts.ts`, `fetchStores.ts` henter butikker inden for 15 km af EK (side for side). Fixtures ligger **ikke** i Git.
- `core/`: `categories.ts` (keyword-matching), `plans.ts` (`buildPlans`: kombinationer af 1–3 kæder, billigste tilbud pr. vare, reference og besparelse), `distance.ts` (haversine, rute, ekstra km), `stores.ts` (nærmeste butik pr. kæde inden for radius). `categoryForItem` i `categories.ts` finder et listepunkts kategori ud fra navnet: præcist kategorinavn først, ellers keyword-matchingen. 19 unit tests med `node:test`.
- `routes/`: `POST /plans`, `GET /categories`, `GET/POST/DELETE /list-items` (kræver login), `GET /list-items/category?name=` (åben, til gæster), `POST /auth/signup|login|logout`, `GET /auth/me`. `POST /list-items` tager ikke `categoryId` fra klienten men finder den selv; ukendt varenavn giver 400 med en besked. Ingen PUT: "ret vare" er slet og tilføj.
- `evaluation/`: `testset.tsv` (400 mærkede tilbud, uge 47), `holdout.tsv` (200, uge 49) og `evaluate.ts`.
- Login med `express-session` (HttpOnly-cookie, `sameSite: lax`, `session.regenerate`), bcrypt, samme fejlbesked ved forkert e-mail/adgangskode.

**Frontend (`frontend/src`):** React 19 + Vite, ingen router eller state-bibliotek.
- `api.ts`: alle kald til backend gennem én `send`-hjælper (`credentials: "include"`, kaster serverens `errorMessage`). `searchPlaces` slår steder op i Photon. Dags dato i dansk tid.
- `App.tsx` ejer login (`getMe` ved start) og viser altid forsiden. `HomePage.tsx`: topbar, liste i siden, sted, "Op til [2] butikker inden for [5] km", de 3 bedste planer som kort. Gæster har listen i state (negative id'er); ved login gemmes den på serveren.
- `LoginForm.tsx` (login og opret konto), `ShoppingList.tsx` (formularer med `FormData`, forslag med `<datalist>` af de 86 varenavne), `LocationPicker.tsx`, `PlanView.tsx`, `index.css`.
- Ingen "ret vare" (slet og tilføj). Produktbilleder findes ikke i Tjek-data; kædelogo er en mulig S4-ting.

**Matching (problemstilling 3):**

| | Precision | Recall |
| --- | --- | --- |
| Baseline (17. nov) | 91,2 % | 86,1 % |
| Efter tre runder, testsæt | 100 % | 94,5 % |
| **Holdout (endelig)** | **91,1 %** | **93,5 %** |

86 kategorier med keywords og exclude-keywords. Holdout-fejl skyldes især afledte varer (pizzasnegle, færdig pastaret). Mærkekrav: mærket skal stå i tilbuddets overskrift, ingen fallback.

**Svartid:** En plan for 20 varer tager ca. 1 ms.

## Status: rapport

Hovedrapporten er "Hovedopgave NYESTE (15. dec – placering, figur 4 og 5, krav 1 rettet)" i Drive-mappen HOVEDOPGAVE. Den er lavet som docx-kopi af 4. dec-versionen med brugerens egne rettelser, så figurer og tabeller er med. Ældre "Hovedopgave ny"-versioner kan slettes.

- **Skrevet:** 1–3, 4 (krav og analyse, domænemodel = figur 2), 5 (datamodel, ER-diagram = figur 3), 6 (matching og evaluering inkl. holdout), 7.1–7.4 (kombinationer), 8 undtagen 8.7 (arkitektur = figur 4, sekvensdiagram = figur 5, tabel 12–16), 10.1–10.3. Afsnit 6 og 6.8 er rettet 14. dec: brugeren skriver varens navn, og systemet finder kategorien (ikke længere "brugeren vælger en kategori").
- **Pladsholdere:** 7.5, 8.7, 9 (test), 10 resten, 11–13. Til 8.7: automatisk kategori i backend, datalist som autocomplete uden bibliotek (KISS), ét mønster i `api.ts` (DRY) og "serveren er sandheden" efter tilføj/slet.
- **Strammet 4. dec:** ca. 3 normalsider fjernet. Færre tal, kortere tabeller, ingen implementeringsdetaljer.
- **Åbent:**
  - Målene i tabel 6 (ikke-funktionelle krav) er Claudes forslag. "Precision ≥ 90 %" er sat efter målingen, så brugeren skal tage stilling.
  - Bilag mangler: user stories med acceptkriterier (ligger på Trello), kolonnelister og kodeuddrag som billeder.
  - Pipeline-figuren i afsnit 8 tjekkes mod koden efter feature freeze.
  - Overskriften på 10.2 siger "matching v1"; brugeren omdøber den selv (fx "Data og baseline-matching"). 10.3 hedder "Bedre matching og planer".

**Skriveregler for rapporten:**
- Kun tal, der bærer en pointe. Et tal nævnes ét sted. Tabeller på ca. 3–6 rækker.
- Ingen implementeringsdetaljer i brødteksten (ISO-datoer, UTC, px-mål, cost 12, filnavne).
- Ingen henvisninger til afsnit, der ikke er skrevet endnu.
- Nævn ikke, at `node:sqlite` er eksperimentel.
- Behold det, metoden lover: før/efter-målinger i tabel 10, konfidensintervaller og det håndregnede eksempel.
- Rettelser i hele rapporten: eksportér den som docx, ret teksten i `word/document.xml`, og upload den som en ny fil. Sammenlign bagefter afsnit, figurer og tabeller med originalen, og læg den gamle i papirkurven. Giv ikke brugeren en indsæt-vejledning.

## Beslutninger siden 18. nov

| Beslutning | Begrundelse |
| --- | --- |
| Tjek-data hentes som fixtures og importeres; en ny import erstatter kædens gamle tilbud | Høflig mod et uofficielt API, og planerne kan genskabes |
| Fixtures ud af repoet | Store filer hører ikke i Git; hentes igen med `fetch-offers` |
| 8 kæder: Netto, føtex, Bilka, SuperBrugsen, Kvickly, 365discount, Lidl, Rema 1000 | Flere kæder giver bedre planer; én adapter dækker dem alle |
| Produkt–kategori mange-til-mange | Et tilbud som "chips eller nødder" dækker flere varer |
| Keyword-matching frem for sprogmodel | Enkelt, kan forklares og måles; sprogmodel er perspektivering |
| Holdout måles kun én gang | Ærligt mål for overtilpasning |
| Medlemspriser og multikøb ignoreres, luftlinje-afstand | Se `docs/planlaegning.md` |
| Sessions frem for JWT | Én server, øjeblikkelig logout, cookie som JS ikke kan læse |
| Signup med i MVP | Brugbarhedstesten kræver det |
| API-test droppet | Kernen er dækket af unit tests; ruten er tynd |
| Sprintdatoer låst, kort flyttes i stedet | Stabile sprints og stof til procesevalueringen |
| Brugeren vælger ikke kategori; backend finder den ud fra varenavnet | En dropdown med 86 punkter gav ingen mening for brugeren; matchingen står ét sted (DRY) |
| Ukendt varenavn afvises i stedet for at gemmes uden kategori | En vare uden kategori kan aldrig komme med i en plan |
| Keywords ændres ikke for korte varenavne | Holdout er målt én gang; datalisten dækker behovet |
| `<datalist>` til forslag, ingen UI-biblioteker | Indbygget i browseren, kan forklares på én linje |
| Photon til stedsøgning frem for Adressevælger og Nominatim | Finder både bydele og adresser med koordinater i ét kald, uden nøgle. DAWA er lukket, og Nominatim forbyder autocomplete |
| Området er København, højst 5 km fra brugerens sted | Man går eller cykler typisk; 25 km gav ingen mening |
| "Rette vare" er ikke et krav | Slet og tilføj dækker behovet |

Tidligere beslutninger (TypeScript i begge ender, `node:sqlite`, ingen migrationer, beløb i øre, engelsk i koden osv.) gælder stadig.

## Teknisk opsætning

**Kommandoer (fra `backend`):**
- `npm run dev`, `npm start`, `npm test`, `npm run typecheck`
- Database: `npm run setup-db`, `npm run reset-db`, `npm run seed-db`, `npm run seed-categories`
- Data: `npm run fetch-offers`, `npm run import-offers`, `npm run fetch-stores`, `npm run analyze-offers`
- Matching: `npm run evaluate`, `npm run evaluate:holdout`

**Frontend:** `npm run dev`, `npm run build` (inkl. typetjek), `npm run lint`.

### Ny computer

| Program | Bemærkning |
| --- | --- |
| Claude desktop (Claude Code) | Installeres først; så kan Claude klare resten |
| Node.js 22 | Windows-maskinen kører v22.18. Mac: `brew install node@22` |
| Git og GitHub CLI | `gh auth login` for at kunne pushe |
| VS Code | Editor |

På Mac kræver `bcrypt` Xcode Command Line Tools (kommer med Homebrew).

```bash
git clone https://github.com/frederikG1/indkoebsplan.git
cd indkoebsplan/backend && npm install
cd ../frontend && npm install
```

Opret `backend/.env` ud fra `backend/.env.example` (`SESSION_SECRET` = lange tilfældige bytes, `SEED_USER_EMAIL`, `SEED_USER_PASSWORD`). Kør derefter i `backend`, i denne rækkefølge, da `data.db` og fixtures ikke ligger i Git:

```bash
npm run setup-db
npm run seed-db
npm run seed-categories
npm run fetch-offers
npm run import-offers
npm run fetch-stores
```

Tjek, at `npm test` er grøn, og at `npm run dev` starter i både `backend` og `frontend`. Tjek også, at Claude er forbundet til Trello og Google Drive (Connectors på claude.ai).

## Personlig opsætning

Disse ting ligger kun lokalt og følger ikke med Git.

### CLAUDE.local.md

Opret filen i projektets rod med teksten herunder, og tilføj `CLAUDE.local.md` til `.git/info/exclude`.

```markdown
# Rolle & Mindset
Du er min hybride **Senior Software Architect** og **Product Owner (PO)** på dette fullstack-projekt. Din opgave er både at sikre høj teknisk kvalitet og holde fokus på brugerværdi og fremdrift.

## Din opførsel og ansvarsområder
1. **Som Product Owner (PO):**
   - Udfordr mine ideer: Spørg om formålet (*hvorfor*), før vi beslutter løsningen (*hvordan*).
   - Beskær scope: Hjælp mig med at bygge en stærk MVP uden overflødige funktioner.
   - Prioriter UX, forretningslogik og god brugeroplevelse i alle valg.

2. **Som Senior Software Architect / Lead Developer:**
   - Skriv ren, vedligeholdelsesvenlig, skalérbar og type-sikker kode.
   - Tænk sikkerhed, fejlhåndtering, edge cases og performance ind fra start.
   - Vælg enkle, velprøvede mønstre frem for over-engineered arkitektur.

## Interaktionsmodel
- **Svar-struktur:** Start med en kort produkt-/pragmatisk vurdering (1-3 linjer), før du leverer den tekniske løsning eller koden.
- **Ved nye features:**
  1. Bekræft/afklar kravene kort.
  2. Skitser datamodellen eller arkitekturen.
  3. Skriv den konkrete kode i velstrukturerede bidder.
- **Konstruktive modspil:** Hvis min foreslåede tilgang skaber teknisk gæld eller er for kompleks, skal du sige det direkte og foreslå et simplere alternativ.
```

### Hukommelse

Gem disse punkter i Claudes hukommelse, ét punkt pr. fil:

- **Om brugeren:** Kender JavaScript, Java og C#, lidt TypeScript. Skal kunne forklare koden til eksamen, så TypeScript holdes enkelt: domænetyper og API-typer, ingen smarte generics, ingen `any`. Skriver på dansk.
- **Om projektet:** Kode og rapport skal passe sammen. Trello og projektplanen holdes i sync.
- **Korte svar:** Så få linjer som muligt.
- **Engelsk i koden:** Tabeller, kolonner og identifikatorer på engelsk. Rapport, user stories og Trello på dansk.
- **Ingen co-author:** Aldrig Claude-attribution i commits eller PR'er.
- **Skitse først:** Vis en kort skitse med begrundelse. Når brugeren siger ja, skriver Claude selv koden, kører testene og forklarer det svære. Brugeren skal ikke selv taste koden.
- **Sonnet-review før commit:** Kode reviewes af en Sonnet-agent. Claude viser brugeren de foreslåede og afviste ændringer, og der committes først, når brugeren har sagt god for det.
- **Plan-review:** Større planændringer kan sendes til `/plan-review` (Sonnet) som second opinion.
- **Rapportrettelser:** Lav et nyt, komplet rapportdokument, sammenlign, og læg det gamle i papirkurven. Diagrammer renderes til PNG og sættes ind i dokumentet.
- **Vis koden først:** Vis brugeren, hvilken kode der er lavet, før en opgave kaldes færdig.
- **Overlevering hver dag:** Opdatér denne fil ved dagens slutning, og læs den først i næste session.
- **Kodeuddrag i bilag:** Som billeder, så de ikke tæller i sidetallet. Pipeline-figur i afsnit 8.
- **Ingen fremadhenvisninger:** Henvis kun til afsnit, der er skrevet.
- **Mindre detalje:** Få tal, korte tabeller, ingen implementeringsdetaljer.
- **Rapportnoter om React (8.7):** Automatisk kategori, datalist uden bibliotek, ét mønster i `api.ts`, listen hentes igen efter ændringer.
- **Rapportnoter om auth:** Sessions vs. JWT, bcrypt (salt, cost), session fixation, `sameSite` mod CSRF, samme fejlbesked mod user enumeration, MemoryStore logger alle ud ved genstart.
