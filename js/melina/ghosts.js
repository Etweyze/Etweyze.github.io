/**
 * melina/ghosts.js : les trois petits fantômes qui accompagnent Melina.
 *
 * Chaque fantôme :
 *   - flotte et se balance à son rythme ;
 *   - suit sa place avec un ressort (il a donc un peu de retard, comme s'il flottait vraiment) ;
 *   - cligne des yeux, change d'humeur, et fait parfois un tour sur lui-même ;
 *   - participe de temps en temps à un petit jeu : orbite, poursuite ou cache-cache.
 */
import {
    GHOSTS,
    GHOST_MOODS,
    GHOST_RANDOM_MOODS,
    GHOST_REFERENCE_HEIGHT,
    GHOST_TAIL,
    SCENE,
    SIDE_PAD,
    FRAME,
    TOP_PAD,
} from "./config.js";
import { createCanvas, scene } from "./scene.js";
import { images, scales } from "./assets.js";
import { pickRandom, randomBetween } from "../utils.js";

// Les 8 images de rotation d'un fantôme, dans l'ordre d'un tour complet (on revient à l'image 0 à la fin).
const SPIN_FRAMES = [0, 1, 2, 3, 4, 5, 6, 7, 0];
const SPIN_STEP = 0.11; // durée d'une image du tour, en secondes (un tour complet dure environ 1 s)

/** Humeur et clignement de chaque fantôme (un objet par fantôme, dans le même ordre que GHOSTS). */
const looks = GHOSTS.map(() => ({
    mood: "neutral", // humeur actuelle
    moodUntil: 0, // jusqu'à quand on la garde
    forced: false, // vrai si elle a été imposée de l'extérieur (donc pas de changement au hasard)
    nextMood: randomBetween(4, 9), // prochain changement d'humeur au hasard
    blinkUntil: 0, // fin du clignement en cours
    nextBlink: randomBetween(1.5, 4), // prochain clignement
    spinStart: -1, // début du tour en cours (-1 = pas de tour)
    nextSpin: randomBetween(6, 14), // prochain tour sur lui-même
}));

/** Position et vitesse de chaque fantôme dans la scène. */
const bodies = GHOSTS.map((ghost) => ({
    x: ghost.x,
    y: ghost.y,
    vx: 0, // vitesse horizontale
    vy: 0, // vitesse verticale
    inFront: false, // vrai = dessiné devant Melina (pendant l'orbite par exemple)
    calm: 1, // 1 = mouvement normal, moins = flotte plus doucement
}));

/** Petit jeu en cours entre les fantômes. */
const game = { name: null, start: 0, duration: 0, nextAt: 12, who: 0 };

/** Centre horizontal de Melina dans la scène : les jeux tournent autour de ce point. */
const CENTER_X = SIDE_PAD + FRAME.width / 2;

/**
 * Choisit l'image à dessiner pour un fantôme : tour sur lui-même, clignement ou humeur.
 * @returns {string} nom de l'image (ex. 'green_halo_mood_2')
 */
function getFrameName(ghost, look, time) {
    // Un tour sur lui-même démarre quand c'est l'heure et que le fantôme n'est pas occupé à autre chose.
    if (look.spinStart < 0 && time >= look.nextSpin && time >= look.moodUntil)
        look.spinStart = time;

    if (look.spinStart >= 0) {
        const step = Math.floor((time - look.spinStart) / SPIN_STEP); // à quelle image du tour on en est
        if (step < SPIN_FRAMES.length) return `${ghost.id}_spin_${SPIN_FRAMES[step]}`;
        look.spinStart = -1; // tour terminé : on prévoit le suivant dans 10 à 20 secondes
        look.nextSpin = time + randomBetween(10, 20);
    }

    // Changement d'humeur au hasard (sauf si une humeur a été imposée).
    if (!look.forced && time >= look.nextMood) {
        look.mood = pickRandom(GHOST_RANDOM_MOODS);
        look.moodUntil = time + randomBetween(1.4, 2.4);
        look.nextMood = time + randomBetween(7, 14);
    }
    // Fin de l'humeur : retour au calme.
    if (time >= look.moodUntil) {
        look.mood = "neutral";
        look.forced = false;
    }

    // Clignement (pas quand le fantôme rit de bon cœur ou dort : ses yeux sont déjà fermés).
    if (time >= look.nextBlink) {
        look.blinkUntil = time + 0.14;
        look.nextBlink = time + randomBetween(2.5, 5.5);
    }
    const isBlinking = time < look.blinkUntil && look.mood !== "sleepy" && look.mood !== "happy";

    return `${ghost.id}_mood_${GHOST_MOODS[isBlinking ? "blink" : look.mood]}`;
}

/**
 * Où doit aller un fantôme en ce moment ? (sa place d'origine, ou un point du jeu en cours)
 * @returns {{x:number, y:number, inFront?:boolean, calm?:number}}
 */
function getTarget(index, time) {
    const ghost = GHOSTS[index];

    if (game.name === "orbit") {
        // Les trois fantômes tournent en cercle autour de Melina, régulièrement répartis.
        const angle = (time - game.start) * 1.3 + (index * 2 * Math.PI) / GHOSTS.length;
        return {
            x: CENTER_X + 520 * Math.cos(angle),
            y: 760 + 260 * Math.sin(angle),
            inFront: Math.sin(angle) > 0.15, // quand ils passent « devant » elle, on les dessine par-dessus
        };
    }
    if (game.name === "chase" && index < 2) {
        // Les deux premiers se courent après en dessinant un huit (le troisième regarde).
        const u = (time - game.start) * 1.6 - index * 0.55;
        return {
            x: CENTER_X + 470 * Math.sin(u),
            y: 760 + 230 * Math.sin(2 * u),
            inFront: Math.cos(u) > 0,
        };
    }
    if (game.name === "hide" && index === game.who) {
        // Cache-cache : le fantôme choisi se cache derrière Melina, puis jette un œil sur le côté.
        const progress = (time - game.start) / game.duration;
        if (progress < 0.55) return { x: CENTER_X, y: 760, calm: 0.6 };
        return { x: CENTER_X + (index === 1 ? 300 : -300), y: 560, calm: 0.6 };
    }
    return { x: ghost.x, y: ghost.y }; // par défaut : sa place d'origine
}

/** Lance de temps en temps un petit jeu entre les fantômes. */
function updateGame(time) {
    // Fin du jeu en cours : le prochain aura lieu dans 25 à 50 secondes.
    if (game.name && time - game.start > game.duration) {
        game.name = null;
        game.nextAt = time + randomBetween(25, 50);
    }
    if (game.name || time < game.nextAt) return; // un jeu est en cours, ou ce n'est pas encore l'heure

    const name = pickRandom(["orbit", "chase", "hide"]);
    Object.assign(game, {
        name,
        start: time,
        duration: name === "hide" ? 4.5 : 5.5,
        who: Math.floor(Math.random() * GHOSTS.length),
    });
    if (name === "hide")
        setGhostMood("shy", 2.5, GHOSTS[game.who].id); // le fantôme qui se cache est timide
    else setGhostMood("laugh", game.duration); // les autres rient
}

let lastTime = null; // l'heure du dernier calcul, pour savoir combien de temps s'est écoulé

/**
 * Fait avancer les fantômes d'un petit pas de temps (à appeler à chaque image).
 * @param {number} time - heure de la scène
 */
export function updateGhosts(time) {
    // dt = temps écoulé depuis la dernière image (plafonné à 0,05 s pour éviter les sauts après une pause).
    const dt = lastTime === null ? 0 : Math.min(0.05, Math.max(0, time - lastTime));
    lastTime = time;
    if (!dt) return;

    updateGame(time);

    bodies.forEach((body, index) => {
        const target = getTarget(index, time);
        const k = GHOSTS[index].spring;

        // Ressort amorti : l'accélération est proportionnelle à la distance à la cible (le ressort tire)
        // moins la vitesse (le frottement freine). Résultat : un mouvement souple, sans rebond excessif.
        body.vx += (k * k * (target.x - body.x) - 2 * k * body.vx) * dt;
        body.vy += (k * k * (target.y - body.y) - 2 * k * body.vy) * dt;
        body.x += body.vx * dt;
        body.y += body.vy * dt;
        body.inFront = Boolean(target.inFront);
        body.calm = target.calm ?? 1;

        // On garde le fantôme dans la scène : si un bord est touché, on le replace et on annule la vitesse vers l'extérieur.
        const ghost = GHOSTS[index];
        const marginX = ghost.height * 0.55 + 40;
        const marginY = ghost.height * 0.5 + ghost.bob + 40;
        if (body.x < marginX) {
            body.x = marginX;
            body.vx = Math.max(0, body.vx);
        }
        if (body.x > SCENE.width - marginX) {
            body.x = SCENE.width - marginX;
            body.vx = Math.min(0, body.vx);
        }
        if (body.y < -TOP_PAD + marginY) {
            body.y = -TOP_PAD + marginY;
            body.vy = Math.max(0, body.vy);
        }
        if (body.y > FRAME.height - marginY) {
            body.y = FRAME.height - marginY;
            body.vy = Math.min(0, body.vy);
        }
    });
}

/** Les trois fantômes sautent de joie, l'un après l'autre (appelé quand Melina fait coucou ou saute). */
export function makeGhostsJump() {
    // Une impulsion vers le haut (vitesse négative = vers le haut), décalée de 0,12 s entre chaque fantôme.
    bodies.forEach((body, index) =>
        setTimeout(() => {
            body.vy -= 650;
        }, index * 120),
    );
    setGhostMood("happy", 2);
}

/**
 * Impose une humeur aux fantômes pendant un moment.
 * @param {string} mood - 'happy', 'surprised', 'laugh', 'wink', 'shy'…
 * @param {number} seconds - durée
 * @param {string|null} id - un fantôme précis (ex. 'pink_cat'), ou null pour tous
 */
export function setGhostMood(mood, seconds = 2, id = null) {
    GHOSTS.forEach((ghost, index) => {
        if (id && ghost.id !== id) return;
        Object.assign(looks[index], {
            mood: GHOST_MOODS[mood] === undefined ? "neutral" : mood,
            moodUntil: scene.time + seconds,
            forced: true,
        });
    });
}

/** Fait faire un tour sur lui-même à chaque fantôme. */
export function spinGhosts() {
    looks.forEach((look) => {
        look.spinStart = scene.time;
    });
}

/* ------------------------------------------------------------------------------------------------
   Dessin
   ------------------------------------------------------------------------------------------------ */

// Deux canvas de travail : l'un reçoit l'image du fantôme, l'autre le résultat avec la queue qui ondule.
const sourceCanvas = createCanvas(320, 320);
const sourceCtx = sourceCanvas.getContext("2d");
const waveCanvas = createCanvas(440, 320);
const waveCtx = waveCanvas.getContext("2d");

/**
 * Fabrique l'image d'un fantôme dont le bas ondule (rangée de pixels par rangée).
 * @param {HTMLImageElement} image - image du fantôme
 * @param {number} width - largeur à dessiner (pixels du canvas de travail)
 * @param {number} height - hauteur à dessiner
 * @param {number} time - heure de la scène
 * @param {number} phase - décalage propre à ce fantôme
 * @param {number} margin - marge de chaque côté pour laisser de la place au balancement
 * @returns {HTMLCanvasElement} le canvas qui contient le résultat
 */
function makeWavyGhost(image, width, height, time, phase, margin) {
    sourceCtx.clearRect(0, 0, sourceCanvas.width, sourceCanvas.height);
    sourceCtx.drawImage(image, 0, 0, width, height); // on redimensionne l'image à la taille voulue
    waveCtx.clearRect(0, 0, waveCanvas.width, waveCanvas.height);

    // Le haut du corps ne bouge pas : on le recopie tel quel.
    const tailTop = Math.round(height * GHOST_TAIL.start);
    waveCtx.drawImage(sourceCanvas, 0, 0, width, tailTop, margin, 0, width, tailTop);

    // Le bas (la queue) est recopié par rangées de 2 pixels, chacune décalée de côté :
    // plus on descend, plus le décalage est grand et en retard, ce qui donne une ondulation.
    for (let y = tailTop; y < height; y += 2) {
        const depth = (y - tailTop) / (height - tailTop); // 0 au début de la queue, 1 au bout
        const angle = (2 * Math.PI * time) / GHOST_TAIL.period + phase - GHOST_TAIL.lag * depth;
        const offsetX = GHOST_TAIL.amplitude * width * Math.pow(depth, 1.4) * Math.sin(angle); // décalage de la rangée
        const narrow = 1 - 0.18 * depth * (0.5 - 0.5 * Math.cos(2 * angle)); // léger rétrécissement (perspective)
        waveCtx.drawImage(
            sourceCanvas,
            0,
            y,
            width,
            2,
            margin + offsetX + (width - width * narrow) / 2,
            y,
            width * narrow,
            2,
        );
    }
    return waveCanvas;
}

/**
 * Dessine les fantômes.
 * @param {boolean} inFront - false : ceux qui sont DERRIÈRE Melina ; true : ceux qui sont DEVANT
 */
export function drawGhosts(inFront) {
    const ctx = scene.ctx;
    const scale = scene.scale;
    const margin = Math.round(80 * scale);

    GHOSTS.forEach((ghost, index) => {
        const body = bodies[index];
        if (body.inFront !== inFront) return; // ce fantôme est dans l'autre couche

        const image = images[getFrameName(ghost, looks[index], scene.time)];
        if (!image?.naturalWidth) return; // pas encore chargé

        // Taille à l'écran : la hauteur voulue, et la largeur qui garde les proportions de l'image.
        const height =
            (ghost.height * (image.naturalHeight / scales.ghosts)) / GHOST_REFERENCE_HEIGHT;
        const width = (image.naturalWidth * height) / image.naturalHeight;
        const widthPx = Math.round(width * scale); // en pixels du canvas de travail
        const heightPx = Math.round(height * scale);

        // Variables du flottement : u avance avec le temps, k adoucit le mouvement (cache-cache).
        const u = (2 * Math.PI * scene.time) / ghost.period + ghost.phase;
        const k = body.calm;
        const wavy = makeWavyGhost(image, widthPx, heightPx, scene.time, ghost.phase, margin);
        const wavyWidth = widthPx + 2 * margin;

        ctx.save();
        // On place le fantôme : sa position, plus un petit flottement (haut/bas et gauche/droite).
        ctx.translate(body.x + 6 * k * Math.sin(u * 0.5), body.y + ghost.bob * k * Math.sin(u));
        // On l'incline : balancement naturel + penché dans le sens où il vole (limité à ±0,25 rad).
        ctx.rotate(
            ((ghost.tilt * Math.PI) / 180) * Math.sin(u + 0.9) * k +
                Math.max(-0.25, Math.min(0.25, body.vx / 4000)),
        );
        ctx.drawImage(
            wavy,
            0,
            0,
            wavyWidth,
            heightPx,
            -wavyWidth / scale / 2,
            -height / 2,
            wavyWidth / scale,
            height,
        );

        // Lueur néon qui pulse (seulement si le navigateur sait flouter).
        if (scene.hasBlur) {
            ctx.globalCompositeOperation = "lighter";
            ctx.globalAlpha = 0.18 + 0.22 * (0.5 + 0.5 * Math.sin(u * 1.3));
            ctx.filter = `blur(${9 * scale}px)`;
            ctx.drawImage(
                wavy,
                0,
                0,
                wavyWidth,
                heightPx,
                -wavyWidth / scale / 2,
                -height / 2,
                wavyWidth / scale,
                height,
            );
        }
        ctx.restore();
    });
}
