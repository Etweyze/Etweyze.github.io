/**
 * melina/face.js : le visage de Melina (clignements, bouche qui parle, émotions) et son halo qui pulse.
 *
 * Le visage de base est déjà dans l'image du corps. Ici on dessine PAR-DESSUS une petite image
 * qui change juste les yeux ou la bouche : yeux fermés, bouche ouverte, sourire, surprise…
 */
import { scene } from './scene.js';
import { pieces } from './assets.js';
import { drawPiece } from './draw-utils.js';
import { randomBetween } from '../utils.js';

/** État du visage. Les temps sont en secondes, sur l'horloge de la scène (scene.time). */
const face = {
  // la bouche bouge-t-elle ?
  talking: false,
  // jusqu'à quand elle parle
  talkUntil: 0,
  // expression imposée ('happy', 'surprised', 'eyes_closed') ou null
  emotion: null,
  // jusqu'à quand
  emotionUntil: 0,
  // moment du prochain clignement
  nextBlink: 2,
  // fin du clignement en cours
  blinkUntil: 0,
  // bouche actuelle ('mouth_a', 'mouth_o' ou null = fermée)
  mouth: null,
  // moment du prochain changement de bouche
  nextMouth: 0,
};

/**
 * Impose une expression au visage pendant un moment.
 * @param {'happy'|'surprised'|'eyes_closed'} name
 * @param {number} seconds - durée
 */
export function setEmotion(name, seconds = 2) {
  face.emotion = name;
  face.emotionUntil = scene.time + seconds;
}

/**
 * Fait « parler » Melina : sa bouche s'ouvre et se ferme.
 * @param {number} seconds - durée
 */
export function startTalking(seconds = 2) {
  face.talking = true;
  face.talkUntil = scene.time + seconds;
}

/** Dessine l'expression du moment (ou rien : alors on voit le visage de base). */
export function drawFace() {
  const time = scene.time;

  // 1) On range ce qui est terminé.
  if (face.emotion && time >= face.emotionUntil) face.emotion = null;
  if (face.talkUntil && time >= face.talkUntil) {
    face.talking = false;
    face.talkUntil = 0;
  }

  // 2) Clignement : toutes les 2,5 à 6 secondes, et parfois un double clignement (20 % des cas).
  if (time >= face.nextBlink) {
    // un clignement dure 0,13 s
    face.blinkUntil = time + 0.13;
    face.nextBlink =
      time + (Math.random() < 0.2 ? 0.32 : randomBetween(2.5, 6));
  }

  // 3) Quelle image dessiner ? Par ordre de priorité : émotion, clignement, parole.
  let expression = null;
  if (face.emotion) {
    expression = face.emotion;
  } else if (time < face.blinkUntil) {
    expression = 'eyes_closed';
  } else if (face.talking) {
    if (time >= face.nextMouth) {
      // On tire une bouche au hasard : 45 % « a », 30 % « o », 25 % fermée.
      const dice = Math.random();
      face.mouth = dice < 0.45 ? 'mouth_a' : dice < 0.75 ? 'mouth_o' : null;
      // on change de bouche toutes les ~0,1 s
      face.nextMouth = time + randomBetween(0.08, 0.17);
    }
    expression = face.mouth;
  }

  if (expression && pieces['face_' + expression])
    drawPiece('face_' + expression);
}

/** Dessine une lueur par-dessus le halo, qui pulse doucement. */
export function drawHalo() {
  const ctx = scene.ctx;
  ctx.save();
  // « lighter » additionne les couleurs : ça éclaire
  ctx.globalCompositeOperation = 'lighter';
  // Intensité qui varie entre 0,20 et 0,45 en suivant une sinusoïde (période de 1,8 s).
  const pulse =
    0.2 + 0.25 * (0.5 + 0.5 * Math.sin((2 * Math.PI * scene.time) / 1.8));
  // un peu moins forte si on ne peut pas flouter
  ctx.globalAlpha = pulse * (scene.hasBlur ? 1 : 0.6);
  // flou = halo diffus
  if (scene.hasBlur) ctx.filter = `blur(${8 * scene.scale}px)`;
  drawPiece('halo');
  // on remet le crayon dans son état d'avant
  ctx.restore();
}
