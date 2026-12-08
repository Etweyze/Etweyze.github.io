/**
 * melina/gestures.js : les gestes de Melina (coucou, saut, danse…).
 *
 * Un geste a un nom (voir GESTURES dans config.js), une durée, et il peut :
 *   - déformer légèrement le corps (pencher la tête, sauter, s'étirer, se balancer) ;
 *   - ou faire apparaître en fondu une image de pose complète (danse, mains sur les hanches…).
 * Un nouveau geste démarre tout seul de temps en temps, ou quand le visiteur clique sur Melina.
 */
import { GESTURES } from "./config.js";
import { isLoaded } from "./assets.js";
import { scene } from "./scene.js";
import { setEmotion } from "./face.js";
import { makeGhostsJump } from "./ghosts.js";
import { pickRandom, randomBetween, smoothstep } from "../utils.js";

/** Le geste en cours (name = null quand Melina ne fait rien de particulier). */
const current = {
    name: null, // nom du geste
    start: 0, // moment où il a commencé
    duration: 0, // sa durée
    nextAt: 9, // moment où le prochain geste démarrera tout seul
    direction: 1, // +1 ou -1 : de quel côté elle penche la tête
};

/** Vrai si un geste est en cours. */
export function isGestureRunning() {
    return current.name !== null;
}

/** Nom du geste en cours ('wave', 'dance'…), ou null s'il n'y en a pas. */
export function getGestureName() {
    return current.name;
}

/**
 * Un geste est-il disponible ? Les gestes à pose ont besoin de l'image de pose, chargée un peu plus tard.
 * @param {string} name
 */
export function isGestureAvailable(name) {
    const { pose } = GESTURES[name];
    if (pose) return isLoaded(pose);
    if (name === "wave") return isLoaded("wave_1");
    return true; // les autres gestes n'ont besoin que du corps de base
}

/** Liste des gestes utilisables tout de suite. */
export function getAvailableGestures() {
    return Object.keys(GESTURES).filter(isGestureAvailable);
}

/** Affiche pendant 2,6 secondes la bulle « Salut ! Je suis Melina. » (il y en a une à chaque endroit où Melina apparaît). */
function showWaveBubbles() {
    const bubbles = document.querySelectorAll(".stage-bubble");
    bubbles.forEach((bubble) => {
        bubble.hidden = false;
    });
    setTimeout(
        () =>
            bubbles.forEach((bubble) => {
                bubble.hidden = true;
            }),
        2600,
    );
}

/**
 * Démarre un geste.
 * @param {string} name - nom du geste (clé de GESTURES)
 */
export function startGesture(name) {
    // Si l'image de pose n'est pas encore là, on se rabat sur un geste simple.
    const gestureName = isGestureAvailable(name) ? name : "tilt";
    const gesture = GESTURES[gestureName];
    const now = scene.time;

    Object.assign(current, {
        name: gestureName,
        start: now,
        duration: gesture.duration,
        direction: Math.random() < 0.5 ? -1 : 1, // côté de la tête penchée
        nextAt: now + gesture.duration + randomBetween(9, 20), // le suivant, dans 9 à 20 s après la fin
    });

    if (gesture.emotion) setEmotion(gesture.emotion, gesture.duration * 0.8); // expression pendant le geste
    if (gestureName === "wave" || gestureName === "hop") makeGhostsJump(); // les fantômes sautent de joie
    if (gestureName === "wave") showWaveBubbles();
}

/** Choisit un geste au hasard parmi ceux que le clic du visiteur peut déclencher. */
export function getRandomClickGesture() {
    const clickGestures = ["wave", "hop", "tilt", "proud", "dance", "stretch"];
    return pickRandom(clickGestures.filter(isGestureAvailable));
}

/**
 * Met à jour le geste en cours : le termine s'il est fini, en lance un nouveau si c'est l'heure.
 * @param {number} time - heure de la scène
 */
export function updateGesture(time) {
    if (current.name && time - current.start > current.duration) current.name = null; // geste terminé
    if (!current.name && time > current.nextAt) startGesture(pickRandom(getAvailableGestures()));
}

/**
 * Opacité de l'image de pose (0 = invisible, 1 = totalement visible) : elle monte, reste, puis redescend.
 * @param {number} time
 */
export function getPoseOpacity(time) {
    const pose = GESTURES[current.name]?.pose;
    if (!pose) return 0; // ce geste n'a pas de pose
    const elapsed = time - current.start;
    const fade = 0.35; // durée de l'apparition et de la disparition, en secondes
    if (elapsed < fade) return smoothstep(elapsed / fade); // apparition
    if (elapsed > current.duration - fade) return smoothstep((current.duration - elapsed) / fade); // disparition
    return 1;
}

/**
 * Déformations du corps dues au geste en cours.
 * @param {number} time
 * @returns {{tilt:number, hop:number, squash:number, stretch:number, sway:number}}
 *   tilt = inclinaison de la tête (radians), hop = hauteur du saut (pixels), squash = écrasement,
 *   stretch = étirement, sway = balancement
 */
export function getGestureMotion(time) {
    const motion = { tilt: 0, hop: 0, squash: 0, stretch: 0, sway: 0 };
    if (!current.name) return motion;

    const progress = (time - current.start) / current.duration; // avancement du geste, de 0 à 1
    const bell = Math.sin(Math.PI * Math.min(1, Math.max(0, progress))); // courbe en cloche : 0 → 1 → 0

    if (current.name === "tilt") {
        // La tête penche puis revient, avec un début et une fin adoucis.
        motion.tilt =
            current.direction *
            0.09 *
            smoothstep(Math.min(1, progress * 3)) *
            smoothstep(Math.min(1, (1 - progress) * 3));
    }
    if (current.name === "stretch") {
        motion.stretch = 0.015 * bell;
        motion.tilt = current.direction * 0.03 * bell;
    }
    if (current.name === "sway") {
        motion.sway = Math.sin(progress * Math.PI * 4) * bell; // deux allers-retours
    }
    if (current.name === "hop") {
        // Deux petits sauts de suite : `phase` repart de 0 à chaque saut.
        const phase = (progress * 2) % 1;
        const height = Math.sin(Math.PI * phase);
        motion.hop = 28 * height; // hauteur du saut en pixels
        // Léger écrasement à l'atterrissage et à l'envol, léger étirement en l'air.
        motion.squash = phase < 0.12 || phase > 0.88 ? 0.015 : -0.01 * height;
    }
    return motion;
}

/**
 * Liste des images du corps à superposer, avec leur opacité : [[nom de la pièce, opacité], ...].
 * @param {number} time
 * @returns {Array<[string, number]>}
 */
export function getBodyLayers(time) {
    // Cas 1 : geste avec une pose complète. La pose apparaît en fondu par-dessus le corps de base.
    const pose = GESTURES[current.name]?.pose;
    if (pose && isLoaded(pose)) {
        const opacity = getPoseOpacity(time);
        return opacity >= 1
            ? [[pose, 1]]
            : [
                  ["body", 1],
                  [pose, opacity],
              ];
    }

    // Cas 2 : pas de coucou : juste le corps de base.
    if (current.name !== "wave") return [["body", 1]];

    // Cas 3 : le coucou. La main monte, salue (en alternant deux images), puis redescend.
    const elapsed = time - current.start;
    const rise = 0.22; // durée de la montée et de la descente du bras
    const swing = 0.26; // durée d'un mouvement de la main
    const hand = ((elapsed - rise) / swing) % 2 < 1 ? "wave_1" : "wave_2"; // quelle image de la main
    const other = hand === "wave_1" ? "wave_2" : "wave_1";
    const inSwing = ((elapsed - rise) / swing) % 1;
    const blend = inSwing < 0.35 ? inSwing / 0.35 : 1; // fondu rapide d'une main à l'autre

    if (elapsed < rise)
        return [
            ["body", 1],
            ["wave_1", smoothstep(elapsed / rise)],
        ]; // le bras monte
    if (elapsed > current.duration - rise)
        return [
            ["body", 1],
            ["wave_1", smoothstep((current.duration - elapsed) / rise)],
        ]; // il redescend
    // On garde l'ancienne image en dessous (opaque) et la nouvelle apparaît dessus : pas de trou visible.
    return blend < 1
        ? [
              [other, 1],
              [hand, blend],
          ]
        : [[hand, 1]];
}
