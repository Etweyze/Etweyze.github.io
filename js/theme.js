/**
 * theme.js : bouton « thème clair / sombre ».
 *
 * Le thème est une question de couleurs : css/tokens.css définit deux palettes.
 * Ici on choisit laquelle utiliser en posant un attribut sur la balise <html> :
 *   - data-theme="dark" ou "light" : le CHOIX du visiteur (mémorisé) ;
 *   - data-eff : le thème réellement affiché (sert à montrer la bonne icône, soleil ou lune).
 */
import { writeStorage } from "./utils.js";

const root = document.documentElement; // la balise <html>
const systemDarkQuery = matchMedia("(prefers-color-scheme: dark)"); // l'ordinateur est-il en mode sombre ?

/** Thème réellement affiché : le choix du visiteur, sinon celui de son ordinateur. */
function getEffectiveTheme() {
    return root.dataset.theme || (systemDarkQuery.matches ? "dark" : "light");
}

/** Met à jour l'icône du bouton et son état pour les lecteurs d'écran. */
function syncButton(button) {
    root.dataset.eff = getEffectiveTheme();
    button.setAttribute("aria-pressed", getEffectiveTheme() === "dark"); // « appuyé » = thème sombre actif
}

/**
 * Démarre le bouton de thème.
 * (Le thème mémorisé est déjà appliqué par le petit script du <head> de index.html,
 * pour éviter un flash de mauvaise couleur au chargement.)
 */
export function initTheme() {
    const button = document.getElementById("theme-btn");

    button.addEventListener("click", () => {
        // On bascule vers l'autre thème et on le mémorise pour la prochaine visite.
        const next = getEffectiveTheme() === "dark" ? "light" : "dark";
        root.dataset.theme = next;
        writeStorage("theme", next);
        syncButton(button);
    });

    // Si le visiteur change le réglage de son ordinateur pendant qu'il est sur la page, on suit.
    systemDarkQuery.addEventListener?.("change", () => syncButton(button));

    syncButton(button); // état de départ
}
