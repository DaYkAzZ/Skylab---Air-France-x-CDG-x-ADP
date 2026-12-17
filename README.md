# SkyLab English — Lab d'anglais aéroportuaire (prototype v0.1)

Plateforme d'e-learning gamifiée pour les jeunes visant les métiers de l'aéroport et de l'aviation
(programme avec Groupe ADP · Paris-CDG · Air France) : anglais opérationnel, physique du vol,
inscription au programme.

## Lancer

```powershell
npm install
npm run dev
```

Puis ouvrir http://localhost:5173

## Ce qui existe

- **Landing** avec avion 3D en vol, présentation des métiers, CTA.
- **Inscription** en 3 étapes (identité, projet/métier/niveau, motivation + consentement RGPD).
- **Hangar (dashboard)** : parcours Anglais (5 missions) et Physique (3 missions) façon Duolingo,
  grades (Passager → Légende du ciel), XP, objectif quotidien, série de jours, badges.
- **Missions 3D** (React Three Fiber) : chaque mission est un vol CDG → destination.
  - Bonne réponse : tonneau, boost, étincelles, combo.
  - Mauvaise réponse : moteur en feu, vrille, explosion, avion de remplacement (3 avions = 3 vies).
  - Fin de mission : descente à travers les nuages et atterrissage sur la piste, étoiles, XP, promotion.
- Types de questions : QCM, écoute (synthèse vocale anglaise), phrase à reconstruire.
- Raccourci clavier : Entrée pour valider / continuer.

## Structure

- `src/data/lessons.js` — tout le contenu pédagogique (ajouter des missions ici)
- `src/lib/store.js` — progression, XP, grades, badges (localStorage)
- `src/lib/audio.js` — effets sonores (Web Audio) + synthèse vocale
- `src/three/` — scène 3D : avion, particules, ciel/nuages/aéroport, mise en scène
- `src/components/` — Landing, Signup, Dashboard, Lesson, Question, Result

## Limites du premier jet

- Pas de backend : profil et progression stockés dans le navigateur (localStorage).
  Les candidatures ne sont envoyées nulle part.
- Pas d'authentification ni d'espace admin / coordinateur.
- La voix d'écoute dépend des voix installées sur l'appareil.
