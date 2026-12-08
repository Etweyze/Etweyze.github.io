# Portfolio de Mattéo Delacourt

Étudiant en BTS SIO option SLAM, à la recherche d'un stage en développement web ou logiciel.

**Site en ligne : https://etweyze.github.io**

Fait main en HTML, CSS et JavaScript, sans framework et sans outil de compilation : les fichiers de ce dépôt
sont exactement ceux que lit le navigateur.

## Ce que contient le site

- Une page d'accueil avec **Melina**, l'avatar animé de mon projet Melin'AI (dessinée dans un `<canvas>`).
- Un **chat de démonstration** (Melin'AI répond à des questions sur moi) et un **mini-jeu**.
- Le site en **français et en anglais**, avec un thème **clair et sombre**.
- Un formulaire de contact, un menu adapté au téléphone, des animations qui respectent
  le réglage « moins d'animations » de l'appareil.

## Organisation des fichiers

```
index.html            la page (le texte français est écrit directement dedans)
404.html              page d'erreur
css/                  le design, un fichier par partie de la page
  tokens.css            couleurs et polices (clair + sombre)
  base.css              bases du texte et animation d'apparition
  nav.css, hero.css, sections.css, projects.css, game.css,
  timeline.css, contact.css, footer.css, chat.css
  reduced-motion.css    mouvement réduit (toujours chargé en dernier)
js/                   le comportement, en modules JavaScript
  main.js               point d'entrée : démarre tout le reste
  i18n.js + translations.js   langue français / anglais
  theme.js, nav.js, effects.js, contact.js
  game/                 le mini-jeu (config, dessin des personnages, logique)
  chat/                 le chat (questions et réponses, recherche, interface)
  melina/               l'avatar (chargement, corps, visage, gestes, petits fantômes)
assets/
  img/                  photo, icônes, image de partage
  melina/               images de Melina (réduites, regroupées en 3 fichiers JSON)
  docs/                 CV (version publique, sans numéro de téléphone)
```

## Lancer le site chez soi

Les modules JavaScript ne fonctionnent pas en ouvrant `index.html` directement : il faut un petit serveur local.

```bash
python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000.

## Ajouter ou modifier un texte

1. Écrire le texte en français dans `index.html` et lui donner un `data-i="une.clé"`.
2. Ajouter la traduction anglaise dans `js/translations.js`, avec la même clé.

## Les images de Melina

Les images viennent de mon projet Melin'AI. Elles sont réduites et encodées dans `assets/melina/*.json`
par un script (`tools/split_melina_assets.py`, hors de ce dépôt). Elles sont livrées en trois temps
(corps, petits fantômes, poses) pour que la page s'affiche vite.

## Mise en ligne

Le site est hébergé par GitHub Pages : chaque `git push` sur la branche `main` le met à jour.
