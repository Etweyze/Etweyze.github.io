/**
 * melina/index.js : point d'entrée de Melina (l'avatar animé).
 *
 * Ce fichier relie les morceaux :
 *   - il trouve les canvas de la page (balise <canvas data-melina>) ;
 *   - il charge les images (config.js, assets.js) ;
 *   - il dessine la scène à chaque image de l'animation (corps, fantômes) ;
 *   - il ne dessine que si Melina est visible à l'écran (économie de batterie) ;
 *   - il expose un petit objet `melina` pour que le chat et le jeu puissent la faire réagir.
 */
import { GESTURES, SCENE, SIDE_PAD, TOP_PAD } from "./config.js";
import { loadCore, loadExtra, loadGhosts, scales } from "./assets.js";
import { scene, setupScene } from "./scene.js";
import { drawBody, warmUpMasks } from "./body.js";
import { drawGhosts, setGhostMood, spinGhosts, updateGhosts } from "./ghosts.js";
import { setEmotion, startTalking } from "./face.js";
import { getRandomClickGesture, isGestureRunning, startGesture } from "./gestures.js";
import { prefersReducedMotion } from "../utils.js";

/**
 * Petite télécommande de Melina, utilisée par le chat et le mini-jeu.
 * Les fonctions existent dès le départ : si Melina n'est pas encore chargée, elles ne font simplement rien d'utile.
 */
export const melina = {
    /** Change l'humeur des petits fantômes ('happy', 'surprised', 'laugh', 'wink', 'shy'). */
    setGhostMood,
    /** Fait faire un tour sur lui-même à chaque fantôme. */
    spinGhosts,
    /** Impose une expression à Melina ('happy', 'surprised', 'eyes_closed'). */
    setEmotion,
    /** Fait bouger la bouche de Melina pendant `seconds` secondes. */
    talk: (seconds = 2) => startTalking(seconds),
    /** Lance un geste ('wave', 'hop', 'tilt', 'dance'…). */
    gesture: (name) => {
        if (GESTURES[name]) startGesture(name);
    },
};

/** Dessine une image complète de la scène dans le canvas de travail. */
function renderScene() {
    const ctx = scene.ctx;

    // On efface tout, puis on se place dans le repère de la scène (échelle + marge du haut).
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, scene.canvas.width, scene.canvas.height);
    ctx.setTransform(scene.scale, 0, 0, scene.scale, 0, TOP_PAD * scene.scale);

    updateGhosts(scene.time); // les fantômes avancent d'un pas
    drawGhosts(false); // d'abord ceux qui sont derrière Melina
    ctx.save();
    ctx.translate(SIDE_PAD, 0); // Melina est au centre, entre les marges des fantômes
    drawBody();
    ctx.restore();
    drawGhosts(true); // puis ceux qui passent devant elle
}

/** Démarre Melina : charge les images, dessine, anime. À appeler une fois. */
export async function initMelina() {
    // Les canvas de la page : chacun reçoit une copie de la scène.
    const targets = [...document.querySelectorAll("canvas[data-melina]")].map((canvas) => ({
        canvas,
        ctx: canvas.getContext("2d"),
        visible: false, // mis à jour par l'observateur de visibilité plus bas
    }));
    if (!targets.length) return;

    // 1) Chargement du premier paquet d'images (corps, visage…). Si ça échoue, on abandonne sans bruit.
    try {
        await loadCore();
    } catch (error) {
        return;
    }

    // 2) Préparation du canvas de travail : à l'échelle des images réduites.
    setupScene(
        Math.round(SCENE.width * scales.pieces),
        Math.round(SCENE.height * scales.pieces),
        scales.pieces,
    );
    setTimeout(warmUpMasks, 0); // on prépare les masques juste après, sans bloquer l'affichage

    /** Ajuste la taille de chaque canvas visible à sa taille d'affichage (et à la netteté de l'écran). */
    function resizeTargets() {
        const pixelRatio = Math.min(2, window.devicePixelRatio || 1); // écrans « retina » : 2 pixels par pixel CSS
        targets.forEach((target) => {
            const cssWidth = target.canvas.getBoundingClientRect().width || 400;
            target.canvas.width = Math.round(cssWidth * pixelRatio);
            target.canvas.height = Math.round((cssWidth * pixelRatio * SCENE.height) / SCENE.width); // mêmes proportions que la scène
        });
    }

    /** Recopie le canvas de travail sur les canvas visibles de la page. */
    function copyToTargets() {
        targets.forEach((target) => {
            if (!target.visible && scene.time > 0) return; // invisible : inutile de dessiner
            target.ctx.setTransform(1, 0, 0, 1, 0, 0);
            target.ctx.clearRect(0, 0, target.canvas.width, target.canvas.height);
            target.ctx.drawImage(scene.canvas, 0, 0, target.canvas.width, target.canvas.height);
        });
    }

    resizeTargets();
    addEventListener("resize", () => {
        resizeTargets();
        renderScene();
        copyToTargets();
    });

    // 3) Première image : on l'affiche tout de suite (même si la page est encore en train de se placer).
    targets.forEach((target) => {
        target.visible = true;
    });
    renderScene();
    copyToTargets();
    targets.forEach((target) => {
        target.visible = false;
    });

    // 4) La suite des images arrive en arrière-plan, sans gêner l'affichage.
    loadGhosts().catch(() => {}); // les petits fantômes tout de suite
    // Les poses (danse…) quand le navigateur est au repos ; sinon au bout de 1,8 s.
    (window.requestIdleCallback || ((callback) => setTimeout(callback, 1800)))(() => {
        loadExtra().catch(() => {});
    });

    // 5) Visiteur qui préfère moins d'animations : on affiche une image fixe et on s'arrête là.
    if (prefersReducedMotion()) {
        targets.forEach((target) => {
            target.visible = true;
        });
        renderScene();
        copyToTargets();
        return;
    }

    // 6) Un clic sur Melina : elle réagit (sauf si elle est déjà en plein geste).
    targets.forEach((target) => {
        target.canvas.addEventListener("click", () => {
            if (!isGestureRunning()) startGesture(getRandomClickGesture());
        });
    });

    // 7) On ne dessine que ce qui est visible. L'observateur nous prévient quand un canvas apparaît ou disparaît.
    let hasGreeted = false; // Melina ne dit bonjour qu'une seule fois
    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    const target = targets.find((item) => item.canvas === entry.target);
                    target.visible = entry.isIntersecting;
                    if (entry.isIntersecting && !hasGreeted) {
                        hasGreeted = true;
                        setTimeout(() => melina.gesture("wave"), 900); // elle fait coucou quand on arrive sur elle
                    }
                });
            },
            { threshold: 0.2 }, // « visible » = au moins 20 % du canvas à l'écran
        );
        targets.forEach((target) => observer.observe(target.canvas));
    } else {
        targets.forEach((target) => {
            target.visible = true;
        }); // vieux navigateur : on dessine toujours
    }

    // 8) La boucle d'animation : à chaque image affichée par le navigateur (environ 60 fois par seconde).
    let lastFrameTime = performance.now();
    function loop(now) {
        const someoneIsVisible = targets.some((target) => target.visible);
        if (!document.hidden && someoneIsVisible) {
            // On fait avancer l'horloge de la scène (plafonnée à 0,1 s pour ne pas « sauter » après une pause).
            scene.time += Math.min(0.1, (now - lastFrameTime) / 1000);
            renderScene();
            copyToTargets();
        }
        lastFrameTime = now;
        requestAnimationFrame(loop); // on programme l'image suivante
    }
    requestAnimationFrame(loop);
}
