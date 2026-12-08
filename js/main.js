/**
 * main.js : le point d'entrée du site. C'est le premier fichier JavaScript lancé.
 *
 * Il ne fait rien lui-même : il démarre, un par un, les morceaux du site.
 * Chaque morceau vit dans son propre fichier (voir les import ci-dessous).
 *
 * L'ordre compte : la langue d'abord (les autres morceaux utilisent t() pour leurs textes),
 * puis la page elle-même, puis les éléments animés.
 */
import { initI18n } from './i18n.js';
import { initTheme } from './theme.js';
import { initNav } from './nav.js';
import { initCardGlow, initScrollReveal } from './effects.js';
import { initContactForm, initCopyEmail } from './contact.js';
import { initGame } from './game/index.js';
import { initChat } from './chat/index.js';
import { initMelina } from './melina/index.js';

// 1) Langue : applique le français ou l'anglais, et branche le bouton EN / FR.
initI18n();

// 2) Page : thème clair / sombre, menu, animations au défilement, halo des cartes.
initTheme();
initNav();
initScrollReveal();
initCardGlow();

// 3) Année du pied de page (pour ne jamais avoir à la mettre à jour à la main).
document.getElementById('year').textContent = new Date().getFullYear();

// 4) Contact : formulaire et bouton « Copier » l'adresse e-mail.
initContactForm();
initCopyEmail();

// 5) Éléments interactifs : mini-jeu, chat, et Melina.
initGame();
initChat();
initMelina(); // asynchrone : charge les images en arrière-plan sans bloquer le reste

// 6) On signale que tout a démarré : ça annule le filet de sécurité du <head> de index.html
//    (qui afficherait tout le contenu d'office si le script n'avait pas démarré à temps).
document.documentElement.classList.add('ready');
