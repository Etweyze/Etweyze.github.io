/**
 * game/sprites.js : le dessin des personnages du jeu (étoile, bug, fantôme, vaisseau).
 *
 * Chaque fonction reçoit « ctx » : le crayon du canvas (ctx.beginPath(), ctx.fill()…),
 * et la position (x, y) où dessiner. Rien n'est stocké ici : on dessine, c'est tout.
 */
import { COLORS, SHIP, SHIP_Y } from "./config.js";

/**
 * Dessine une étoile à 5 branches.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x - centre horizontal
 * @param {number} y - centre vertical
 * @param {number} radius - rayon des pointes
 * @param {number} angle - rotation de l'étoile (radians)
 */
export function drawStar(ctx, x, y, radius, angle) {
    ctx.fillStyle = COLORS.star;
    ctx.beginPath();
    // 10 points : on alterne pointe (grand rayon) et creux (rayon à 45 %).
    for (let i = 0; i < 10; i++) {
        const r = i % 2 ? radius * 0.45 : radius;
        const a = angle + (i * Math.PI) / 5; // 10 points répartis sur le tour complet (2π / 10)
        ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
}

/**
 * Dessine un « bug » (un insecte rouge) dont les pattes bougent.
 * @param {number} wiggle - angle qui augmente avec le temps : fait remuer les pattes
 */
export function drawBug(ctx, x, y, wiggle) {
    ctx.strokeStyle = COLORS.bug;
    ctx.lineWidth = 1.5;

    // 3 paires de pattes : à gauche et à droite du corps, qui oscillent en sens inverse.
    for (let i = -1; i <= 1; i++) {
        const sway = Math.sin(wiggle * 2 + i) * 1.5;
        ctx.beginPath();
        ctx.moveTo(x - 6, y + i * 4);
        ctx.lineTo(x - 11, y + i * 5 + sway);
        ctx.moveTo(x + 6, y + i * 4);
        ctx.lineTo(x + 11, y + i * 5 - sway);
        ctx.stroke();
    }

    // Les deux antennes.
    ctx.beginPath();
    ctx.moveTo(x - 3, y - 7);
    ctx.lineTo(x - 6, y - 12);
    ctx.moveTo(x + 3, y - 7);
    ctx.lineTo(x + 6, y - 12);
    ctx.stroke();

    // Le corps (une ellipse) et la ligne au milieu du dos.
    ctx.fillStyle = COLORS.bug;
    ctx.beginPath();
    ctx.ellipse(x, y, 6.5, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = COLORS.bugShadow;
    ctx.beginPath();
    ctx.moveTo(x, y - 7);
    ctx.lineTo(x, y + 8);
    ctx.stroke();
}

/**
 * Dessine un petit fantôme vert (bonus de vie), dont le bas ondule.
 * @param {number} wiggle - angle qui augmente avec le temps
 */
export function drawGhost(ctx, x, y, wiggle) {
    ctx.fillStyle = COLORS.ghost;
    ctx.shadowColor = COLORS.ghost; // lueur verte autour du fantôme
    ctx.shadowBlur = 10;

    ctx.beginPath();
    ctx.arc(x, y - 2, 8, Math.PI, 0); // la tête : un demi-cercle
    ctx.lineTo(x + 8, y + 7); // le côté droit descend
    // Le bas : 4 petites vagues, qui ondulent avec le temps.
    for (let i = 0; i < 4; i++) {
        ctx.quadraticCurveTo(x + 6 - i * 4, y + 3 + Math.sin(wiggle + i) * 2, x + 4 - i * 4, y + 7);
    }
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0; // on coupe la lueur avant de dessiner les yeux

    ctx.fillStyle = COLORS.ghostEyes;
    ctx.fillRect(x - 4, y - 3, 2, 3); // œil gauche
    ctx.fillRect(x + 2, y - 3, 2, 3); // œil droit
}

/**
 * Dessine le vaisseau (une flèche), avec une flamme qui vacille pendant la partie.
 * @param {number} x - position horizontale
 * @param {boolean} showFlame - vrai pendant une partie
 */
export function drawShip(ctx, x, showFlame) {
    ctx.fillStyle = COLORS.ship;
    ctx.beginPath();
    ctx.moveTo(x, SHIP_Y - 12); // pointe en haut
    ctx.lineTo(x - SHIP.halfWidth, SHIP_Y + 10); // coin bas gauche
    ctx.lineTo(x, SHIP_Y + 5); // creux au milieu du bas
    ctx.lineTo(x + SHIP.halfWidth, SHIP_Y + 10); // coin bas droit
    ctx.closePath();
    ctx.fill();

    if (showFlame) {
        // Flamme : un petit rectangle dont la hauteur et la transparence changent au hasard à chaque image.
        ctx.fillStyle = `rgba(${COLORS.flame},${0.5 + Math.random() * 0.4})`;
        ctx.fillRect(x - 2, SHIP_Y + 6, 4, 4 + Math.random() * 4);
    }
}
