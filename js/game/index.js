/**
 * game/index.js : le mini-jeu « attrape les étoiles, évite les bugs ».
 *
 * Trois modes :
 *   'demo'    : écran de départ, un pilote automatique joue derrière le bouton « Jouer » ;
 *   'playing' : le visiteur joue (souris, doigt ou flèches ← →) ;
 *   'over'    : partie terminée, on affiche le score et le record.
 *
 * Organisation du fichier : état du jeu → affichage des textes → commandes → règles → dessin → boucle.
 */
import { COLORS, HEIGHT, RULES, SHIP, SHIP_Y, WIDTH } from "./config.js";
import { drawBug, drawGhost, drawShip, drawStar } from "./sprites.js";
import { t } from "../i18n.js";
import { melina } from "../melina/index.js";
import { prefersReducedMotion, randomBetween, readStorage, writeStorage } from "../utils.js";

/** Démarre le mini-jeu (à appeler une fois, au chargement de la page). */
export function initGame() {
    const canvas = document.getElementById("game");
    if (!canvas) return; // la page n'a pas de jeu : rien à faire

    /* ---------------------------------------------------------------------------------------------
     1. Éléments de la page et réglages du canvas
     --------------------------------------------------------------------------------------------- */
    const scoreElement = document.getElementById("score");
    const livesElement = document.getElementById("lives");
    const levelElement = document.getElementById("lvl");
    const overlay = document.getElementById("game-ov"); // écran de départ / de fin
    const overlayTitle = document.getElementById("ov-title");
    const overlaySub = document.getElementById("ov-sub");
    const overlayHint = document.getElementById("ov-hint");
    const playButton = document.getElementById("game-play");

    const ctx = canvas.getContext("2d");
    const pixelRatio = Math.min(2, window.devicePixelRatio || 1); // netteté sur écrans « retina »
    canvas.width = WIDTH * pixelRatio; // taille réelle du dessin, en pixels
    canvas.height = HEIGHT * pixelRatio;

    /* ---------------------------------------------------------------------------------------------
     2. État du jeu
     --------------------------------------------------------------------------------------------- */
    let mode = "demo"; // 'demo', 'playing' ou 'over'
    let paused = false; // pause automatique quand le jeu n'est plus visible
    let onScreen = true; // le jeu est-il visible à l'écran ?
    let bestScore = Number(readStorage("bestScore")) || 0; // meilleur score, mémorisé entre deux visites

    let ship; // le vaisseau : { x }
    let items; // les objets qui tombent : { kind, x, y, speed, angle }
    let popups; // petits textes qui montent (« +10 »…) : { x, y, text, color, life }
    let score;
    let lives;
    let level;
    let spawnTimer; // temps avant l'apparition du prochain objet
    let shakeTime; // durée restante de la secousse d'écran (quand on touche un bug)
    let pointerX; // position visée par la souris ou le doigt (null = pas de pointeur)
    let elapsed = 0; // temps écoulé (fait défiler les points d'arrière-plan)
    const keys = { left: false, right: false }; // flèches du clavier enfoncées

    /** Remet le jeu à zéro. */
    function reset() {
        ship = { x: WIDTH / 2 };
        items = [];
        popups = [];
        score = 0;
        lives = RULES.startLives;
        level = 1;
        spawnTimer = 0;
        shakeTime = 0;
        pointerX = null;
        // Quatre étoiles déjà en train de tomber, à des hauteurs différentes (le décor n'est pas vide au départ).
        for (let i = 0; i < 4; i++) items.push(createItem("star", 30 + i * 45));
        updateHud();
    }

    /**
     * Crée un objet qui tombe.
     * @param {'star'|'bug'|'ghost'} [kind] - sans valeur : tirage au hasard selon le niveau
     * @param {number} [y] - hauteur de départ (par défaut : juste au-dessus de l'écran)
     */
    function createItem(kind, y = -12) {
        if (!kind) {
            const dice = Math.random(); // nombre entre 0 et 1
            const bugChance = Math.min(
                RULES.maxBugChance,
                RULES.baseBugChance + level * RULES.bugChancePerLevel,
            );
            if (dice < RULES.ghostChance) kind = "ghost";
            else if (dice < RULES.ghostChance + bugChance) kind = "bug";
            else kind = "star";
        }
        return {
            kind,
            x: randomBetween(18, WIDTH - 18), // position horizontale au hasard
            y,
            speed: randomBetween(55, 100) * (1 + 0.15 * (level - 1)), // vitesse : +15 % par niveau
            angle: Math.random() * 6, // angle de départ (rotation / ondulation)
        };
    }

    /* ---------------------------------------------------------------------------------------------
     3. Affichage des textes (score, vies, écran de départ / de fin)
     --------------------------------------------------------------------------------------------- */

    /** Met à jour le score, les vies et le niveau affichés au-dessus du jeu. */
    function updateHud() {
        scoreElement.textContent = score;
        livesElement.textContent = mode === "demo" ? "" : "♥".repeat(lives); // un cœur par vie
        livesElement.setAttribute("aria-label", t("Vies : ", "Lives: ") + lives);
        levelElement.textContent = t("NIVEAU ", "LEVEL ") + level;
    }

    /** Met à jour l'écran de départ, de pause ou de fin (affiché par-dessus le jeu). */
    function updateOverlay() {
        overlay.hidden = mode === "playing" && !paused; // caché uniquement pendant une partie en cours
        const isOver = mode === "over";

        overlayTitle.textContent = paused
            ? t("Pause", "Paused")
            : isOver
              ? t("Partie terminée !", "Game over!")
              : t("Attrape les étoiles, évite les bugs !", "Catch the stars, dodge the bugs!");

        overlaySub.textContent = isOver
            ? t(`Score : ${score} · Record : ${bestScore}`, `Score: ${score} · Best: ${bestScore}`)
            : paused
              ? ""
              : t(
                    "Étoile +10 · Bug −1 vie · Fantôme vert +1 vie",
                    "Star +10 · Bug −1 life · Green ghost +1 life",
                );

        playButton.textContent = paused
            ? t("Reprendre", "Resume")
            : isOver
              ? t("Rejouer", "Play again")
              : t("Jouer", "Play");
        overlayHint.textContent = t(
            "Souris, doigt ou flèches ← →",
            "Mouse, finger or arrow keys ← →",
        );
        canvas.setAttribute(
            "aria-label",
            t(
                "Mini-jeu : attrape les étoiles, évite les bugs",
                "Mini-game: catch the stars, dodge the bugs",
            ),
        );
    }

    /** Quand on change de langue, on réécrit tous les textes. */
    document.addEventListener("langchange", () => {
        updateHud();
        updateOverlay();
    });

    /* ---------------------------------------------------------------------------------------------
     4. Commandes (bouton, souris, doigt, clavier)
     --------------------------------------------------------------------------------------------- */

    /** Bouton « Jouer » / « Rejouer » / « Reprendre ». */
    function start() {
        if (paused) {
            paused = false; // simple reprise après une pause
        } else {
            mode = "playing"; // nouvelle partie
            reset();
        }
        updateOverlay();
        canvas.focus({ preventScroll: true }); // le clavier agit sur le jeu, sans faire défiler la page
    }
    playButton.addEventListener("click", start);

    /** Convertit la position de la souris (en pixels de l'écran) en position dans le jeu. */
    function toGameX(event) {
        const box = canvas.getBoundingClientRect();
        return ((event.clientX - box.left) / box.width) * WIDTH;
    }
    canvas.addEventListener("pointermove", (event) => {
        if (mode === "playing") pointerX = toGameX(event);
    });
    canvas.addEventListener("pointerdown", (event) => {
        if (mode === "playing") pointerX = toGameX(event);
    });

    // Flèches du clavier : on note quelles flèches sont enfoncées (le vaisseau se déplace dans `update`).
    canvas.addEventListener("keydown", (event) => {
        if (mode !== "playing") return;
        if (event.key === "ArrowLeft") {
            keys.left = true;
            pointerX = null;
            event.preventDefault();
        }
        if (event.key === "ArrowRight") {
            keys.right = true;
            pointerX = null;
            event.preventDefault();
        }
    });
    canvas.addEventListener("keyup", (event) => {
        if (event.key === "ArrowLeft") keys.left = false;
        if (event.key === "ArrowRight") keys.right = false;
    });
    // Si le jeu perd le focus, on relâche les flèches (sinon le vaisseau continuerait tout seul).
    canvas.addEventListener("blur", () => {
        keys.left = keys.right = false;
    });

    /* ---------------------------------------------------------------------------------------------
     5. Règles du jeu
     --------------------------------------------------------------------------------------------- */

    /** Ajoute un petit texte qui monte et s'efface (« +10 », « −1 »…). */
    function addPopup(x, y, text, color, life = 1) {
        popups.push({ x, y, text, color, life });
    }

    /** Le vaisseau a attrapé un objet : on applique l'effet. */
    function onCatch(item) {
        if (item.kind === "star") {
            score += RULES.pointsPerStar;
            addPopup(item.x, item.y, "+10", COLORS.star);
            // Niveau suivant tous les 100 points.
            if (score >= level * RULES.pointsPerLevel) {
                level++;
                addPopup(WIDTH / 2, HEIGHT / 2, t("NIVEAU ", "LEVEL ") + level, COLORS.ship, 1.4);
            }
        }
        if (item.kind === "bug" && mode === "playing") {
            lives--;
            shakeTime = 0.35; // l'écran tremble un instant
            addPopup(item.x, item.y, "−1", COLORS.bug);
            melina.setGhostMood("surprised", 1); // les petits fantômes de Melina sursautent
        }
        if (item.kind === "ghost") {
            lives = Math.min(RULES.maxLives, lives + 1); // une vie de plus, jusqu'à 5
            addPopup(item.x, item.y, "+1 ♥", COLORS.ghost);
        }
        updateHud();

        // Plus de vie : fin de partie, et on retient le meilleur score.
        if (lives <= 0 && mode === "playing") {
            mode = "over";
            if (score > bestScore) {
                bestScore = score;
                writeStorage("bestScore", bestScore);
            }
            updateOverlay();
        }
    }

    /**
     * Fait avancer le jeu.
     * @param {number} dt - temps écoulé depuis l'image précédente, en secondes
     */
    function update(dt) {
        elapsed += dt;

        // 1) Déplacement du vaisseau selon le mode.
        if (mode === "demo") {
            // Pilote automatique : il va vers l'objet inoffensif le plus bas (le plus proche d'être attrapé).
            const harmless = items.filter((item) => item.kind !== "bug");
            const nearest = harmless.reduce(
                (best, item) => (!best || item.y > best.y ? item : best),
                null,
            );
            if (nearest) ship.x += (nearest.x - ship.x) * Math.min(1, dt * SHIP.demoFollow);
        } else if (mode === "playing") {
            if (keys.left) ship.x -= SHIP.keyboardSpeed * dt;
            if (keys.right) ship.x += SHIP.keyboardSpeed * dt;
            // Souris ou doigt : le vaisseau « glisse » vers la position visée.
            if (pointerX !== null)
                ship.x += (pointerX - ship.x) * Math.min(1, dt * SHIP.pointerFollow);
        }
        ship.x = Math.max(SHIP.minX, Math.min(SHIP.maxX, ship.x)); // on reste dans l'écran

        // 2) Nouvel objet de temps en temps (de plus en plus souvent avec le niveau).
        if (mode !== "over") {
            spawnTimer -= dt;
            if (spawnTimer <= 0) {
                items.push(createItem());
                spawnTimer = Math.max(0.28, 0.85 - level * 0.07) * randomBetween(0.7, 1.3);
            }
        }

        // 3) Les objets tombent et tournent.
        items.forEach((item) => {
            item.y += item.speed * dt;
            item.angle += dt * 3;
        });

        // 4) On garde les objets qui ne sont ni attrapés ni sortis de l'écran.
        items = items.filter((item) => {
            const atShipHeight = item.y > SHIP_Y - 14 && item.y < SHIP_Y + 10;
            const closeEnough = Math.abs(item.x - ship.x) < SHIP.catchRadius;
            if (mode !== "over" && atShipHeight && closeEnough) {
                // En démonstration, le pilote automatique ne « subit » pas les bugs.
                if (mode === "playing" || item.kind !== "bug") onCatch(item);
                return false; // attrapé : il disparaît
            }
            return item.y < HEIGHT + 14; // gardé tant qu'il n'est pas sorti par le bas
        });

        // 5) Petits textes : ils montent et s'effacent.
        popups.forEach((popup) => {
            popup.y -= 30 * dt;
            popup.life -= dt;
        });
        popups = popups.filter((popup) => popup.life > 0);

        shakeTime = Math.max(0, shakeTime - dt);
    }

    /* ---------------------------------------------------------------------------------------------
     6. Dessin
     --------------------------------------------------------------------------------------------- */

    /** Dessine une image du jeu. */
    function draw() {
        ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0); // coordonnées du jeu, agrandies pour l'écran
        ctx.clearRect(0, 0, WIDTH, HEIGHT);

        // Secousse : on décale tout le dessin au hasard, de moins en moins.
        if (shakeTime > 0)
            ctx.translate(
                (Math.random() - 0.5) * 8 * shakeTime,
                (Math.random() - 0.5) * 8 * shakeTime,
            );

        // Étoiles lointaines du fond : 30 petits points qui défilent lentement vers le bas.
        ctx.fillStyle = "rgba(255,255,255,.08)";
        for (let i = 0; i < 30; i++)
            ctx.fillRect((i * 97) % WIDTH, (i * 53 + elapsed * 18) % HEIGHT, 2, 2);

        // Les objets qui tombent.
        items.forEach((item) => {
            if (item.kind === "star") drawStar(ctx, item.x, item.y, 7, item.angle);
            else if (item.kind === "bug") drawBug(ctx, item.x, item.y, item.angle);
            else drawGhost(ctx, item.x, item.y, item.angle);
        });

        drawShip(ctx, ship.x, mode === "playing");

        // Les petits textes (« +10 »…), de plus en plus transparents.
        ctx.font = "600 13px " + getComputedStyle(document.body).fontFamily;
        ctx.textAlign = "center";
        popups.forEach((popup) => {
            ctx.globalAlpha = Math.min(1, popup.life * 1.5);
            ctx.fillStyle = popup.color;
            ctx.fillText(popup.text, popup.x, popup.y);
        });
        ctx.globalAlpha = 1; // on remet l'opacité normale
    }

    /* ---------------------------------------------------------------------------------------------
     7. Démarrage, pause automatique et boucle d'animation
     --------------------------------------------------------------------------------------------- */
    reset();
    updateOverlay();
    draw(); // première image, avant même le début de l'animation

    /** Met la partie en pause si elle est en cours. */
    function pauseIfPlaying() {
        if (mode === "playing" && !paused) {
            paused = true;
            updateOverlay();
        }
    }

    // Pause automatique quand le jeu sort de l'écran...
    if ("IntersectionObserver" in window) {
        new IntersectionObserver((entries) => {
            onScreen = entries[0].isIntersecting;
            if (!onScreen) pauseIfPlaying();
        }).observe(canvas);
    }
    // ...ou quand on change d'onglet.
    document.addEventListener("visibilitychange", () => {
        if (document.hidden) pauseIfPlaying();
    });

    const reducedMotion = prefersReducedMotion();
    let lastTime = performance.now();

    /** Boucle d'animation : appelée environ 60 fois par seconde par le navigateur. */
    function loop(now) {
        const dt = Math.min(0.05, (now - lastTime) / 1000); // temps écoulé en secondes (plafonné à 0,05 s)
        lastTime = now;
        // On n'anime que si le jeu est visible, pas en pause, et (si le visiteur veut moins d'animations) pas en démonstration.
        const shouldRun =
            onScreen && !document.hidden && !paused && !(reducedMotion && mode === "demo");
        if (shouldRun) {
            update(dt);
            draw();
        }
        requestAnimationFrame(loop); // on programme l'image suivante
    }
    requestAnimationFrame(loop);
}
