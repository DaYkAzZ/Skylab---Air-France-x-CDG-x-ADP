---
title: Contenu pédagogique
date: 2026-12-18
tags: [contenu, skylab]
---

# Contenu pédagogique

Conçu à partir des besoins des étudiants : [Parcours apprenant](parcours-apprenant.md).

Source : `src/data/tracks/*.js` (un fichier par parcours), agrégés par `src/data/lessons.js`. Une *unit* = une mission de 6 à 8 questions = un vol CDG → destination.

## Parcours et niveaux (v0.5 : 19 missions, 134 questions)

| Parcours (`id`) | Métier | A2 | B1 | B2 / OACI 4 |
|---|---|---|---|---|
| `passenger` | Agent·e d'escale | `ps-welcome` Welcome to check-in | `ps-bags` Bags, fees & special requests · `ps-gate` At the gate | `ps-disruption` Cancellations & rebooking (+ bagages perdus) |
| `security` | Agent·e de sûreté | `sec-basics` Screening instructions | `sec-alarms` Liquids, laptops & alarms | `sec-difficult` Pat-downs & tense situations |
| `ramp` | Agent·e de piste | `ramp-basics` Ramp basics | `ramp-turnaround` Turnaround & radio | `ramp-pushback` Pushback & safety |
| `cabin` | PNC | `cab-boarding` Welcome on board | `cab-service` In-flight service · `cab-announcements` Safety announcements | `cab-emergency` Medical & unruly passengers |
| `flightdeck` | Pilote, contrôleur·se | — | `fd-alphabet` Alphabet & numbers | `fd-clearances` Clearances & readbacks (B2) · `fd-nonroutine` Non-routine situations (OACI 4) |
| `career` | Tous (recrutement) | — | `car-intro` Introduce yourself | `car-interview` Job interview |

Déblocage : la première mission de chaque niveau est ouverte, les suivantes s'ouvrent dans l'ordre. Le hangar s'ouvre sur le parcours du métier déclaré à l'inscription (`trackForJobs`).

## Règles d'écriture

- **Tout en anglais** : consigne, question, réponses, explication. Le champ `fr` est un indice court affiché seulement si l'étudiant clique « Aide FR ».
- Mettre en situation (un passager, un collègue, la tour) plutôt que traduire des mots isolés.
- Opposer la réponse professionnelle à des réponses compréhensibles mais impolies ou imprécises : le registre fait partie de l'apprentissage.
- `explain` dit **pourquoi** (structure, registre, procédure, piège classique).
- Varier les accents (`accent: 'gb' | 'us' | 'in' | 'au'`).
- Dans les données, la bonne réponse peut être en première position : l'affichage mélange les choix.

## Types de questions

- `mcq` : `{ prompt, choices[], answer, explain, fr }`
- `fill` : `{ text (avec ___), prompt, choices[], answer, explain, fr }`
- `listen` : `{ say, accent, prompt, choices[], answer, explain, fr }` : annonce ou radio lue en synthèse vocale, bouton ralenti
- `dialogue` : `{ who, say, accent, prompt, choices[], answer, explain, fr }` : on entend la personne ; sa phrase s'affiche après la réponse (ou avec l'aide FR)
- `order` : `{ prompt, words[], answer[], explain, fr }` : `words` peut contenir un mot piège

## Ajouter une mission

1. Ajouter un objet unit dans le fichier du parcours (`id` unique, `level`, `title`, `icon`, `desc`, `questions`), à sa place dans l'ordre des niveaux.
2. Optionnel : `scene` sur une question pour changer de décor (voir [Scènes & animations](scenes-animations.md)).
3. Vérifier les données : chaque `answer` dans les bornes, chaque mot de `order.answer` présent dans `words`.

> [!NOTE]
> Contenu rédigé comme premier jet : à faire valider par les formateurs des partenaires (phraséologie OACI, procédures sûreté et piste).

Related: [Parcours apprenant](parcours-apprenant.md), [Gamification](gamification.md), [Vision](vision.md)
