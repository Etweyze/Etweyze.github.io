/**
 * chat/matcher.js : trouve la bonne réponse à ce que tape le visiteur.
 *
 * Méthode (volontairement simple) :
 *   1. si le texte est exactement celui d'un bouton, c'est cette entrée ;
 *   2. sinon on compte, pour chaque entrée, combien de ses mots-clés apparaissent dans le texte,
 *      et on garde celle qui en a le plus (première en cas d'égalité).
 */
import { FAQ } from "./knowledge.js";

/**
 * Simplifie un texte pour pouvoir le comparer : minuscules, sans accents.
 * Exemple : « Éléphant » devient « elephant ».
 * @param {string} text
 * @returns {string}
 */
export function normalize(text) {
    return text
        .toLowerCase()
        .normalize("NFD") // sépare les lettres de leurs accents (é devient e + ´)
        .replace(/[̀-ͯ]/g, ""); // supprime les accents séparés
}

/**
 * Cherche l'entrée de la FAQ qui correspond le mieux au texte.
 * @param {string} text - ce que le visiteur a tapé (ou le texte d'un bouton)
 * @returns {object|null} l'entrée trouvée, ou null si rien ne correspond
 */
export function findEntry(text) {
    // 1) Texte identique à celui d'un bouton (en français ou en anglais).
    const byButton = FAQ.find(
        (entry) => entry.question && (entry.question.fr === text || entry.question.en === text),
    );
    if (byButton) return byButton;

    // 2) Recherche par mots-clés. On entoure le texte d'espaces et on remplace la ponctuation par des espaces,
    //    pour pouvoir chercher des mots entiers (« yo » ne doit pas être trouvé dans « you »).
    const cleaned = " " + normalize(text).replace(/[?!.,;:]/g, " ") + " ";

    let best = null;
    let bestScore = 0;
    FAQ.forEach((entry) => {
        // Nombre de mots-clés présents dans le texte.
        const score = entry.keywords.filter((word) => {
            const keyword = normalize(word);
            return entry.wholeWord
                ? cleaned.includes(" " + keyword + " ")
                : cleaned.includes(keyword);
        }).length;
        if (score > bestScore) {
            best = entry;
            bestScore = score;
        }
    });
    return best;
}
