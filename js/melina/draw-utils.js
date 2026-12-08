/**
 * melina/draw-utils.js : petites fonctions de dessin utilisées par le corps et le visage.
 *
 * Rappel : les images sont des versions réduites (x 0,4). Leur taille réelle en pixels est donc
 * plus petite que « leur place dans le cadre » : on calcule le rapport (ratio) pour les ajuster.
 */
import { FRAME } from "./config.js";
import { createCanvas, scene } from "./scene.js";
import { images, pieces } from "./assets.js";

/**
 * Dessine une pièce entière (par exemple le visage) à sa place dans le cadre de Melina.
 * @param {string} name - nom de la pièce (ex. 'body', 'face_happy')
 */
export function drawPiece(name) {
    const piece = pieces[name];
    const image = images[name];
    if (!image?.naturalWidth) return; // l'image n'est pas encore chargée : on ne dessine rien
    scene.ctx.drawImage(
        image,
        0,
        0,
        image.naturalWidth,
        image.naturalHeight, // on prend toute l'image
        piece.x,
        piece.y,
        piece.width,
        piece.height, // et on la place à sa position, à sa taille d'origine
    );
}

/**
 * Dessine seulement une bande horizontale d'une pièce de la taille du cadre.
 * @param {string} name - nom de la pièce
 * @param {number} fromY - début de la bande (repère d'origine)
 * @param {number} toY - fin de la bande
 */
export function drawPieceRows(name, fromY, toY) {
    const image = images[name];
    const ratio = image.naturalHeight / FRAME.height; // combien de pixels de l'image pour 1 pixel du cadre
    scene.ctx.drawImage(
        image,
        0,
        fromY * ratio,
        image.naturalWidth,
        (toY - fromY) * ratio, // la bande, dans l'image
        0,
        fromY,
        FRAME.width,
        toY - fromY, // où la poser dans le cadre
    );
}

/**
 * Pareil que drawPieceRows, mais à partir d'un canvas (par exemple un masque).
 * @param {HTMLCanvasElement} source
 * @param {number} fromY
 * @param {number} toY
 */
export function drawCanvasRows(source, fromY, toY) {
    const ratio = source.height / FRAME.height;
    scene.ctx.drawImage(
        source,
        0,
        fromY * ratio,
        source.width,
        (toY - fromY) * ratio,
        0,
        fromY,
        FRAME.width,
        toY - fromY,
    );
}

/**
 * Fabrique une copie d'une pièce dont une partie s'estompe progressivement (dégradé de transparence).
 * Sert à couper Melina au niveau du cou : la tête et le corps se raccordent sans bord dur.
 * @param {string} name - nom de la pièce
 * @param {number} fadeStart - hauteur où commence le dégradé (repère d'origine)
 * @param {number} fadeEnd - hauteur où il se termine
 * @param {boolean} keepTop - vrai : on garde le HAUT (la tête) ; faux : on garde le BAS (le corps)
 * @returns {HTMLCanvasElement}
 */
export function createFadedCopy(name, fadeStart, fadeEnd, keepTop) {
    const image = images[name];
    const copy = createCanvas(image.naturalWidth, image.naturalHeight);
    const ctx = copy.getContext("2d");
    const ratio = copy.height / FRAME.height;

    ctx.drawImage(image, 0, 0); // on recopie l'image
    // « destination-in » : l'image ne reste visible que là où le dégradé suivant est opaque.
    ctx.globalCompositeOperation = "destination-in";

    const gradient = ctx.createLinearGradient(0, fadeStart * ratio, 0, fadeEnd * ratio);
    gradient.addColorStop(0, `rgba(0,0,0,${keepTop ? 1 : 0})`); // en haut du dégradé : opaque (tête) ou transparent (corps)
    gradient.addColorStop(1, `rgba(0,0,0,${keepTop ? 0 : 1})`); // en bas : l'inverse
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, copy.width, copy.height);
    return copy;
}
