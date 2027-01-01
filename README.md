# Laserbyen

Generator til laserskårne modelbygninger i 1:87 (H0) og andre skalaer. Kører i browseren uden installation.

![Laserbyen med et byg selv-hus](docs/skaermbillede.png)

![Gågade med fire byhuse](docs/byhuse.png)
![Gård med længe på tværs](docs/gaard.png)
![Pølsevogn](docs/poelsevogn.png)
![Pavillon med 8 sider](docs/pavillon.png)

## Hvad den laver

- Byg selv-hus: et hovedhus med op til 10 fløje, udbygninger og tårne med hver deres mål, vægge, tag og vinduer
- Byhuse med butikker: en gade, hvor hvert hus har sin egen gavl, farve, butik, skilt, markise og port
- Pølsevogn på hjul, pølsebar, aviskiosk og pavillon med 6 eller 8 sider, med ståborde og stativer
- Gårde med halvvalm, valmede hjørner, længer på tværs, ovenlys og solceller
- Huse, rækkehuse, kirker, signalposter, remiser, drejeskiver, broer, perroner, hegn og mure
- Justerbare mål i meter, som på den rigtige bygning
- Antal vinduer og døre pr. etage på hver facade, og hver enkelt kan trækkes på plads. De flyttes fri af hinanden, så de ikke overlapper
- 3D-visning og samling trin for trin med numre på delene
- Plader i 1:1 mm som SVG og DXF, plus stykliste

Et bestemt hus eller en tilbygning fjernes med "Fjern" i listen, eller ved at trykke på huset i 3D. "Fortryd" henter det tilbage.

## Kør den

Åbn `index.html` i en browser. Clipper, three.js og skrifttyper hentes fra nettet, så der skal være internet.

## Farver i filerne

| Farve | Lag | Betydning |
|---|---|---|
| Rød | `SKAER` | Skær igennem |
| Blå | `RIDS` | Rids overfladen |
| Grøn | `NUMRE` | Samlenumre (valgfri) |

## Taget

Som standard er taget i to lag. Den indvendige tagplade holder i tapperne på gavle og spær. En tynd plade med tagsten limes ovenpå og skjuler alle huller. Under "Detaljer" kan det ændres til ét lag med lim eller synlige tapper.

Kirker får en tynd indvendig tagplade på 1 mm. Spir og pyramidetage bygges på to krydsede gratspær, der stikker op mellem fire tynde plader og bliver til gratsten helt til toppen.

Hvor to tagflader mødes i et indvendigt hjørne, er de skåret langs én ret linje. Det øverste lag er trukket 0,5 mm tilbage på hver side, så der bliver en smal skotrende.

## Murene

Væggene samles med fingre og tapper i 2 mm. En facadeplade i 1 mm med mønstret limes udenpå og skjuler samlingerne. Bygningen bliver derfor 1 mm større på hver udvendig side. Under "Detaljer" kan man vælge synlige samlinger i stedet.

## Flange til vinduer og døre

Hullet i den indvendige væg er mindre end vinduet, så vinduet ligger an mod en kant inde i facadepladen. Et vindue på 1,00 m får som standard et hul på 1,05 m i facaden og 0,80 m i væggen. Flange og luft indstilles under "Flange til vinduer og døre", og flangen kan også sættes for hver enkelt åbning. Kviste, tagrytter og førerhus har kun ét lag og derfor ingen flange.

## Før du skærer

Mål pladens tykkelse med skydelære, og skær prøvestykket først. Skriv den pasning, hvor tappen sidder stramt, under "Laser og materiale".

## Filer

- `geo.js`: geometri, samlinger, pladelægning, SVG og DXF
- `data.js`: bygningstyper, indstillinger og eksempler
- `app.js`: brugerfladen
- `test/samling.js`: samler alle eksempler i 3D og tjekker, at ingen dele støder sammen, og at facaderne ikke har huller

Kør testen med `npm install` og derefter `npm test`. `node test/samling.js tilfaeldig 100 7` bygger 100 tilfældige bygninger (7 er startværdien) og leder efter fejl. Ved tilfældige mål kan der stadig være sammenstød i 1-2 ud af 100.
