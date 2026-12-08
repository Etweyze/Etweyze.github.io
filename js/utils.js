/**
 * utils.js : petites fonctions réutilisables partout dans le site.
 *
 * Le mot-clé « export » rend une fonction disponible pour les autres fichiers,
 * qui la récupèrent avec « import { nomDeLaFonction } from './utils.js' ».
 */

/**
 * Donne un nombre au hasard entre `min` et `max`.
 * @param {number} min - plus petite valeur possible
 * @param {number} max - plus grande valeur possible
 * @returns {number}
 */
export function randomBetween(min, max) {
    // Math.random() donne un nombre entre 0 et 1 ; on l'étire entre min et max.
    return min + Math.random() * (max - min);
}

/**
 * Choisit un élément au hasard dans un tableau.
 * @template T
 * @param {T[]} list - le tableau
 * @returns {T}
 */
export function pickRandom(list) {
    // Math.random() * longueur donne un nombre entre 0 et la longueur ;
    // Math.floor() l'arrondit vers le bas : on obtient une position valide du tableau.
    return list[Math.floor(Math.random() * list.length)];
}

/**
 * Garde un nombre entre un minimum et un maximum.
 * Exemple : clamp(15, 0, 10) donne 10, clamp(-3, 0, 10) donne 0.
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
export function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
}

/**
 * Adoucit un mouvement : il démarre lentement, accélère, puis ralentit à la fin.
 * @param {number} value - avancement entre 0 (début) et 1 (fin)
 * @returns {number} avancement adouci, toujours entre 0 et 1
 */
export function smoothstep(value) {
    const v = clamp(value, 0, 1); // on s'assure de rester entre 0 et 1
    return v * v * (3 - 2 * v); // formule classique de la courbe « S »
}

/**
 * Vrai si le visiteur a demandé moins d'animations dans les réglages de son appareil.
 * On respecte ce choix : pas de mouvement inutile.
 * @returns {boolean}
 */
export function prefersReducedMotion() {
    return matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Lit une valeur mémorisée dans le navigateur (localStorage).
 * Le try/catch évite un plantage si le navigateur bloque le stockage (navigation privée…).
 * @param {string} key - nom de la valeur
 * @returns {string|null} la valeur, ou null si elle n'existe pas ou si le stockage est bloqué
 */
export function readStorage(key) {
    try {
        return localStorage.getItem(key);
    } catch (error) {
        return null;
    }
}

/**
 * Mémorise une valeur dans le navigateur, sans planter si le stockage est bloqué.
 * @param {string} key - nom de la valeur
 * @param {string|number} value - valeur à retenir
 */
export function writeStorage(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch (error) {
        // Stockage bloqué : tant pis, le site fonctionne quand même sans mémoire.
    }
}
