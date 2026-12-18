---
title: Parcours apprenant (approche centrée utilisateur)
date: 2026-12-18
tags: [pedagogie, ux, contenu]
---

# Parcours apprenant : se mettre à la place de l'étudiant

Point de départ de la refonte v0.5 du contenu. Avant d'écrire une seule question, on s'est posé la question :
**qui ouvre l'app, pourquoi, et qu'est-ce qui le bloque le jour où il est en poste à CDG ?**

## Qui sont nos apprenants

| Persona | Profil | Ce qu'il veut | Ce qui le freine |
| --- | --- | --- | --- |
| **Inès, 19 ans** | BTS tourisme, vise agent·e d'escale | Être embauchée chez un handler à CDG l'été prochain | Comprend l'anglais écrit, panique à l'oral quand un passager parle vite |
| **Yanis, 22 ans** | Demandeur d'emploi, formation agent de sûreté | Passer le CQP et tenir un poste d'inspection filtrage | Niveau A2, peur de ne pas savoir expliquer une consigne ou une fouille |
| **Mehdi, 18 ans** | Bac pro, attiré par la piste | Devenir agent de piste / bagagiste | Vocabulaire technique inconnu, radio difficile à comprendre |
| **Clara, 21 ans** | Licence LEA, vise PNC | Réussir le recrutement compagnie (entretien et tests en anglais) | Bon niveau scolaire mais pas le vocabulaire cabine ni les annonces |
| **Lucas, 20 ans** | Vise l'école de pilotage ou le contrôle aérien | Atteindre le niveau 4 OACI (exigence réglementaire) | Phraséologie, chiffres et alphabet à l'oral, accents des contrôleurs |

## Ce dont ils ont réellement besoin

1. **Parler aux gens, pas réciter du vocabulaire** : le métier, c'est répondre à un passager pressé, inquiet ou en colère. Il faut des **dialogues** : on entend la personne, on choisit la bonne réponse.
2. **Comprendre l'anglais tel qu'il est parlé à CDG** : accents américain, britannique, indien, australien, débit rapide, annonces sonores, radio. Les questions d'écoute jouent différents **accents** et une version ralentie.
3. **Le bon registre** : poli, clair, professionnel (« May I… », « I'm afraid… », « Would you mind… »). Beaucoup de questions opposent une réponse correcte mais impolie à une réponse professionnelle.
4. **Les situations difficiles** : retard, annulation, bagage perdu, surbooking, passager agressif, malaise à bord, objet interdit, panne. C'est là que l'anglais « scolaire » lâche.
5. **Progresser par niveaux visibles** : A2 → B1 → B2 (CECRL), puis niveau 4 OACI pour pilotes et contrôleurs. L'étudiant doit savoir où il en est et ce qui l'attend.
6. **Être prêt pour le recrutement** : entretien en anglais, se présenter, parler de ses expériences, questions de mise en situation.
7. **Peu de temps, sur téléphone** : missions courtes (≈ 8 questions, 3 à 5 minutes), feedback immédiat.

## Principes de contenu qui en découlent

- **Immersion** : les missions sont en anglais (consignes, questions, explications). Le français n'apparaît que sur demande, via le bouton **« Aide FR »** (indice court), pour ne pas bloquer un A2.
- **Un métier = un parcours** : comptoir et porte, sûreté, piste, cabine, cockpit et radio, plus un parcours transverse **Recrutement**. Le parcours par défaut est le métier choisi à l'inscription.
- **Trois niveaux par métier** : chaque niveau a sa première mission ouverte, pour qu'un étudiant B1 ne s'ennuie pas sur de l'A2.
- **Types d'exercices métier** :
  - `dialogue` : une personne parle (audio + bulle), on choisit sa réplique ;
  - `listen` : annonce, radio ou consigne à comprendre, avec accent ;
  - `fill` : phrase professionnelle à compléter ;
  - `order` : reconstruire une phrase entière, sans tuiles intruses trop faciles ;
  - `mcq` : vocabulaire et registre.
- **Explications utiles** : pourquoi la réponse est la bonne (registre, structure, piège classique), en anglais simple.

## Ce qu'on ne sait pas encore (à valider avec des étudiants et les partenaires)

- ~~Les niveaux réellement exigés par poste~~ : établis pour Air France dans l'[audit du 2026-12-18](audit-formations-air-france.md) (PNC et escale B1 à B2 via LILATE / Linguaskill, TOEIC refusé ; pilote OACI 5 + TOEIC 850). Reste à confirmer pour Groupe ADP et les sous-traitants.
- Les situations les plus fréquentes au comptoir et en sûreté à CDG : à recueillir auprès des agents pendant les cours en présentiel.
- Un test de positionnement en début de parcours plutôt que le niveau déclaré à l'inscription.

Related: [contenu-pedagogique.md](contenu-pedagogique.md), [vision.md](vision.md), [gamification.md](gamification.md), [scenes-animations.md](scenes-animations.md)
