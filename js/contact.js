/**
 * contact.js : le formulaire de contact et le bouton « Copier » l'adresse e-mail.
 *
 * L'envoi du formulaire passe par Web3Forms (un service gratuit) : le site lui envoie le message
 * et lui, il le transfère par e-mail. Aucun serveur à nous n'est nécessaire.
 */
import { t } from "./i18n.js";

/** Adresse du service Web3Forms qui reçoit le formulaire. */
const FORM_ENDPOINT = "https://api.web3forms.com/submit";

/** Adresse e-mail proposée au visiteur si l'envoi échoue. */
const FALLBACK_EMAIL = "delacourtmatteopro@gmail.com";

/**
 * Vérifie les trois champs. Marque en rouge ceux qui sont vides ou invalides.
 * @param {HTMLFormElement} form
 * @returns {boolean} vrai si tout est correct
 */
function validateFields(form) {
    let allValid = true;
    form.querySelectorAll(".field").forEach((field) => {
        const input = field.querySelector("input, textarea");
        // Valide = non vide ET conforme au type du champ (par exemple une vraie adresse e-mail).
        const isValid = input.value.trim() !== "" && input.checkValidity();
        field.classList.toggle("bad", !isValid); // la classe « bad » colore la bordure en rouge
        if (!isValid) allValid = false;
    });
    return allValid;
}

/** Branche le formulaire de contact. */
export function initContactForm() {
    const form = document.getElementById("contact-form");
    if (!form) return; // la page n'a pas de formulaire : rien à faire

    const status = document.getElementById("cf-status"); // ligne de message sous le formulaire
    const button = document.getElementById("cf-send");

    /** Affiche un message sous le formulaire ('ok' = vert, 'err' = rouge, rien = neutre). */
    const say = (message, kind = "") => {
        status.textContent = message;
        status.className = "cf-status " + kind;
    };

    form.addEventListener("submit", async (event) => {
        event.preventDefault(); // on empêche le navigateur d'envoyer le formulaire à sa façon

        // 1) Vérification des champs
        if (!validateFields(form)) {
            say(
                t(
                    "Remplissez les trois champs, avec une adresse e-mail valide.",
                    "Please fill in all three fields with a valid email address.",
                ),
                "err",
            );
            return;
        }

        // 2) Envoi : on désactive le bouton pour éviter un double envoi
        button.disabled = true;
        button.textContent = t("Envoi…", "Sending…");
        say("");

        try {
            // FormData rassemble tous les champs du formulaire (y compris les champs cachés).
            const response = await fetch(FORM_ENDPOINT, {
                method: "POST",
                headers: { Accept: "application/json" },
                body: new FormData(form),
            });
            const result = await response.json().catch(() => ({})); // si la réponse n'est pas du JSON : objet vide
            if (!response.ok || !result.success) throw new Error(result.message || response.status);

            form.reset(); // on vide les champs
            say(
                t(
                    "Message envoyé ! Je vous réponds rapidement.",
                    "Message sent! I will get back to you soon.",
                ),
                "ok",
            );
        } catch (error) {
            // Réseau coupé, service indisponible… on propose l'adresse e-mail directe.
            say(
                t(
                    `L'envoi n'a pas marché. Écrivez-moi directement à ${FALLBACK_EMAIL}.`,
                    `Sending failed. Please email me directly at ${FALLBACK_EMAIL}.`,
                ),
                "err",
            );
        } finally {
            // Dans tous les cas (succès ou échec), on réactive le bouton.
            button.disabled = false;
            button.textContent = t("Envoyer", "Send");
        }
    });
}

/** Branche le bouton « Copier » à côté de l'adresse e-mail. */
export function initCopyEmail() {
    const button = document.getElementById("copy");
    const emailElement = document.getElementById("email");
    if (!button || !emailElement) return;

    button.addEventListener("click", () => {
        // Plan A : copier directement dans le presse-papiers.
        const onCopied = () => {
            button.textContent = t("Copié", "Copied");
            setTimeout(() => {
                button.textContent = t("Copier", "Copy");
            }, 1800); // on remet le texte au bout de 1,8 s
        };

        // Plan B (si le navigateur refuse) : on sélectionne l'adresse, le visiteur n'a qu'à faire Ctrl/Cmd + C.
        const onRefused = () => {
            const range = document.createRange();
            range.selectNodeContents(emailElement);
            const selection = getSelection();
            selection.removeAllRanges();
            selection.addRange(range);
            button.textContent = t("Sélectionné", "Selected");
        };

        try {
            navigator.clipboard.writeText(emailElement.textContent).then(onCopied, onRefused);
        } catch (error) {
            onRefused(); // navigator.clipboard n'existe pas (vieux navigateur)
        }
    });
}
