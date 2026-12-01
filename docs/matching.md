# Matching: taksonomi og testsæt

## Taksonomi

Taksonomien er den faste liste over varer (kategorier), som både indkøbslisten og tilbuddene kobles til. Den ligger i `backend/src/core/categories.json` og seedes med `npm run seed-categories`.

### Regler

1. **En kategori er det, en bruger skriver på sin indkøbsliste.** Fx "kaffe" og ikke "BKI formalet kaffe 400 g".
2. **Mærke og variant er egenskaber, ikke kategorier.** "Merrild kaffe" er kategorien kaffe med mærket Merrild (user story 2).
3. **To varer er samme kategori, når brugeren ville tage den ene i stedet for den anden.** Hakket oksekød og hakket svinekød er derfor to kategorier. Det samme gælder kyllingebrystfilet og hel kylling.
4. **Kategorierne vælges ud fra en typisk ugeindkøbsliste, ikke ud fra ugens tilbudsavis.** Basisvarer som mælk og rugbrød kommer med, selvom de sjældent er på tilbud. Sæsonvarer (jul) kommer ikke med.
5. **Omfang nu: mad, drikkevarer uden alkohol og de mest almindelige husholdnings- og hygiejnevarer** (fx toiletpapir, vaskemiddel, tandpasta, bleer). Alkohol, tøj, legetøj og elektronik er udeladt. Taksonomien kan udvides senere ved at tilføje flere linjer i filen, uden at koden ændres.

### Keywords

- Hver kategori har `keywords`: et tilbud matcher, hvis overskriften indeholder et af dem (uden forskel på store og små bogstaver).
- `excludeKeywords` er ord, der udelukker et match, fx "mælkechokolade" for mælk.
- Overskriften normaliseres før match: små bogstaver, alt der ikke er et bogstav eller et tal (fx bindestreg, komma og %) erstattes af mellemrum, og der sættes et mellemrum i hver ende. Keywords skrives derfor uden tegn ("led pærer", ikke "led-pærer").
- Matcheren ligger i `backend/src/core/categories.ts` (`matchCategories`).
- Korte keywords ("te", "æg", "ris") rammer ofte inde i andre ord ("entrecote", "pålæg", "gris"). De skrives derfor med mellemrum omkring (`" te "`), så de kun matcher som hele ord. Lange keywords står uden mellemrum, så de også fanger sammensatte ord ("kyllingebrystfilet").
- Mærker bruges kun som keyword, når mærket kun laver én slags vare (fx "Lavazza"). Mærker som Cheasy og Arla laver mange varer og bruges derfor ikke.

## Testsæt

Testsættet er facit for matchingen: tilbud, hvor det rigtige svar (kategorierne) er angivet på forhånd. Evalueringsscriptet sammenligner matcherens svar med facit og måler precision og recall. Filen er `backend/src/evaluation/testset.tsv`.

### Mærkningsregler

Reglerne er skrevet, før mærkningen begyndte, og er ikke ændret undervejs.

1. **Kun overskriften tæller.** Matcheren læser kun overskriften, så facit gør det også. Beskrivelsen og billedet bruges ikke.
2. **Kategorien skal kunne ses i overskriften.** En person med almindeligt dansk kendskab til dagligvarer skal kunne se varetypen ud fra overskriften alene. Et mærke alene tæller kun, når mærket i praksis er én vare (fx "Coca-Cola", "Philadelphia"). "Schulstad brød" og "Familien Jacobsen pålæg" er derfor `ingen`, fordi typen ikke fremgår.
3. **Mærke, variant og pakning er ligegyldige.** Økologisk, fedtprocent, størrelse, XXL og multipak ændrer ikke kategorien. "Thise økologisk jerseymælk" er Mælk.
4. **Alle nævnte varer tæller.** Et tilbud med flere varer ("A, B eller C") får hver af de kategorier, varerne hører til. Varer uden kategori ignoreres.
5. **Kun varer, der kan erstatte kategorien.** Følger taksonomiens regel 3: varen tæller kun, hvis en bruger, der har skrevet kategorien på sin liste, ville tage den i stedet. Tilberedte, panerede, marinerede eller smagsatte varer er derfor `ingen` (flødekartofler, kaffekapsler, kakaomælk, pålægssalat). Undtagelsen er varer, der normalt kun sælges sådan, fx marinerede sild.
6. **Ved tvivl: `ingen` og en note.**

### Format

- Tabulator-separeret med kolonnerne `id` (Tjeks tilbuds-id), `chain`, `heading`, `categories` og `note`.
- `categories` er kategorinavne præcis som i `categories.json`, adskilt med `;`, fx `Pølser;Bacon`. `ingen` står altid alene.

### Afgjorte eksempler

| Overskrift | Facit | Regel |
|---|---|---|
| Merrild eller Lavazza formalet kaffe | Kaffe | 3 |
| Thise økologisk jerseymælk | Mælk | 3 |
| Coca-Cola* | Sodavand | 2 |
| Schulstad brød | ingen | 2 |
| 3-Stjernet pålæg | ingen | 2 |
| Hakket okse- eller grise/kalvekød | Hakket oksekød;Hakket svinekød | 4 |
| Steff Houlberg pålæg eller leverpostej | Leverpostej | 4 |
| Taffel chips eller nødder | Chips | 4 |
| Carletti skum, chokopålæg, finsk lakrids eller Evers bolsjer | Slik;Pålægschokolade | 4 |
| Burger Boost original, smoky twist eller hakket oksekød 8-12% | Hakket oksekød | 4 |
| Kærgården økologisk smørbar eller Arla ØKO økologisk smør | Smør | 4, 5 |
| Thise økologisk græsk yoghurt eller aktiv drikkeyoghurt | Yoghurt | 4, 5 |
| Peka brunede kartofler eller flødekartofler | ingen | 5 |
| Cirkel Kaffe, Starbucks, Nescafe … eller Lavazza kaffekapsler | ingen | 5 |
| Matilde kakao skummetmælk | ingen | 5 |
| Panerede rejer eller rødspættefileter | ingen | 5 |
| Coop marineret lammeculotte, tykstegsbøffer, bbq koteletter … | ingen | 5 |
| Marinerede sild | Sild | 5 (undtagelse) |
| Marabou slikmarked | Slik | 2 |
| Pukka økologisk te julekalender | ingen | 5 |

### Datagrundlag

- **Kilde:** fixtures fra Tjek, hentet 16. nov. 2026. Det er de første 100 tilbud fra hver af de 8 kæders ugeavis, gyldige ca. 12.–21. nov. Tilbuddene er spredt over hele avisen og ikke kun de første sider.
- **Udtræk:** de 800 tilbud blev blandet tilfældigt (fast seed), og de første 50 unikke overskrifter pr. kæde blev taget. Det giver 400 tilbud. Ved ens overskrift i flere kæder (fx Kvickly og SuperBrugsen) er det tilfældigt, hvilken kæde tilbuddet står under.
- **Mærkning:** udført af en sprogmodel (Claude Sonnet) efter reglerne ovenfor, uden adgang til matcheren.
- **Kontrol:** en anden model (Claude Opus) gennemgik en tilfældig stikprøve på 40 rækker og var enig i 37. Uenighederne pegede på uensartede afgørelser, som derefter blev rettet i hele filen. Det gav 8 rettede rækker, som er markeret med en note:
  - Skæreoste som gouda, cheddar og vesterhavsost er Skiveost, ligesom "skæreost".
  - Klementiner er Appelsiner.
  - Energidrik (fx Faxe Kondi Booster, Red Bull) er `ingen`.
  - Chokoladebarer er Chokolade.
  - "Easis crunch" er ikke is.
- **Resultat:** 400 tilbud. 234 er `ingen`, 166 har mindst én kategori, og 14 har flere kategorier.

### Kendte begrænsninger

- Taksonomiens keywords er skrevet med de samme tilbud for øje. Tallene herfra er derfor lidt optimistiske. Derfor findes et holdout-sæt fra en senere uge (se nedenfor).
- Facit er lavet af en sprogmodel og ikke af et menneske.
- Med 86 kategorier får de fleste kategorier kun få eksempler. Hovedtallet er derfor samlet precision og recall over alle tilbud.
- Ugen er præget af jul, hvilket giver mange `ingen`.

## Holdout-sæt

Et ekstra testsæt, som ingen kigger på, mens matchingen forbedres. Testsættet ovenfor bruges til fejlanalyse og forbedringsrunder. Holdout bruges kun én gang, efter den sidste runde, til at måle matchingen på tilbud, som keywords ikke er tilpasset til. Filen er `backend/src/evaluation/holdout.tsv` og har samme format som testsættet.

- **Kilde:** fixtures fra Tjek, hentet 30. nov. 2026 (de første 100 tilbud fra hver af de 8 kæders ugeavis).
- **Udtræk:** de 800 tilbud blev blandet tilfældigt (fast seed 20261201), og de første 25 unikke overskrifter pr. kæde blev taget. Overskrifter, der allerede står i testsættet, blev sprunget over (127 tilbud), fordi mange varer går igen fra uge til uge. Det giver 200 tilbud.
- **Mærkning:** udført af en sprogmodel (Claude Sonnet) efter de samme mærkningsregler og afgjorte eksempler, inklusive rettelserne fra testsættets kontrol. Modellen havde kun reglerne, kategorinavnene og overskrifterne, ikke keywords eller matcheren.
- **Kontrol:** en anden model (Claude Opus) gennemgik en tilfældig stikprøve på 40 rækker og var enig i 38. Én afgørelse blev gjort ensartet: et temamarked for en kategori ("X-marked") får kategorien, ligesom "Marabou slikmarked" er Slik. Det gav 1 rettet række, markeret med en note.
- **Adskillelse:** den model, der hjælper med forbedringsrunderne, har ikke set holdout-tilbuddene. Kontrollen rapporterede kun tal og generelle regler, ingen overskrifter.
- **Resultat:** 200 tilbud. 127 er `ingen`, 73 har mindst én kategori, og 4 har flere kategorier.

## Evaluering

`npm run evaluate` (i backend) kører matcheren på testsættet og sammenligner med facit. Scriptet er `backend/src/evaluation/evaluate.ts`, og det giver samme tal hver gang på samme data.

### Definitioner

- **Enheden er et (tilbud, kategori)-par.** Facit for et tilbud er mængden af kategorier i testsættet (tom ved `ingen`). Matcherens svar er mængden af kategorier, den finder.
- **TP** (sand positiv): parret står både i facit og i svaret. **FP** (falsk positiv): kun i svaret. **FN** (falsk negativ): kun i facit.
- **Precision** = TP / (TP + FP): hvor stor en del af matcherens svar der er rigtige.
- **Recall** = TP / (TP + FN): hvor stor en del af facit matcheren finder.
- Tallene er samlet over alle par (micro). Tilbud med flere varer vægter derfor tungere end tilbud med én.
- **Falske alarmer:** antal `ingen`-tilbud, hvor matcheren alligevel svarer noget. Det er den fejl, en bruger ser som et forkert tilbud.
- Precision og recall pr. kategori vises kun for kategorier med mindst 5 facit-eksempler. Ved færre er tallet for usikkert.
- Output indeholder dato og commit. Er taksonomien eller testsættet ændret uden commit, står det ved commit'en.

### Resultater

**Baseline** (2026-11-17, keyword-matching som beskrevet ovenfor). Målt på udviklingssættet, som keywords er skrevet ud fra, så tallene er optimistiske.

| Mål | Værdi |
|---|---|
| Precision | 91,2 % |
| Recall | 86,1 % |
| TP / FP / FN | 155 / 15 / 25 |
| Falske alarmer på `ingen`-tilbud | 11 af 234 |

De største svagheder er Slik (recall 2 af 14) og Chokolade (1 af 5), hvor varetypen ofte kun står som et mærke eller produktnavn ("Juleskum", "Guld barre"), samt marinerede varer ("brystfilet med lage"), som matcheren ikke kan skelne fra rå varer.

### Fejlanalyse (1. dec)

De 39 forkerte tilbud i baseline faldt i fem grupper:

| Gruppe | Antal | Eksempel | Fejltype |
|---|---|---|---|
| A. Slik/chokolade kun ved navn eller mærke | 16 | "Samba flødeboller", "Toms bars" | FN |
| B. Afledte varer rammes af et keyword | 12 | "kyllingebryst med lage", "fyldt pasta", "Dansukker Flormelis" | FP |
| C. Ostetyper mangler | 3 | gouda, cheddar, vesterhavsost | FN |
| D. Manglende ord og bøjninger | 5 | "hele lår", "ispraliner" | FN |
| E. Andet, herunder facit i strid med reglerne | 3 | "Premieur clementiner" = `ingen` | blandet |

Runderne blev lagt i rækkefølgen B+C, A+D og E: først klare regler med lav risiko, så ord med større risiko for nye fejl.

### Facitrettelser før runderne

To rækker stred mod allerede dokumenterede regler og blev rettet, før runderne begyndte. De er markeret med en note i `testset.tsv`:

- "Premieur clementiner" → Appelsiner (stikprøvekontrollens regel "klementiner er Appelsiner" gælder også stavemåden med c).
- "Helbønnemarked" → Kaffe (et temamarked får kategorien, som det afgjorte eksempel "Marabou slikmarked").

Målt efter rettelserne og før runderne: precision 92,4 %, recall 86,3 %, TP/FP/FN 157/13/25, falske alarmer 9 af 232. Det er udgangspunktet for runderne nedenfor.

### Forbedringsrunder (1. dec)

Hver runde er én ændring af `categories.json` → `npm run evaluate` → notat. Alle runder er målt på testsættet (udviklingssættet). Holdout-sættet er ikke åbnet.

**Runde 1: afledte varer og ostetyper (B + C).**
- Nye exclude-keywords for tilberedte eller smagsatte varer (regel 5): "med lage", "marineret" og "stegte" på kylling; "fyldt" på Pasta; "flormelis" på Sukker; "bouillon" på Fløde; "booster" og "energidrik" på Sodavand; "pebernødder" på Chokolade.
- Skiveost fik "gouda", "cheddar" og "vesterhavsost". Det gav to nye falske fund (ost i tern og chiligouda), så Skiveost fik også exclude "tern " og "chili".
- Bivirkning: "Faxe Kondi Booster, Royal Club eller Shaker" mister nu Sodavand, fordi en exclude gælder hele overskriften.

**Runde 2: slikord og manglende bøjninger (A + D).**
- Slik fik generiske ord for varetypen: "flødebolle", "snebolde", "karamel", "lakrids", "bolsjer", " skum " og "juleskum" (exclude "karamelsauce"). Chokolade fik "barre", Pålægschokolade "chokopålæg", Is "ispralin" og Kyllingelår "hele lår".
- Mærker er ikke tilføjet. Taksonomiens regel om, at mærker kun bruges, når mærket kun laver én slags vare, gælder stadig.

**Runde 3: resterende enkeltfejl (E).**
- Bacon fik exclude "hakkebøf" (hakkebøffer med bacon er ikke bacon). Spegepølse fik exclude "hapser" (snack). Skinkepålæg bruger nu "hamburgerryg i skiver" i stedet for "hamburgerryg", fordi en hel hamburgerryg er en steg og ikke pålæg (regel 3).

**Rettelser efter review.** Et kodereview (Claude Sonnet) afprøvede de nye ord på opdigtede overskrifter, der ikke er fra testsættet, og fandt fire ord, der ville ramme forkert i andre uger. De er strammet:
- "barre" → " barre " som helt ord, så "Proteinbarre" og "Müslibarre" ikke bliver Chokolade.
- "karamel" → "karameller", så "Karamelliseret løg" og "Karamel yoghurt" ikke bliver Slik. Koster "Guld-karamel" (1 FN).
- " skum " er fjernet fra Slik ("Skum bad", "Mammen skum"). "juleskum" bliver.
- Kyllingelår fik exclude " gris ", " and " og "kalkun" ("Hele lår af gris"). Slik fik exclude " te " ("Lakrids te"). Exclude "karamelsauce" er fjernet, da "karamel" ikke længere er et keyword.

| | Precision | Recall | TP / FP / FN | Falske alarmer |
|---|---|---|---|---|
| Baseline (17. nov) | 91,2 % | 86,1 % | 155 / 15 / 25 | 11 af 234 |
| Efter facitrettelser | 92,4 % | 86,3 % | 157 / 13 / 25 | 9 af 232 |
| Runde 1 | 98,1 % | 87,4 % | 159 / 3 / 23 | 1 af 232 |
| Runde 2 | 98,3 % | 95,1 % | 173 / 3 / 9 | 1 af 232 |
| Runde 3 | 100,0 % | 95,1 % | 173 / 0 / 9 | 0 af 232 |
| Efter review (endelig) | 100,0 % | 94,5 % | 172 / 0 / 10 | 0 af 232 |

**Tilbageværende fejl (10), alle FN:**
- Varetypen står kun som mærke eller produktnavn (6): "Ferrero collection", "Kinder Bueno …", "THEM Guld eller Fætter Kras", "Toms festival … Geisha, Merci gaveæske", "Naturli' drik" og "Skildpadde 3 pak, Guld-karamel …". Kræver mærker eller meget brede ord som keywords, hvilket taksonomiens regel udelukker.
- Exclude-ordet "kalender" udelukker hele overskriften (2): "Skipper's piber eller … julekalender".
- "Booster" udelukker hele overskriften (1), se runde 1.
- "Coop kylling" (1): " kylling " alene ville også ramme "kylling-brystfilet".

### Holdout-måling (1. dec)

`npm run evaluate:holdout` kørt én gang på den endelige taksonomi (commit ab59aaa). Taksonomien er ikke ændret bagefter.

| | Precision | Recall | TP / FP / FN | Falske alarmer |
|---|---|---|---|---|
| Testsæt (endelig) | 100,0 % (95 %-KI 97,8–100) | 94,5 % (90,2–97,0) | 172 / 0 / 10 | 0 af 232 |
| Holdout | 91,1 % (82,8–95,6) | 93,5 % (85,7–97,2) | 72 / 7 / 5 | 6 af 127 |

Konfidensintervallerne er Wilson-intervaller. Recall holder: intervallerne overlapper. Precision falder: intervallerne overlapper ikke.

**De 12 forkerte tilbud:**
- Afledte varer, som ingen exclude dækker (5 FP): "pizzasnegle" (2), "færdig pastaret", "brownie med belgisk chokolade" og "kalkunbacon". Samme fejltype som gruppe B i fejlanalysen, men med nye ord.
- Manglende ord eller ordstilling (5 FN): "flødeis", "flødehavarti", "laksestykke", "hel økologisk kylling" (ordet står mellem "hel" og "kylling") og "kyllingekød" i en opremsning med "hakket".
- Grænsetilfælde (2 FP): "Mammen ost" (mærke og ost, typen fremgår ikke) og "røget skinke" ved siden af bacon (Skinkepålæg).

**Vurdering af holdout.** Recall-ordene generaliserer godt, men exclude-listerne gør det ikke: de dækker de afledte varer, der var i testsættet, og ikke dem i en ny uge. 1 tilbud ud af 21 uden kategori får alligevel en (6 af 127). Holdout er kun 77 facit-par, så tallene er usikre (se intervallerne).

**Vurdering.** 100 % precision på udviklingssættet betyder ikke, at matcheren er fejlfri. Ændringerne er lavet ud fra netop disse fejl, så tallene er stærkt optimistiske. Det ærlige tal er holdout-målingen i rapportfasen. De fleste ændringer er generelle regler (fx "tilberedte varer udelukkes"). Seks er dog lavet ud fra ét enkelt tilbud: "hapser", "hakkebøf", "ispralin", "chokopålæg", "booster" og "pebernødder". De nye ord er kun afprøvet på testsættet og på reviewets opdigtede overskrifter, ikke på andre ugers tilbud. Den største strukturelle begrænsning er, at en exclude gælder hele overskriften. Et tilbud med flere varer mister derfor en kategori, hvis bare én af varerne er udelukket.
