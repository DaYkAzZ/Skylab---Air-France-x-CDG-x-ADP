---
title: État du projet
date: 2026-12-19
tags: [etat, skylab]
---

# État du projet

> [!IMPORTANT]
> Mettre à jour cette note (et ajouter une entrée au [journal](journal/INDEX.md)) à chaque session qui modifie le projet.

**Version :** prototype v0.7 · **Dernière mise à jour :** 2026-12-19

## Ce qui fonctionne

- **Rendu 100 % 2.5D** (SVG + Web Animations API) : la 3D (Three.js) a été retirée le 2026-12-18 ([décision](decisions/2026-12-18-tout-en-2-5d.md)). App entière : 418 Ko de JS (133 Ko compressé), contre plus de 1,4 Mo avant.
- **Contenu refondu à partir des besoins des étudiants** ([Parcours apprenant](parcours-apprenant.md)) : 6 parcours (agent·e d'escale, sûreté, piste, PNC, pilote/ATC, recrutement), niveaux A2 / B1 / B2 / niveau 4 OACI, **19 missions, 134 questions**, entièrement en anglais. Le français n'apparaît que via le bouton « Aide FR » de chaque question.
- Exercices : dialogue (on entend un passager, un collègue ou un recruteur et on choisit sa réplique), écoute avec **accents** (britannique, américain, indien, australien) et version ralentie, phrase à compléter, phrase à reconstruire, QCM. Les réponses sont mélangées à l'affichage.
- **Décors Paris-CDG** : hall voûté du terminal 2E derrière le comptoir et la sûreté, façade du 2E et tour côté piste, A350 Air France détaillé, tenues Air France / sûreté / piste refaites d'après photos ([DA](direction-artistique.md)). À faire valider par ADP et Air France.
- **Direction artistique « Livrée & Signalétique »** ([Direction artistique](direction-artistique.md)).
- **Landing multi-métiers (v0.6)** : le hero fait défiler les 6 métiers (scène 2.5D, titre « prêt pour le comptoir / la sûreté / la piste… »), petits onglets cliquables avec barre de progression ; tableau des 6 parcours ouverts, cliquables vers leur première mission, et une ligne « Bientôt » pour 5 autres métiers (maintenance, fret, PMR, accueil, coordination avion) avec l'anglais exigé issu de l'[audit](audit-formations-air-france.md).
- Inscription en 3 étapes ([Inscription](inscription.md)). Le hangar s'ouvre sur le parcours du métier choisi.
- **Hangar immersif (v0.7)** : une scène 2.5D de hangar avec **une baie par métier** (comptoir école, portique et rayons X, A350 et placeur, maquette de cabine, simulateur sur vérins, bureau d'entretien). Choisir un métier fait glisser la caméra (parallaxe sur 3 plans), la baie s'allume et joue **sa propre animation en boucle**. Sous la scène : onglets de baies, puis les missions en « ordres de mission » (READY / OPEN / DONE / LOCKED) groupés par niveau. Carte « Cours à Paris-CDG », grades, XP, objectif quotidien, badges. Voir [Scènes & animations](scenes-animations.md#hangar).
- Missions : scène métier 2.5D animée par question ([Scènes & animations](scenes-animations.md)), 3 vies, erreurs rejouées en fin de mission, interface en anglais, résultat en carte d'embarquement.
- Lien direct vers une mission : `/?unit=ps-welcome` (ids dans `src/data/tracks/`).
- **Outil de retour** : onglet jaune « Retour » en haut à droite, sélection d'un élément, texte copié dans le presse-papier.
- Responsive : sur ordinateur la scène occupe l'espace à droite du panneau ; sur téléphone elle est recadrée au-dessus du panneau sur les personnages.

## Limites connues

- **Audit Air France du 2026-12-18** ([note](audit-formations-air-france.md)) : les situations métier sont bien couvertes, mais **aucun exercice oral ni écrit** alors que LILATE, Linguaskill, PSY0 cadets et FCL.055 évaluent l'oral ; parcours pilote calé sur OACI 4 alors qu'Air France exige le **niveau 5** (filière pro) ; pas de préparation aux certifications.

- **Aucun backend** : profil et progression en `localStorage` (clé `skylab.v1`). Les candidatures ne partent nulle part.
- Pas d'auth, pas d'espace coordinateur / admin, pas d'export des inscrits.
- Voix et accents dépendent des voix installées sur l'appareil (sinon une autre voix anglaise est utilisée).
- Contenu rédigé sans validation métier : à relire par les formateurs des partenaires (phraséologie OACI, procédures sûreté, vocabulaire piste).
- Pas encore de test de positionnement : le niveau est choisi librement dans le tableau.
- Pas de parcours Maintenance, fret, PMR, accueil ni coordination avion (annoncés « bientôt » sur la landing ; leur niveau d'anglais exigé reste « à préciser »).
- **Logos partenaires** intégrés (`public/brand/`), à valider avec les partenaires avant toute mise en ligne publique. L'avion qui peut s'écraser porte une livrée neutre SkyLab ; la livrée Air France est réservée au hero, à la piste et au terminal.
- **Hangar, petits défauts sur téléphone** : le placeur de la baie 03 est hors cadre ; la barre d'onglets ne défile pas jusqu'à la baie active quand on utilise les flèches de la scène ou à l'ouverture ; les noms de métier y sont tronqués (« Agent… »).
- Hangar, baie 06 : un montant de la cloison vitrée passe devant le texte « NOW HIRING ».
- Hangar : le mode `prefers-reduced-motion` est codé mais n'a pas été testé.
- Le mode démo (sans inscription) crédite quand même l'XP.

## Reprendre le travail (nouvelle session)

1. Lire ce fichier, puis [Parcours apprenant](parcours-apprenant.md) (le « pourquoi » du contenu) et [Contenu pédagogique](contenu-pedagogique.md) (le format des missions).
2. Lancer : `npm install` puis `npm run dev` (http://localhost:5173). Une mission directe : `/?unit=ps-welcome`.
3. Dernier commit poussé : le commit « feat: v0.7 » sur `origin/main` (voir `git log`). Hors commit volontairement : voir [Workflow git](workflow-git.md).
4. Pour committer : directement depuis la session, ou via un agent Haiku à relancer, cf. [Workflow git](workflow-git.md).
5. Préférences de l'utilisateur à respecter :
   - rendu **2.5D uniquement** (plus de 3D) ;
   - contenu **en anglais**, le français seulement en aide ;
   - toujours partir du besoin de l'**étudiant** qui vise un métier de l'aérien ;
   - « cours en physique » = cours **en présentiel** à CDG, jamais de cours de physique.
   - **axe de travail actuel : UX et UI** (les programmes sont jugés bien avancés, annoncé le 2026-12-18).
6. Par où reprendre côté UX/UI : les petits défauts du hangar listés dans les limites ci-dessus, puis la [roadmap](roadmap.md).
7. En attente côté utilisateur : retour sur le hangar v0.7 (rythme des animations, lisibilité), sur la v0.5 (niveaux, difficulté, scènes) et validation du contenu par les formateurs partenaires.

## Prochaines étapes

Voir [Roadmap](roadmap.md). Priorités issues de l'approche utilisateur et de l'[audit Air France](audit-formations-air-france.md) : production orale, préparation LILATE / Linguaskill, tester avec de vrais étudiants, test de positionnement, exercices de prononciation (micro), validation du contenu par les formateurs.

Related: [Architecture technique](architecture.md), [Parcours apprenant](parcours-apprenant.md), [Roadmap](roadmap.md), [Journal](journal/INDEX.md)
