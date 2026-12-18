---
title: Landing multi-métiers
date: 2026-12-18
tags: [journal]
---

# 2026-12-18 — Landing multi-métiers (v0.6)

Demande : une landing qui « en jette » et ne se concentre plus seulement sur l'avion, car l'aéroport compte bien d'autres métiers.

## Fait

- Hero : défilement automatique des 6 métiers (5,5 s, pause au survol, désactivé si « réduire les animations ») ; la scène 2.5D change (comptoir, sûreté, piste, cabine, cockpit), le titre devient « Ton anglais, prêt pour **la piste.** », une bulle affiche une réplique d'anglais du métier, le tableau à volets affiche vol, lieu et statut. Onglets cliquables avec barre de progression ; le bouton « Essayer » lance la mission du métier affiché.
- Bande de chiffres (parcours, missions, situations, accents) calculée depuis `TRACKS`.
- Tableau des départs « Un aéroport, des dizaines de métiers » : 6 parcours ouverts (cliquables → première mission) et 5 à venir (maintenance, fret, PMR, accueil, coordination avion), avec l'anglais exigé repris de l'[audit Air France](../audit-formations-air-france.md) ; « À préciser » quand le niveau n'a pas été sourcé.
- `App.jsx` : nouvelle prop `onTry` sur la landing. Styles dans `src/styles.css` (bloc « Landing v0.6 »).

## Vérifié

- Build OK (378 Ko de JS, 120 Ko compressé).
- Navigateur : rotation et clic sur un onglet (Cockpit), tableau, clic sur la ligne Sûreté → mission « Screening instructions » ouverte, aucune erreur console ; vue téléphone 375 × 812.

## Retour utilisateur : « beaucoup trop chargé, des éléments se chevauchent »

Constat en 1280 × 800 : titre sur 5 lignes qui remontait sous le logo, onglets sur deux lignes, panneaux et tableau de la scène visibles à travers le texte, bouton « S'inscrire » illisible sur le décor clair ; en 375 px, logo collé au bouton.

Allègement :
- Hero : plus d'étiquette jaune, de bulle de réplique ni de tableau à volets ; titre réduit (`clamp(2.1rem, 3.6vw, 3.1rem)`), 3 lignes ; texte d'une phrase ; onglets texte seul, petits, sur une ligne ; contenu dans le flux (flex) au lieu d'être centré en absolu, donc plus de chevauchement avec la barre du haut ; dégradé plus opaque à gauche pour masquer le décor sous le texte ; « S'inscrire » en bouton plein.
- Bande de chiffres supprimée (les chiffres passent dans une phrase au-dessus du tableau).
- Tableau : seulement les 6 parcours ouverts (code, métier, anglais exigé, flèche) ; les métiers à venir tiennent sur une ligne « Bientôt ». Plus de statut clignotant.
- Mobile : logo réduit à « SKYLAB », statut remplacé par une flèche.

Vérifié dans le navigateur en 1280 × 800, 1024 × 700 et 375 × 812 : aucun élément ne se chevauche, la rotation fonctionne, build OK.
