/**
 * melina/scene.js : l'état partagé de la scène.
 *
 * Toute la scène est dessinée dans un canvas CACHÉ (le « canvas de travail »), puis recopiée
 * sur les canvas visibles de la page. Avantage : on dessine une seule fois, même si Melina
 * apparaît à deux endroits (accueil et carte du projet).
 */

/**
 * Crée un canvas (une zone de dessin) de la taille voulue, sans l'afficher dans la page.
 * @param {number} width
 * @param {number} height
 * @returns {HTMLCanvasElement}
 */
export function createCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

/** État partagé : les autres fichiers le lisent (import { scene }) et le modifient. */
export const scene = {
  time: 0,        // horloge de la scène, en secondes (n'avance que si Melina est visible à l'écran)
  scale: 0.4,     // échelle du canvas de travail par rapport au repère d'origine
  canvas: null,   // le canvas de travail
  ctx: null,      // son « crayon » : l'objet avec lequel on dessine (drawImage, translate…)
  hasBlur: false, // le navigateur sait-il flouter dans un canvas ? (ctx.filter n'existe pas partout)
};

/**
 * Prépare le canvas de travail.
 * @param {number} width - largeur (en pixels du canvas de travail)
 * @param {number} height - hauteur
 * @param {number} scale - échelle (0,4 = 40 % de la taille d'origine)
 */
export function setupScene(width, height, scale) {
  scene.scale = scale;
  scene.canvas = createCanvas(width, height);
  scene.ctx = scene.canvas.getContext('2d');
  scene.ctx.imageSmoothingQuality = 'high';      // lissage de qualité quand on redimensionne
  scene.hasBlur = 'filter' in scene.ctx;         // Safari ancien : pas de flou, on garde juste la pulsation
}
