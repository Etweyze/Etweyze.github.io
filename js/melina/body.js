/**
 * melina/body.js : dessine le corps de Melina, debout, avec toute sa « vie » :
 *   - elle respire (le haut du corps gonfle et se dégonfle),
 *   - elle se déhanche d'une jambe à l'autre (le haut du corps compense, en forme de S),
 *   - sa tête penche doucement,
 *   - ses mèches ondulent avec un peu de retard,
 *   - et elle fait des gestes (voir gestures.js).
 *
 * Astuce de dessin : le corps est coupé en deux à la hauteur de la taille. Le bas (jambes) reste fixe,
 * le haut bouge. La tête est séparée du haut du corps au niveau du cou, pour pouvoir pivoter seule.
 */
import { BODY, FRAME, GROUND, POSE_FIX } from "./config.js";
import { images } from "./assets.js";
import { createCanvas, scene } from "./scene.js";
import { createFadedCopy, drawCanvasRows, drawPieceRows } from "./draw-utils.js";
import { drawFace, drawHalo } from "./face.js";
import {
    getBodyLayers,
    getGestureMotion,
    getGestureName,
    getPoseOpacity,
    updateGesture,
} from "./gestures.js";

/** Copies mémorisées des masques (ils sont longs à fabriquer, on ne les fait qu'une fois par image). */
const maskCache = {};

/** Masque « corps sans la tête » : se fond en transparent vers le haut, au niveau du cou. */
function getBodyMask(name) {
    return (maskCache["body_" + name] ??= createFadedCopy(
        name,
        BODY.neck.y - 75,
        BODY.neck.y - 35,
        false,
    ));
}

/** Masque « tête seule » : se fond en transparent vers le bas, au niveau du cou. */
function getHeadMask(name) {
    return (maskCache["head_" + name] ??= createFadedCopy(
        name,
        BODY.neck.y - 70,
        BODY.neck.y + 10,
        true,
    ));
}

/** Prépare à l'avance les masques du corps et du coucou, pour éviter un petit à-coup au premier coucou. */
export function warmUpMasks() {
    ["body", "wave_1", "wave_2"].forEach((name) => {
        getBodyMask(name);
        getHeadMask(name);
    });
}

/* ------------------------------------------------------------------------------------------------
   Les mèches de cheveux : dessinées dans un canvas à part, rangée par rangée
   ------------------------------------------------------------------------------------------------ */

let hairCanvas = null; // créé la première fois qu'on en a besoin (il faut connaître la taille de l'image)
let hairCtx = null;

/**
 * Dessine les mèches dans le canvas des cheveux : chaque rangée est décalée de côté,
 * de plus en plus et avec du retard vers le bas, ce qui crée une ondulation.
 * @param {number} time - heure de la scène
 * @param {number} sway - déhanché du moment
 * @param {number} headTilt - inclinaison de la tête du moment
 * @param {{hop:number}} motion - mouvement du geste en cours
 * @param {boolean} isWaving - vrai pendant le coucou (les cheveux bougent moins)
 */
function drawHair(time, sway, headTilt, motion, isWaving) {
    const image = images.hair;
    if (!hairCanvas) {
        hairCanvas = createCanvas(image.naturalWidth, image.naturalHeight);
        hairCtx = hairCanvas.getContext("2d");
    }
    const ratio = image.naturalHeight / FRAME.height; // réduction de l'image par rapport à l'original
    const rowHeight = Math.round(5 * ratio); // une rangée = 5 pixels d'origine (2 pixels réduits)
    hairCtx.clearRect(0, 0, hairCanvas.width, hairCanvas.height);

    for (let y = 300; y < 1160; y += 5) {
        // `weight` vaut 0 en haut des cheveux (ils ne bougent pas) et 1 plus bas (ils bougent à fond).
        const weight = Math.min(1, Math.max(0, (y - 330) / 600));
        // Décalage de cette rangée : ondulation + effet du déhanché + effet de l'inclinaison de la tête + petit rebond au saut.
        const offsetX =
            weight *
                (11 * Math.sin((2 * Math.PI * time) / 2.9 - y / 150) - 22 * sway - 160 * headTilt) +
            weight * weight * 5 * Math.sin(time * 2.1 - y / 80) -
            weight * motion.hop * 0.25 * Math.sign(Math.sin(time));
        const sourceY = Math.round(y * ratio);
        hairCtx.drawImage(
            image,
            0,
            sourceY,
            image.naturalWidth,
            rowHeight, // la rangée dans l'image
            offsetX * (isWaving ? 0.35 : 1) * ratio,
            sourceY,
            image.naturalWidth,
            rowHeight, // sa place, décalée de côté
        );
    }
}

/* ------------------------------------------------------------------------------------------------
   Le corps
   ------------------------------------------------------------------------------------------------ */

/**
 * Dessine Melina dans le canvas de travail, à la place courante (le cadre commence en 0, 0).
 */
export function drawBody() {
    const ctx = scene.ctx;
    const time = scene.time;
    const waist = BODY.split; // hauteur de la taille
    const neck = BODY.neck;

    // 1) Quel geste est en cours ? Quels mouvements en découlent ?
    updateGesture(time);
    const motion = getGestureMotion(time);

    // 2) Les grandeurs qui animent le corps à cet instant (toutes des sinusoïdes : elles montent et descendent en douceur).
    const breath = Math.sin((2 * Math.PI * time) / BODY.breathPeriod); // respiration, entre -1 et 1
    const sway =
        Math.sin((2 * Math.PI * time) / BODY.swayPeriod) + // déhanché principal
        0.3 * Math.sin((2 * Math.PI * time) / 2.3) + // petite irrégularité pour que ça ne soit pas trop mécanique
        1.2 * motion.sway; // plus le geste « se balancer »
    const headTilt = 0.035 * Math.sin((2 * Math.PI * time) / 7.3 + 1) + motion.tilt; // inclinaison de la tête, en radians

    ctx.save();
    // Transformation du corps ENTIER : saut, écrasement et inclinaison, autour des pieds.
    ctx.translate(BODY.feet.x, BODY.feet.y - motion.hop); // on se place aux pieds (et on monte si elle saute)
    ctx.scale(1 + motion.squash, 1 - motion.squash); // écrasement / étirement
    ctx.rotate(sway * 0.018); // le corps penche un peu de côté
    ctx.translate(-BODY.feet.x + sway * 7, -BODY.feet.y); // retour à l'origine + décalage de côté

    // Transformation du HAUT du corps seul : compense le déhanché, respire, s'étire.
    const applyUpperBodyTransform = () => {
        ctx.translate(480, waist);
        ctx.rotate(-sway * 0.03);
        ctx.scale(1 + 0.006 * breath, 1 + 0.016 * breath + motion.stretch);
        ctx.translate(-480, -waist);
    };

    const poseOpacity = getPoseOpacity(time); // 0 = pas de pose, 1 = pose complète (les cheveux du corps de base disparaissent)

    // 3) Les mèches, derrière le corps.
    drawHair(time, sway, headTilt, motion, getGestureName() === "wave"); // pendant le coucou, les cheveux bougent moins
    ctx.save();
    applyUpperBodyTransform();
    ctx.globalAlpha *= 1 - poseOpacity;
    ctx.drawImage(hairCanvas, 0, 0, FRAME.width, FRAME.height);
    ctx.restore();

    // 4) Le corps : une ou deux images superposées (corps de base, pose, ou main du coucou).
    const baseAlpha = ctx.globalAlpha;
    for (const [name, opacity] of getBodyLayers(time)) {
        ctx.globalAlpha = baseAlpha * opacity;
        ctx.save();

        // Les poses sont dessinées plus petites : on les remet à la bonne taille, en gardant les pieds au sol.
        const fix = POSE_FIX[name];
        if (fix) {
            ctx.translate(GROUND.x + fix.dx, GROUND.y + fix.dy);
            ctx.scale(fix.scale, fix.scale);
            ctx.translate(-GROUND.x, -GROUND.y);
        }

        drawPieceRows(name, waist, FRAME.height); // le bas du corps (jambes), qui reste fixe

        ctx.save();
        applyUpperBodyTransform();
        drawCanvasRows(getBodyMask(name), 0, waist + 2); // le haut du corps, sans la tête

        ctx.save();
        ctx.translate(neck.x, neck.y); // on se place au cou...
        ctx.rotate(headTilt); // ...on tourne...
        ctx.translate(-neck.x, -neck.y); // ...et on revient : la tête pivote autour du cou
        ctx.drawImage(getHeadMask(name), 0, 0, FRAME.width, FRAME.height); // la tête
        ctx.restore();

        ctx.restore();
        ctx.restore();
    }

    // 5) Le visage animé et le halo, qui suivent le haut du corps et la tête (invisibles pendant une pose complète).
    ctx.globalAlpha = baseAlpha * (1 - poseOpacity);
    if (poseOpacity < 1) {
        ctx.save();
        applyUpperBodyTransform();
        ctx.translate(neck.x, neck.y);
        ctx.rotate(headTilt);
        ctx.translate(-neck.x, -neck.y);
        drawFace();
        drawHalo();
        ctx.restore();
    }
    ctx.globalAlpha = baseAlpha;
    ctx.restore();
}
