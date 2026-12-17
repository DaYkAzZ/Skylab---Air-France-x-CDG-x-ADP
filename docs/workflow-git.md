---
title: Workflow git & agent de commit
date: 2026-12-17
tags: [git, workflow, skylab]
---

# Workflow git & agent de commit

- **Dépôt :** https://github.com/DaYkAzZ/Skylab---Air-France-x-CDG-x-ADP.git, branche `main`.
- Le dossier `LabAnglais` a son **propre dépôt git** (il ne doit pas dépendre du dépôt du dossier utilisateur).
- **Agent de commit :** un sous-agent Claude **Haiku** est lancé par la session principale et reçoit un message à chaque jalon (« commit maintenant : <résumé> »). Il vérifie `git status`, exclut les fichiers sensibles, écrit un message conventionnel et pousse sur `main`.
- **Quand committer :** à chaque fonctionnalité terminée et vérifiée (build OK), jamais au milieu d'une modification cassée.
- **Messages :** préfixes `feat:`, `fix:`, `perf:`, `docs:`, `chore:` ; en français ou anglais, une ligne de résumé + puces.
- **Ne jamais committer :** `node_modules/`, `dist/`, `.env*`, `.claude/settings.local.json`, `.obsidian/workspace*.json`.

Related: [Architecture](architecture.md), [Journal](journal/INDEX.md)
