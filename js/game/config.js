/**
 * game/config.js : les réglages du mini-jeu « attrape les étoiles, évite les bugs ».
 *
 * Règles : étoile = +10 points, bug = -1 vie, petit fantôme vert (rare) = +1 vie.
 * Un niveau de plus tous les 100 points : tout tombe plus vite.
 * Pour rendre le jeu plus facile ou plus difficile, on change les nombres ici.
 */

/** Taille de la zone de jeu, en pixels. */
export const WIDTH = 340;
export const HEIGHT = 255;

/** Hauteur à laquelle se trouve le vaisseau. */
export const SHIP_Y = HEIGHT - 30;

/** Vaisseau */
export const SHIP = {
  // demi-largeur dessinée
  halfWidth: 15,
  // il ne sort pas de l'écran : limite à gauche
  minX: 16,
  // limite à droite
  maxX: WIDTH - 16,
  // vitesse avec les flèches (pixels par seconde)
  keyboardSpeed: 260,
  // à quelle vitesse il suit la souris ou le doigt (plus grand = plus vite)
  pointerFollow: 14,
  // vitesse du pilote automatique de l'écran de démonstration
  demoFollow: 3.5,
  // distance à laquelle un objet est « attrapé »
  catchRadius: 20,
};

/** Règles du jeu */
export const RULES = {
  startLives: 3,
  maxLives: 5,
  pointsPerStar: 10,
  // on passe au niveau suivant tous les 100 points
  pointsPerLevel: 100,
  // 4 % des objets sont un fantôme vert (bonus de vie)
  ghostChance: 0.04,
  // 20 % de bugs au niveau 0...
  baseBugChance: 0.2,
  // ... + 4 % par niveau...
  bugChancePerLevel: 0.04,
  // ... jusqu'à 42 % au maximum
  maxBugChance: 0.42,
};

/** Couleurs */
export const COLORS = {
  star: '#f3c98b',
  bug: '#ff6b6b',
  bugShadow: '#7a1f25',
  ghost: '#7cf2b0',
  ghostEyes: '#0a1220',
  ship: '#8fd0d6',
  flame: '243,201,139',
};
