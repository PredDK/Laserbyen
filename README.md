# Laserbyen

Generator til laserskårne modelbygninger i 1:87 (H0) og andre skalaer. Kører i browseren uden installation.

![Laserbyen med et vinkelhus](docs/skaermbillede.png)

## Hvad den laver

- Huse, rækkehuse, kirker, signalposter, remiser, drejeskiver, broer, perroner, hegn og mure
- Justerbare mål i meter, som på den rigtige bygning
- Vinduer og døre, der trækkes på plads på hver facade
- 3D-visning og samling trin for trin med numre på delene
- Plader i 1:1 mm som SVG og DXF, plus stykliste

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

Hvor to tagflader mødes i et indvendigt hjørne, er de skåret langs én ret linje. Det øverste lag er trukket 0,5 mm tilbage på hver side, så der bliver en smal skotrende.

## Murene

Væggene samles med fingre og tapper i 2 mm. En facadeplade i 1 mm med mønstret limes udenpå og skjuler samlingerne. Bygningen bliver derfor 1 mm større på hver udvendig side. Under "Detaljer" kan man vælge synlige samlinger i stedet.

## Før du skærer

Mål pladens tykkelse med skydelære, og skær prøvestykket først. Skriv den pasning, hvor tappen sidder stramt, under "Laser og materiale".

## Filer

- `geo.js`: geometri, samlinger, pladelægning, SVG og DXF
- `data.js`: bygningstyper, indstillinger og eksempler
- `app.js`: brugerfladen
- `test/samling.js`: samler alle eksempler i 3D og tjekker, at ingen dele støder sammen

Kør testen med `npm install` og derefter `npm test`.
