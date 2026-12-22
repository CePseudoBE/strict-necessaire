# Nouveau site d'Artemis (pas encore en ligne)

Pages statiques, sans étape de build : `index.html` (français) et `en.html` (anglais).
Ce dossier est hors de `src/` et de `public/` : il n'est pas publié sur artemis-tech.be.

- `fire.js` : le feu en points (simulation de fluide WebGL).
- `site.js`, `style.css` : le reste du site.
- `film/` : la source de la vidéo. `film.html?l=fr` ou `?l=en` la dessine image par image avec `seek(secondes)`,
  et `render.py` l'enregistre. `shots/` contient les captures de l'outil, avec l'exemple fictif.

Pour le voir : `python3 -m http.server` dans ce dossier, puis http://localhost:8000.
