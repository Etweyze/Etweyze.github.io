/**
 * chat/index.js : l'interface du chat Melin'AI (fenêtre flottante en bas à droite).
 *
 * Ce fichier gère l'AFFICHAGE : ouvrir et fermer la fenêtre, afficher les messages, les boutons de questions.
 * Le contenu des réponses est dans knowledge.js, la recherche de la bonne réponse dans matcher.js.
 */
import { BUTTON_COUNT, FALLBACKS, FAQ, GREETING, SURPRISE_IDS } from "./knowledge.js";
import { findEntry } from "./matcher.js";
import { t } from "../i18n.js";
import { melina } from "../melina/index.js";
import { pickRandom, prefersReducedMotion } from "../utils.js";

/** Démarre le chat (à appeler une fois, au chargement de la page). */
export function initChat() {
    /* ---------------------------------------------------------------------------------------------
     1. Éléments de la page
     --------------------------------------------------------------------------------------------- */
    const $ = (id) => document.getElementById(id); // raccourci : $('mai-panel') = document.getElementById('mai-panel')
    const panel = $("mai-panel"); // la fenêtre du chat
    const log = $("mai-log"); // la zone des messages
    const chips = $("mai-chips"); // la rangée de boutons de questions
    const teaser = $("mai-teaser"); // la petite bulle d'invitation
    const launcher = $("mai-launch"); // le bouton rond qui ouvre le chat
    const input = $("mai-input"); // le champ où l'on tape

    // Le visage de Melina : on copie le modèle <template> à tous les endroits marqués « .face ».
    const faceHtml = $("mai-face").innerHTML;
    document.querySelectorAll(".mai .face").forEach((element) => {
        element.outerHTML = faceHtml;
    });

    const reducedMotion = prefersReducedMotion();
    let fallbackIndex = 0; // quelle réponse « je ne sais pas » donner (on les alterne)
    let hasGreeted = false; // le message de bienvenue n'est affiché qu'une fois

    /* ---------------------------------------------------------------------------------------------
     2. Messages
     --------------------------------------------------------------------------------------------- */

    /**
     * Ajoute une bulle de message dans la zone de discussion.
     * @param {string} text - le texte
     * @param {'bot'|'me'} who - qui parle (Melina ou le visiteur)
     * @returns {HTMLElement} la bulle créée
     */
    function addMessage(text, who) {
        const bubble = document.createElement("div");
        bubble.className = "msg " + who;
        bubble.textContent = text; // textContent (et non innerHTML) : le texte tapé n'est jamais interprété comme du HTML
        log.appendChild(bubble);
        log.scrollTop = log.scrollHeight; // on fait défiler vers le bas pour voir le dernier message
        return bubble;
    }

    /**
     * Fait répondre Melina : trois points « elle écrit… », puis le texte, et Melina réagit sur la page.
     * @param {string} text - la réponse
     * @param {object} [options] - { mood, spin, gesture } (voir knowledge.js)
     */
    function reply(text, { mood = "happy", spin = false, gesture = null } = {}) {
        const bubble = addMessage("", "bot");
        bubble.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>'; // les trois petits points animés
        log.scrollTop = log.scrollHeight;

        // Délai avant la réponse : plus le texte est long, plus c'est long (entre 0,6 s et 1,5 s).
        const delay = reducedMotion ? 0 : 600 + Math.min(text.length * 6, 900);
        setTimeout(() => {
            bubble.textContent = text; // les points sont remplacés par le texte
            log.scrollTop = log.scrollHeight;

            // Melina (sur la page) réagit à sa propre réponse.
            melina.setGhostMood(mood, 2.2); // humeur des petits fantômes
            melina.talk(Math.min(5, 0.8 + text.length / 24)); // sa bouche bouge pendant qu'elle « parle »
            if (spin) melina.spinGhosts();
            if (gesture) melina.gesture(gesture);
        }, delay);
    }

    /** Le visiteur pose une question (en tapant ou avec un bouton). */
    function ask(text) {
        const question = text.trim();
        if (!question) return; // champ vide : on ignore
        addMessage(question, "me");

        const entry = findEntry(question);
        if (entry) {
            const answer = pickRandom(entry.answers); // s'il y a plusieurs réponses, on en prend une au hasard
            reply(t(answer.fr, answer.en), {
                mood: entry.mood,
                spin: entry.spin,
                gesture: entry.gesture,
            });
        } else {
            // Rien de reconnu : on alterne les réponses de secours.
            const fallback = FALLBACKS[fallbackIndex++ % FALLBACKS.length];
            reply(t(fallback.fr, fallback.en), { mood: "surprised" });
        }
    }

    /* ---------------------------------------------------------------------------------------------
     3. Boutons de questions
     --------------------------------------------------------------------------------------------- */

    /** Crée un bouton de question. */
    function createChip(label, onClick) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = label;
        button.addEventListener("click", onClick);
        chips.appendChild(button);
    }

    /** (Re)construit la rangée de boutons, dans la langue actuelle. */
    function buildChips() {
        chips.innerHTML = ""; // on vide la rangée

        // Les premières questions de la FAQ.
        FAQ.filter((entry) => entry.question)
            .slice(0, BUTTON_COUNT)
            .forEach((entry) => {
                const label = t(entry.question.fr, entry.question.en);
                createChip(label, () => ask(label));
            });

        // Bouton « Surprends-moi » : pose une question au hasard parmi une liste.
        createChip(t("Surprends-moi", "Surprise me"), () => {
            const entry = FAQ.find((item) => item.id === pickRandom(SURPRISE_IDS));
            ask(t(entry.question.fr, entry.question.en));
        });
    }
    buildChips();
    document.addEventListener("langchange", buildChips); // les boutons suivent la langue

    /* ---------------------------------------------------------------------------------------------
     4. Ouvrir et fermer la fenêtre
     --------------------------------------------------------------------------------------------- */

    /** Ouvre le chat. */
    function openChat() {
        panel.hidden = false;
        teaser.hidden = true;
        teaser.dataset.off = "1"; // la bulle d'invitation ne reviendra plus
        launcher.hidden = true;
        if (!hasGreeted) {
            hasGreeted = true;
            reply(t(GREETING.fr, GREETING.en), { mood: "happy" }); // message de bienvenue
        }
        input.focus({ preventScroll: true }); // le curseur est directement dans le champ
    }

    /** Ferme le chat. */
    function closeChat() {
        panel.hidden = true;
        launcher.hidden = false;
        launcher.focus(); // on rend le focus au bouton rond (utile au clavier)
    }

    launcher.addEventListener("click", openChat);
    teaser.addEventListener("click", openChat);
    $("mai-close").addEventListener("click", closeChat);
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !panel.hidden) closeChat(); // la touche Échap ferme la fenêtre
    });

    // Croix de la bulle d'invitation : on la ferme sans ouvrir le chat (stopPropagation évite le clic sur la bulle).
    $("mai-teaser-x").addEventListener("click", (event) => {
        event.stopPropagation();
        teaser.hidden = true;
        teaser.dataset.off = "1";
    });

    // La bulle d'invitation n'apparaît qu'après 9 secondes, si on n'a rien fait entre-temps.
    setTimeout(() => {
        if (panel.hidden && !teaser.dataset.off) teaser.hidden = false;
    }, 9000);

    // Envoi du formulaire du chat (touche Entrée ou bouton).
    $("mai-form").addEventListener("submit", (event) => {
        event.preventDefault(); // pas de rechargement de page
        ask(input.value);
        input.value = ""; // on vide le champ
    });

    // Les boutons « Essayer la démo » de la page ouvrent aussi le chat.
    document
        .querySelectorAll("[data-open-mai]")
        .forEach((button) => button.addEventListener("click", openChat));
}
