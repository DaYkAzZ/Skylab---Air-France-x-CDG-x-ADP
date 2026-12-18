---
title: Workflow git & agent de commit
date: 2026-12-17
tags: [git, workflow, skylab]
---

# Workflow git & agent de commit

- **Dépôt :** https://github.com/DaYkAzZ/Skylab---Air-France-x-CDG-x-ADP.git, branche `main`.
- Le dossier `LabAnglais` a son **propre dépôt git** (il ne doit pas dépendre du dépôt du dossier utilisateur).
- **Agent de commit :** un sous-agent Claude **Haiku** est lancé par la session principale et reçoit un message à chaque jalon (« commit maintenant : <résumé> » + liste explicite des fichiers). Il vérifie `git status`, exclut les fichiers sensibles, écrit un message conventionnel, ajoute le trailer `Co-Authored-By`, et pousse sur `main` sans jamais forcer. **L'agent vit dans une session** : une nouvelle session doit en lancer un nouveau. Après chaque push, vérifier avec `git ls-remote origin main`.
- **Quand committer :** à chaque fonctionnalité terminée et vérifiée (build OK), jamais au milieu d'une modification cassée.
- **Messages :** préfixes `feat:`, `fix:`, `perf:`, `docs:`, `chore:` ; en français ou anglais, une ligne de résumé + puces.
- **Ne jamais committer :** `node_modules/`, `dist/`, `.env*`, `.claude/settings.local.json`, `.obsidian/workspace*.json`.
- **Laissés volontairement hors commit** (état au 2026-12-18) : `docs/.obsidian/graph.json` (réglage local d'Obsidian), `public/brand/pariscdg.png` (doublon du logo Paris Aéroport déposé par l'utilisateur).

Related: [Architecture](architecture.md), [Journal](journal/INDEX.md)
