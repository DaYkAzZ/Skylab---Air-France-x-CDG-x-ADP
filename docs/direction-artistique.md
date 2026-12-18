---
title: Direction artistique
date: 2026-12-17
tags: [da, design]
---

# Direction artistique : « Livrée & Signalétique »

**Idée directrice.** SkyLab ne ressemble ni à une app SaaS ni à un jeu mobile générique. L'interface emprunte à trois objets réels de l'aérien : la **livrée Air France** (blanc, bleu marine, filets rouges, élégance sobre), la **signalétique de Paris-CDG** (pictogrammes pleins, capitales, codes, jaune directionnel, typographie héritée de Frutiger) et l'**univers institutionnel Groupe ADP / Paris Aéroport** (indigo profond, touche d'orange, lignes de pistes). On retrouve tout cela dans des objets familiers : carte d'embarquement, tableau des départs, galons, panneaux de porte.

> [!IMPORTANT]
> La note [Vision](vision.md) prévoit « aucun logo officiel tant que la charte n'est pas fournie ». Cette DA prépare l'intégration des logos, mais il faut **demander aux trois partenaires leurs fichiers et leur charte officiels**, puis faire valider les maquettes avant toute mise en ligne. Une marque reste protégée par le droit des marques même quand le fichier est dans le domaine public pour le droit d'auteur.

Tokens prêts à l'emploi : `src/theme/tokens.css`.

## 1. Recherche : identités publiques

### Air France

| Élément | Valeur | Statut | Source |
|---|---|---|---|
| Bleu marine (logo) | `#051039` | vérifié, lu dans le SVG Commons | [Air_France_Logo.svg](https://upload.wikimedia.org/wikipedia/commons/4/44/Air_France_Logo.svg) |
| Rouge (logo) | `#FF0000` | vérifié, lu dans le même SVG | idem |
| Bleu « Oxford », PMS 281 C | `#002157` | estimé (site tiers) | [brandpalettes.com](https://brandpalettes.com/air-france-airlines-logo-colors/) |
| Rouge alternatif | `#F71D25` / `#EF3340` | estimé (les sites tiers ne concordent pas) | [brandpalettes.com](https://brandpalettes.com/air-france-airlines-logo-colors/), [madegooddesigns.com](https://madegooddesigns.com/air-france-brand-guidelines/) |
| Typographie du logo | non publiée. Le mot-symbole actuel est un sans-serif **étendu**, conçu par Brandimage (Desgrippes & Laga) en 2009 | partiellement vérifié | [Business Travel News Europe](https://www.businesstravelnewseurope.com/Air-Travel/Air-France-unveils-new-logo-press-release), [madegooddesigns.com](https://madegooddesigns.com/air-france-font/) |
| Héritage typo | logotype historique en Antique Olive Nord (Roger Excoffon) | vérifié (historique) | [AGI, Air France](https://a-g-i.org/design/air-france) |
| Livrée | fuselage blanc (« Eurowhite »), titre AIRFRANCE bleu à l'avant, dérive blanche barrée de bandes obliques bleues et rouges, bas de bandes infléchi depuis la mise à jour de 2008-2009 | vérifié dans les grandes lignes (nombre de bandes variable selon les sources) | [AirlineGeeks](https://airlinegeeks.com/2025/01/17/livery-of-the-week-air-france/), [Ask the Pilot](https://askthepilot.com/des-couleurs-magnifique/), [FlightGlobal](https://flightglobal.com/picture-air-frances-new-livery-retains-much-of-current-scheme/85060.article) |
| Principes | le site corporate décrit le bleu et le blanc traditionnels « énergisés » par le rouge, avec une élégance à la française | vérifié (texte), page parfois bloquée en 403 | [corporate.airfrance.com/en/creations](https://corporate.airfrance.com/en/creations) |

### Paris Aéroport (marque grand public de Groupe ADP, aéroport Paris-CDG)

| Élément | Valeur | Statut | Source |
|---|---|---|---|
| Indigo | `#2A2A7E` | vérifié, lu dans le SVG Commons | [Paris_Aéroport_logo.svg](https://upload.wikimedia.org/wikipedia/commons/b/ba/Paris_A%C3%A9roport_logo.svg) |
| Orange | `#E74011` | vérifié, lu dans le même SVG | idem |
| Logo | Tour Eiffel stylisée qui forme aussi un « A », une couronne et des lignes d'avions ou de pistes. Identité conçue par le collectif H5, stratégie de marque par Babel (2016) | vérifié | [H5, projet Paris Aéroport](https://www.h5.fr/fr/projects/paris-aeroport), [CB News](https://www.cbnews.fr/node/17059) |
| Signature | « Paris vous aime » | vérifié | [CB News](https://www.cbnews.fr/node/17056), [La Réclame](https://lareclame.fr/babel-bilan-parisaeroport-159038) |
| Typographie de marque | non publiée. Une source tierce cite Fira Sans et Work Sans | **non vérifié** | [madegooddesigns.com](https://madegooddesigns.com/charles-de-gaulle-airport-font/) |
| Signalétique CDG | Adrian Frutiger a dessiné le caractère « Roissy » pour la signalétique de CDG au début des années 1970, puis l'a adapté en **Frutiger** (Linotype, 1976). Les dates varient selon les sources | vérifié | [Wikipedia, Frutiger](https://en.wikipedia.org/wiki/Frutiger_(typeface)), [Fast Company](https://fastcompany.com/3051081/rip-type-design-legend-adrian-frutiger/) |
| Jaune directionnel de la signalétique | `#FFC72C` environ | **estimé** (observation, aucune spécification publique trouvée) | aucune |

### Groupe ADP

| Élément | Valeur | Statut | Source |
|---|---|---|---|
| Indigo | `#28297D` (couleur unique du logo) | vérifié, lu dans le SVG Commons | [Groupe_ADP_logo.svg](https://upload.wikimedia.org/wikipedia/commons/8/8e/Groupe_ADP_logo.svg) |
| Architecture de marque | depuis avril 2016, « Groupe ADP » est la marque corporate et B2B, « Paris Aéroport » la marque voyageurs | vérifié | [TourMaG](https://www.tourmag.com/Aeroports-de-Paris-change-de-nom-et-devient-Paris-Aeroport_a79965.html), [Wikipedia](https://en.wikipedia.org/wiki/Groupe_ADP) |
| Charte détaillée | non publique, à demander au service presse | aucune | aucune |

**Constat.** Les trois marques partagent un **bleu nuit / indigo** très proche (`#051039`, `#28297D`, `#2A2A7E`) et un **accent chaud** (rouge AF, orange Paris Aéroport). C'est le socle naturel de la palette. Aucune des trois n'utilise de dégradé, de flou ou de néon.

## 2. Sources des logos (rien n'a été téléchargé)

| Logo | URL exacte du fichier | Format, taille | Licence / conditions |
|---|---|---|---|
| Air France (mot-symbole) | https://upload.wikimedia.org/wikipedia/commons/4/44/Air_France_Logo.svg ([page](https://commons.wikimedia.org/wiki/File:Air_France_Logo.svg)) | SVG, viewBox `0 0 189 18`, 1,7 Ko, 2 couleurs (`#051039`, `#F00`) | Commons : **PD-textlogo** (domaine public au titre du droit d'auteur) + bandeau **Trademarked**. Usage de la marque soumis à l'accord d'Air France. |
| Paris Aéroport | https://upload.wikimedia.org/wikipedia/commons/b/ba/Paris_A%C3%A9roport_logo.svg ([page](https://commons.wikimedia.org/wiki/File:Paris_A%C3%A9roport_logo.svg)) | SVG, environ 104 × 70, 13 Ko, couleurs `#2A2A7E` et `#E74011` | PD-textlogo + Trademarked. Accord de Groupe ADP requis. |
| Groupe ADP | https://upload.wikimedia.org/wikipedia/commons/8/8e/Groupe_ADP_logo.svg ([page](https://commons.wikimedia.org/wiki/File:Groupe_ADP_logo.svg)) | SVG (Inkscape), environ 95 × 80, 12 Ko, monochrome `#28297D` | PD-textlogo + Trademarked. Accord de Groupe ADP requis. |
| Pictogrammes AIGA/DOT (50 symboles transport) | [aiga.org/resources/symbol-signs](https://www.aiga.org/resources/symbol-signs), [Wikipedia, DOT pictograms](https://en.wikipedia.org/wiki/DOT_pictograms) | EPS / GIF chez AIGA ; versions SVG sur Commons | Domaine public (œuvre du gouvernement américain). Exception : le symbole Croix-Rouge est protégé, ne pas l'utiliser. |
| Material Symbols (complément de pictos) | [fonts.google.com/icons](https://fonts.google.com/icons) | SVG / police variable | Apache 2.0 |

**Sources officielles.** Aucune médiathèque publique de logos n'a été trouvée pour Air France ni pour Groupe ADP : la page `corporate.airfrance.com` ne propose pas de téléchargement, et l'espace presse de `groupe-adp.com` n'est pas indexé. Comme le partenariat est réel, la bonne démarche est de **demander les kits logo (SVG + charte) aux directions de la communication** des partenaires. Les fichiers Commons ne servent qu'aux maquettes internes. Les sites Airhex et WorldVectorLogo sont non officiels : à éviter.

## 3. Palette (tokens)

Règle des proportions : **70 % blanc livrée / papier, 20 % bleu nuit, 8 % neutres béton, 2 % rouge ou orange**. Le rouge est l'accent d'action, l'orange un accent rare.

| Token | Hex | Rôle |
|---|---|---|
| `--paper` | `#F7F6F2` | fond 2D (blanc livrée, légèrement chaud) |
| `--white` | `#FFFFFF` | cartes |
| `--navy-900` | `#051039` | encre, fonds sombres, en-têtes (= bleu AF) |
| `--navy-950` | `#030A26` | fond des scènes 3D et du quiz |
| `--indigo-600` | `#28297D` | liens, sélection, focus (= indigo ADP) |
| `--red-600` | `#D7141F` | CTA principal, erreur (rouge AF adapté au texte) |
| `--orange-500` | `#E74011` | accent Paris Aéroport : un seul élément par écran (série, nouveauté) |
| `--sign-yellow` | `#FFC72C` | signalétique : numéros de porte, focus en thème nuit |
| `--tarmac-900` | `#16181E` | tableau des départs |
| `--concrete-300/500` | `#C9CCD3` / `#8A8F9C` | filets, états désactivés |
| `--ok` / `--warn` / `--ko` | `#138A4B` / `#C98A00` / `#D7141F` | statuts (vert taxiway, ambre « delayed », rouge stop bar) |

Interdits : dégradés de texte (`.grad`), dégradés bleu-orange en fond, `backdrop-filter` sur les cartes, ombres colorées lumineuses. Une exception tolérée : un dégradé **atmosphérique** dans le ciel 3D, parce qu'il imite un phénomène réel.

## 4. Typographie

| Usage | Police (libre, Google Fonts) | Pourquoi | Réglages |
|---|---|---|---|
| Titres, chiffres XP géants | **Archivo**, axe largeur à 112-125 % | rappelle le mot-symbole étendu d'Air France sans le copier | `font-stretch: 125%`, graisse 700-800, `letter-spacing: -0.01em`, capitales pour les sur-titres |
| Texte courant, formulaires | **Hind** | humaniste et lisible, dans l'esprit Frutiger / Roissy (la police de Frutiger reste propriétaire chez Linotype) | 400 / 600, interlignage 1,55 |
| Codes, portes, horaires, tableau des départs, compteurs | **B612 Mono** | dessinée pour les écrans de cockpit Airbus, open source (OFL) : authentiquement aéronautique | chiffres tabulaires, capitales, `letter-spacing: 0.04em` |

Si les partenaires fournissent leurs polices propriétaires, elles ne remplacent les nôtres que dans les zones co-brandées. Le reste de l'UI garde la DA SkyLab.

Règles de signalétique : libellés courts en CAPITALES et en anglais (`GATE`, `BOARDING`, `FLIGHT`), traduction française en dessous, plus petite et en `--ink-3`. On retrouve le bilinguisme des panneaux de CDG, ce qui sert aussi la pédagogie.

## 5. Iconographie : fin des emojis

- **Style** : pictogrammes **pleins** (pas de contour fin), construits sur une grille de 24 px, placés dans un **carré** à coins de 2 px. Blanc sur `--navy-900` par défaut, noir sur `--sign-yellow` pour l'orientation, comme les panneaux d'aéroport.
- **Base** : set AIGA/DOT (domaine public) pour bagages, billets, douane, départs, arrivées, attente et information. Les manques sont comblés avec Material Symbols *Sharp Filled* (Apache 2.0), retouchés pour garder des formes pleines.
- **Implémentation** : un composant `<Pictogram name="baggage" />` qui sert un sprite SVG local, `fill="currentColor"`.

| Emoji actuel | Remplacement |
|---|---|
| 🧳 Agent d'escale | bagage AIGA + comptoir |
| 🦺 Agent de piste | silhouette de placier avec bâtons de guidage |
| 🛂 Sûreté | portique de contrôle (AIGA « Customs » adapté) |
| 🧑‍✈️ PNC | siège cabine + silhouette |
| 🛩️ Pilote | avion en montée (AIGA « Departures ») ou casquette à galons |
| 🔧 Maintenance | clé + nacelle moteur |
| ❤️ vies | 3 pastilles « carburant » (jauge à segments) |
| 🔥 série | flèche de piste ou chevrons, en `--orange-500` |

## 6. Composants

- **Boutons** : rectangles à rayon 4 px. Primaire : fond `--red-600`, texte blanc, capitales Hind 600 avec `letter-spacing: .06em`. Secondaire : fond `--navy-900`. Tertiaire : contour 1 px `--navy-900`. L'état pressé fonctionne par translation de 1 px et non par fausse épaisseur 3D. Le focus est un anneau `--focus-ring` (jaune en thème nuit).
- **Cartes « carte d'embarquement »** pour les missions, le récapitulatif d'inscription et le résultat. Fond blanc, **talon détachable** à droite séparé par une perforation (bord pointillé + deux demi-cercles découpés via `mask`). On y affiche les champs `FLIGHT SKY204 · GATE B12 · SEAT 4A · CLASS CADET`, en B612 Mono pour les valeurs et en petites capitales `--ink-3` pour les libellés. Code-barres décoratif dans le talon. Un filet rouge de 3 px en haut rappelle la livrée.
- **Tableau des départs (split-flap)** pour la liste des missions du jour (le Hangar utilise depuis la v0.7 des « ordres de mission » sur fond béton sombre, bande de signalisation jaune et noire, voir [Scènes & animations](scenes-animations.md#hangar)) et le statut de candidature. Fond `--tarmac-900`. Chaque caractère est une tuile `--r-1` avec une ligne médiane sombre et du texte blanc ou jaune. Colonnes `TIME · FLIGHT · DESTINATION · GATE · STATUS`, statuts `BOARDING` (vert), `DELAYED` (ambre), `GATE CLOSED` (rouge), `LANDED` (blanc). L'animation `rotateX` dure 70 ms par caractère, décalée, et seulement au changement de valeur. `prefers-reduced-motion` la remplace par un fondu.
- **Grades = galons** : les grades sont des **galons de manche** façon pilote (1 à 4 bandes dorées sur fond marine). Ce code est reconnu dans le métier et bien plus spécifique qu'une étoile.
- **Badges** : des écussons rectangulaires façon panneau (pictogramme carré à gauche, libellé en capitales à droite). Les badges non obtenus s'affichent en `--concrete-300`, sans cadenas emoji.
- **Pastilles de statut** (`--r-pill`) : seul endroit où l'arrondi complet est permis.
- **Champs** : fond blanc, filet 1 px, libellé en capitales au-dessus (`PASSENGER NAME / Nom`), erreur en `--ko` avec un pictogramme.
- **Barre supérieure** : `--navy-900` pleine, sans flou, avec un filet rouge de 2 px en bas.

## 7. Logos partenaires : règles d'usage

À confirmer avec les chartes officielles. Ce sont des conventions prudentes en attendant.

1. **Emplacement** : une bande « En partenariat avec » sur la landing (sous le hero), dans le pied de page de toutes les pages et sur le récapitulatif d'inscription. Les logos ne vont jamais dans l'UI de jeu, sauf la livrée de l'avion.
2. **Ordre** : alphabétique pour éviter toute hiérarchie implicite (**Air France · Groupe ADP · Paris Aéroport**), sauf consigne contraire des partenaires. Si ADP préfère une seule marque, on garde *Paris Aéroport* (marque voyageurs, CDG) et on retire *Groupe ADP*.
3. **Fond** : blanc ou `--paper` uniquement, en couleurs d'origine. Pas de version blanche sur fond marine sans fichier « négatif » officiel. Jamais sur une photo ni sur la scène 3D.
4. **Zone de protection** : au minimum la moitié de la hauteur du logo sur tous les côtés (`--logo-clear`), et 48 px entre deux logos.
5. **Taille** : même **hauteur optique** (28 px sur desktop, 20 px sur mobile). Le mot-symbole Air France, très horizontal, se règle à la hauteur de capitale et pas à la hauteur de boîte.
6. **Interdits** : recolorer, déformer, ajouter une ombre ou un contour, animer, fusionner avec le logo SkyLab.
7. **Logo SkyLab** : un mot-symbole Archivo étendu « SKYLAB » + « English » en Hind, avec un filet rouge. On supprime le carré dégradé pivoté.

## 8. Livrée de l'avion

> [!NOTE]
> Depuis la v0.5 l'avion est dessiné en 2.5D : `planeSvg(id, livery)` dans `src/scenes/flight.js` (`livery` = `partner` pour la livrée Air France, `skylab` pour l'avion neutre du quiz). Les mentions de `src/three/` ci-dessous sont historiques.

Modèle actuel : `src/three/Plane.jsx` (props `accent` et `accent2`, actuellement cyan et orange).

- **Fuselage** : `--livery-white #F4F4F1`, `roughness 0.45`, `metalness 0.05` (peinture satinée et non chrome). Le ventre est en `#E6E7EA`.
- **Logo AIR FRANCE** : sur le **fuselage avant, des deux côtés**, au-dessus de la ligne des hublots, entre la porte avant et l'emplanture de l'aile, en bleu `#051039`. Mise en œuvre : `CanvasTexture` (SVG officiel dessiné dans un canvas 2048 × 256) posé sur un `PlaneGeometry` courbé ou un `DecalGeometry`, avec `transparent` et `polygonOffset` pour éviter le z-fighting. Côté gauche, on inverse les UV pour que le texte reste lisible.
- **Dérive** : blanche, avec des **bandes obliques** (trois bleues `#051039`, une rouge `#E1141C`) inclinées vers l'arrière et légèrement infléchies à la base. Ce sont des boîtes fines ou une texture canvas. On ne met **pas** le logo sur la dérive : les bandes suffisent à signer Air France, comme sur les vrais appareils.
- **Moteurs** : nacelles blanches, entrée d'air métal `#C9CCD3`, cône sombre.
- **Saumons / winglets** : blancs, éventuellement liseré marine.
- **Hublots** : bande de petits rectangles `#16181E` (aujourd'hui une simple surface vitrée).
- **Immatriculation** fictive `F-SKYL` en B612 Mono sur le fuselage arrière, pour qu'on ne confonde pas avec un appareil réel.
- Avion de remplacement après un crash : même livrée.

> [!WARNING]
> Mettre la livrée Air France sur un avion qui **s'écrase** dans le scénario `wrong` / `fail` risque de déplaire au partenaire. Deux options à soumettre à Air France : (a) on garde le crash, mais l'avion porte une livrée neutre « SkyLab » (blanc + filet rouge, sans logo) et la livrée AF est réservée aux scènes de succès et d'atterrissage ; (b) on remplace le crash par un incident non destructif (remise des gaz, retour au parking). Voir [Scènes & animations](scenes-animations.md).

## 9. Ambiance des scènes 3D

> [!NOTE]
> Historique : la 3D a été retirée en v0.5. Les principes (ciel de Roissy, couleurs froides, pas de dégradés hors ciel) s'appliquent aux scènes 2.5D de `src/scenes/`.

- **Ciel de jour (« ciel de Roissy »)** : zénith `#5D7FAE`, horizon brumeux `#D9E1E8`, soleil bas et froid (lumière directionnelle `#FFF4E5`, intensité modérée), avec `Fog` couleur horizon. Pas de coucher de soleil orange-violet.
- **Nuit / quiz** : fond `#030A26`. Ce sont les **feux de piste** qui donnent la couleur : bord de taxiway bleu `#2F6BFF`, axe vert `#19C46A`, piste blanche, stop bar rouge `#FF2A2A`. Le bloom ne s'applique qu'à ces sources ponctuelles (seuil élevé), pas à toute la scène.
- **Matériaux** : satinés et mats (`roughness` 0,4 à 0,7). Béton de piste `#C9CCD3` avec marquages blancs et jaunes. Le terminal est une structure blanche aux nervures fines, en hommage à l'architecture de CDG 2, sans la reproduire.
- **Nuages** : peu nombreux, gros et doux, blancs cassés. Cela aide aussi les performances (moins de draw calls).
- **Caméra** : focales longues (`fov` 30-35) façon photo de spotter, peu de rotations gratuites. Le spectaculaire vient des événements, pas d'une caméra qui tourne sans arrêt.
- **Post-process** : tone mapping ACES, une vignette légère, pas d'aberration chromatique.

## 10. Anti-« template IA » : check-list de revue

- [ ] Aucun emoji dans l'UI (contenu pédagogique compris).
- [ ] Aucun `linear-gradient` en dehors du ciel 3D.
- [ ] Aucun `backdrop-filter`.
- [ ] Un seul CTA rouge par écran.
- [ ] Rayons ≤ 8 px (sauf pastilles).
- [ ] Les chiffres et codes sont en B612 Mono.
- [ ] Chaque écran contient au moins un objet du métier (carte d'embarquement, panneau, tableau, galon).

## Décors et tenues d'après Paris-CDG (2026-12-18)

Les scènes reprennent des éléments reconnaissables de Roissy, **redessinés** en 2.5D d'après des photos de référence. Les photos ont été regardées dans le navigateur, mais **aucune n'a été téléchargée ni intégrée** à l'app.

| Élément | Ce qu'on a repris | Où | Référence |
|---|---|---|---|
| Hall du terminal 2E | voûte en coque elliptique vue dans l'axe : arcs de béton clair, lattes couleur bois, maillage de spots ronds, pignon vitré lumineux au fond, sol en pierre, moquette rouge des salles d'embarquement | `src/scenes/cdg.js` (`hall2E`), scènes comptoir et sûreté | photos du 2E sur Wikimedia Commons, par ex. [gates K51-K52](https://commons.wikimedia.org/wiki/File:CDG_terminal_gates_K51_and_K52.jpg) (CC0) |
| Signalétique | panneaux jaunes à texte noir et pictogramme ; pastilles noires arrondies des portes (« K ») | `yellowSign`, `gateSign` | photos de halls d'enregistrement CDG (Commons) |
| Aire de trafic | façade vitrée et coque du 2E, tour de contrôle | `src/scenes/ramp.js` | photos Commons du 2E côté piste |
| A350 Air France | masque noir autour des vitres du cockpit, winglet recourbé, titre AIRFRANCE, bandes de dérive | `planeSvg(…, 'partner')` | photos Commons du F-HTYA, [AirlineGeeks](https://airlinegeeks.com/2025/01/17/livery-of-the-week-air-france/) |
| Tenues Air France | bleu marine, chemise blanche, foulard bleu-blanc-rouge (escale, PNC) ; ceinture rouge et jupe pour les PNC ; pilote en veste marine à 4 galons dorés aux manches et casquette | `src/scenes/people.js` | uniforme Christian Lacroix (2005) : marine, gris, touches de rouge, foulards ([Irish Times](https://www.irishtimes.com/news/high-flyers-in-fashion-1.430763), [Air France, créations](https://corporate.airfrance.com/en/creations)) |
| Sûreté et piste | tenue sombre marquée SÛRETÉ, chemise bleu clair, sans casquette ; gilet haute visibilité et bandes réfléchissantes aux jambes | `src/scenes/people.js` | interprétation générique (les prestataires de sûreté varient) |

> [!WARNING]
> Le terminal 2E (architecte Paul Andreu) est une œuvre architecturale protégée en France, et l'uniforme Air France une création de mode. Leur représentation stylisée sert ici un programme mené **avec** Groupe ADP et Air France : faire valider ces décors et ces tenues par les deux partenaires avant toute mise en ligne publique, comme pour les logos. Non vérifié : la ceinture rouge des PNC (vue sur des photos, pas confirmée par une source écrite).

Related: [Vision](vision.md), [Scènes & animations](scenes-animations.md)
