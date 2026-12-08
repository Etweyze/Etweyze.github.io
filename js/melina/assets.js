/**
 * melina/assets.js : chargement des images de Melina.
 *
 * Les images sont rangées dans trois fichiers JSON (voir config.js) qu'on charge dans cet ordre :
 *   1. core   : de quoi afficher Melina tout de suite ;
 *   2. ghosts : les petits fantômes, juste après ;
 *   3. extra  : les poses, quand le navigateur n'a plus rien d'urgent à faire.
 * Résultat : la page s'affiche vite, et Melina s'enrichit au fil des secondes.
 */
import { ASSET_URLS } from "./config.js";

/** Toutes les images chargées, rangées par nom : images.body, images.hair… (éléments <img>). */
export const images = {};

/** Position et taille de chaque pièce dans le cadre de Melina : pieces.body = { x, y, width, height }. */
export const pieces = {};

/** Échelles de réduction des images : le fichier core contient des images à 40 %, le fichier ghosts à 20 %. */
export const scales = { pieces: 0.4, ghosts: 0.2 };

/** Télécharge un fichier JSON. */
async function fetchJSON(url) {
    const response = await fetch(url);
    return response.json();
}

/** Charge une image à partir de son adresse (ici : une adresse « data: » qui contient l'image elle-même). */
function loadImage(src) {
    return new Promise((resolve) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => resolve(image); // en cas d'erreur on continue quand même (l'image sera simplement absente)
        image.src = src;
    });
}

/** Vrai si l'image existe et est prête à être dessinée. */
export function isLoaded(name) {
    return Boolean(images[name]?.naturalWidth);
}

/**
 * Charge un paquet de pièces (core ou extra) : mémorise leur position et leurs images.
 * @param {string} url - adresse du fichier JSON
 * @returns {Promise<object>} le contenu du fichier
 */
async function loadPieces(url) {
    const data = await fetchJSON(url);
    Object.assign(pieces, data.pieces); // on ajoute les positions à l'inventaire
    // On charge toutes les images du paquet en parallèle, et on attend qu'elles soient toutes prêtes.
    await Promise.all(
        Object.entries(data.pieces).map(async ([name, piece]) => {
            images[name] = await loadImage(piece.src);
        }),
    );
    return data;
}

/** Paquet 1 : corps, cheveux, visage, halo, signe de la main. À attendre avant de dessiner. */
export async function loadCore() {
    const data = await loadPieces(ASSET_URLS.core);
    scales.pieces = data.scale;
}

/** Paquet 2 : les petits fantômes (leurs images sont dans `frames`). */
export async function loadGhosts() {
    const data = await fetchJSON(ASSET_URLS.ghosts);
    scales.ghosts = data.scale;
    await Promise.all(
        Object.entries(data.frames).map(async ([name, src]) => {
            images[name] = await loadImage(src);
        }),
    );
}

/** Paquet 3 : les poses debout (danse, mains sur les hanches…). */
export async function loadExtra() {
    await loadPieces(ASSET_URLS.extra);
}
