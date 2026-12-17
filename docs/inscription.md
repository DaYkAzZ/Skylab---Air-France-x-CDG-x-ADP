---
title: Inscription au programme
date: 2026-12-17
tags: [inscription, rgpd, skylab]
---

# Inscription au programme

Composant : `src/components/Signup.jsx`. 3 étapes :

1. **Identité :** prénom, nom, e-mail, téléphone (optionnel), date de naissance, code postal.
2. **Projet :** situation, métier(s) visé(s) (multi), niveau d'anglais auto-évalué A1–C1.
3. **Motivation :** texte libre (≥ 20 car.), disponibilités, consentement RGPD obligatoire.

Stockage actuel : `profile` dans `localStorage`. Statut affiché : « Candidature envoyée » (fictif tant qu'il n'y a pas de backend).

> [!WARNING]
> Avant mise en production : backend, mentions légales, durée de conservation, consentement parental pour les mineurs, à valider avec le DPO des partenaires.

Related: [Roadmap](roadmap.md), [État du projet](etat-projet.md)
