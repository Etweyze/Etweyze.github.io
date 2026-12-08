/**
 * i18n.js : changement de langue français / anglais.
 * (« i18n » est l'abréviation d'« internationalisation » : i + 18 lettres + n.)
 *
 * Principe : le texte français est écrit dans le HTML. Au démarrage, on retient ce texte d'origine
 * de chaque élément marqué data-i, puis on le remplace par la version anglaise (translations.js)
 * quand le visiteur clique sur le bouton de langue.
 */
import { EN } from "./translations.js";
import { readStorage, writeStorage } from "./utils.js";

/** Langue actuellement affichée : 'fr' ou 'en'. */
let currentLang = "fr";

/** Éléments dont on remplace le contenu : { element, fr, en }. */
const textItems = [];

/** Éléments dont on remplace un attribut (placeholder, aria-label, alt) : { element, attribute, fr, en }. */
const attributeItems = [];

/**
 * Renvoie le texte français ou anglais selon la langue actuelle.
 * Utile dans le JavaScript, par exemple : t('Envoyer', 'Send').
 * @param {string} fr - texte en français
 * @param {string} en - texte en anglais
 * @returns {string}
 */
export function t(fr, en) {
    return currentLang === "en" ? en : fr;
}

/**
 * Mémorise tous les éléments traduisibles de la page. À appeler une seule fois, au démarrage.
 */
function collectTranslatableItems() {
    // 1) Les textes : <p data-i="about.p3">…</p>
    document.querySelectorAll("[data-i]").forEach((element) => {
        const key = element.dataset.i; // la valeur de data-i
        if (key in EN) {
            // On garde le HTML français d'origine pour pouvoir le remettre plus tard.
            textItems.push({ element, fr: element.innerHTML, en: EN[key] });
        }
    });

    // 2) Les attributs : data-ia="placeholder:form.name.ph" ou plusieurs séparés par « ; »
    document.querySelectorAll("[data-ia]").forEach((element) => {
        element.dataset.ia.split(";").forEach((pair) => {
            const [attribute, key] = pair.split(":"); // "placeholder" et "form.name.ph"
            if (key in EN) {
                attributeItems.push({
                    element,
                    attribute,
                    fr: element.getAttribute(attribute),
                    en: EN[key],
                });
            }
        });
    });
}

/**
 * Affiche la page dans la langue demandée.
 * @param {'fr'|'en'} lang
 */
function applyLang(lang) {
    currentLang = lang === "en" ? "en" : "fr";

    // On prévient le navigateur de la langue de la page (lecteurs d'écran, traduction automatique…).
    document.documentElement.lang = currentLang;

    // On remplace chaque texte et chaque attribut.
    textItems.forEach(({ element, fr, en }) => {
        element.innerHTML = currentLang === "en" ? en : fr;
    });
    attributeItems.forEach(({ element, attribute, fr, en }) => {
        element.setAttribute(attribute, currentLang === "en" ? en : fr);
    });

    // Le bouton de langue propose toujours l'AUTRE langue.
    const button = document.getElementById("lang-btn");
    button.textContent = t("EN", "FR");
    button.setAttribute("aria-label", t("Switch to English", "Passer en français"));

    // On retient le choix pour la prochaine visite.
    writeStorage("lang", currentLang);

    // Les autres fichiers (jeu, chat…) écoutent cet événement pour mettre leurs propres textes à jour.
    document.dispatchEvent(new CustomEvent("langchange"));
}

/**
 * Choisit la langue de départ : le choix déjà fait par le visiteur, sinon la langue de son navigateur.
 * @returns {'fr'|'en'}
 */
function getStartLang() {
    const saved = readStorage("lang");
    if (saved === "fr" || saved === "en") return saved;
    // navigator.language vaut par exemple "fr-FR" ou "en-US" ; on regarde si ça commence par « fr ».
    return /^fr\b/i.test(navigator.language || "fr") ? "fr" : "en";
}

/**
 * Démarre le système de langue : branche le bouton et applique la langue de départ.
 */
export function initI18n() {
    collectTranslatableItems();

    // Un clic sur le bouton bascule entre français et anglais.
    document.getElementById("lang-btn").addEventListener("click", () => {
        applyLang(currentLang === "fr" ? "en" : "fr");
    });

    // Le HTML est déjà en français : on ne change quelque chose que si la langue de départ est l'anglais.
    if (getStartLang() === "en") applyLang("en");
}
