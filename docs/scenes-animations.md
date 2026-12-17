---
title: Scènes & animations
date: 2026-12-17
tags: [3d, animation, skylab]
---

# Scènes & animations

Depuis v0.2 : **une scène métier par question**, pas seulement l'avion. Choix du rendu (3D optimisée plutôt que 2D/2.5D) : [décision](decisions/2026-12-17-rendu-3d-vs-2d.md).

## Architecture

- `src/three/SceneHost.jsx` : un seul `<Canvas>` (un contexte WebGL), chargé à la demande (`React.lazy`), choisit la scène via la prop `scene`, palier de qualité, bloom, overlay `?perf`.
- `src/three/common/director.js` : `useDirector(event)` (machine à états commune `idle → correct | wrong | fail | finish`), `rigCamera()` (glissement, secousse, cadrage à droite du panneau / au-dessus sur mobile, option `pull`).
- `src/three/common/Person.jsx` : personnage low-poly (gilet haute visibilité, casquette, chignon, foulard, objet tenu ; bras animables).
- `src/three/common/Instances.jsx` : instances statiques en 1 draw call.
- `src/three/Particles.jsx` : particules instanciées (feu, fumée, confettis, vêtements ; rebond au sol ; palette aléatoire).
- Un événement porte la scène où il a été déclenché (`{ type, scene, id }`) : changer de scène ne rejoue pas l'animation précédente.

## Scènes

| Scène (`scene`) | Métier | Bonne réponse | Mauvaise réponse | Fin de mission |
|---|---|---|---|---|
| `terminal` | agent·e d'escale | coup de tampon, étiquette verte, valise sur le tapis | valise éventrée, vêtements qui volent, gyrophare, agent dépité | tableau « BOARDING », passager qui part, confettis |
| `security` | agent·e de sûreté | même chorégraphie, tunnel à rayons X, agent en noir/jaune | alarme sûreté | idem terminal |
| `ramp` | agent·e de piste, placeur, bagagiste | placeur qui fait signe, bagage qui monte en soute | variante A chariots renversés / B cônes percutés | pushback de l'avion par le tracteur, salut du placeur |
| `cabin` | PNC | service au chariot, passagers ravis | turbulences, masques à oxygène, coffre ouvert | atterrissage vu de la cabine, applaudissements |
| `flight` | pilote / ATC | tonneau, boost, étincelles | moteur en feu, vrille, explosion, avion de remplacement | traversée des nuages, atterrissage |
| `forces` | *(inutilisée depuis le retrait du parcours physique)* | flèches portance/poussée qui grandissent | **décrochage** (portance → 0) puis vrille | atterrissage |

Mapping : `scene` par mission dans `lessons.js`, surchargé par question (ex. questions de sûreté → `security`, immatriculation → `ramp`, vol retardé → `terminal`). Fonction `sceneFor(unit, q)`.

## Performances (mesurées 2026-12-17, overlay `?perf`)

| | v0.1 | v0.2 |
|---|---|---|
| Bundle initial | 1,33 Mo | **270 Ko** (3D : chunk séparé 1,1 Mo chargé à la demande) |
| Draw calls scène vol | ~600 (estimé) | **41** |
| Terminal / piste / cabine | — | 70 / 115 / 31 draw calls, 60 fps |

> [!NOTE]
> Le panneau navigateur de l'app desktop bride le rendu quand il est caché : ne pas se fier aux FPS mesurés là. Tester sur de vrais téléphones Android d'entrée de gamme avec `?perf` et `?q=low`.

Related: [Architecture technique](architecture.md), [Décision rendu](decisions/2026-12-17-rendu-3d-vs-2d.md), [Contenu pédagogique](contenu-pedagogique.md)
