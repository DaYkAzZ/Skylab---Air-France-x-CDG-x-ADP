# SkyLab English — instructions pour les sessions

1. **Avant toute chose, lire le vault** : [docs/README.md](docs/README.md) puis [docs/etat-projet.md](docs/etat-projet.md).
2. **À chaque session qui modifie le projet** : mettre à jour `docs/etat-projet.md`, la note thématique concernée, et ajouter une entrée dans `docs/journal/` (+ lien dans `docs/journal/INDEX.md`).
3. Liens du vault : liens markdown relatifs (pas de wikilinks), lisibles dans Obsidian, GitHub et VS Code.
4. Commits : voir [docs/workflow-git.md](docs/workflow-git.md) — commit à chaque jalon vérifié (build OK), jamais de `node_modules`, `dist`, secrets.
5. Lancer : `npm run dev` (port 5173). Node 22.11 → rester sur Vite 6.
