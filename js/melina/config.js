/**
 * melina/config.js : tous les réglages de Melina au même endroit.
 *
 * Les dimensions sont en pixels, dans le repère des images d'origine (961 x 1637 px).
 * Les images du site sont des versions réduites : le script les agrandit à la volée.
 */

/** Où se trouvent les fichiers de données (images encodées dans des fichiers JSON). */
export const ASSET_URLS = {
    core: "assets/melina/core.json", // corps, cheveux, visage, signe de la main : nécessaire pour afficher Melina
    ghosts: "assets/melina/ghosts.json", // les trois petits fantômes : chargés juste après
    extra: "assets/melina/extra.json", // poses debout (danse, mains sur les hanches…) : chargées quand le navigateur est au repos
};

/** Taille d'une image de Melina. */
export const FRAME = { width: 961, height: 1637 };

/** Marge de chaque côté de Melina, pour laisser la place aux petits fantômes. */
export const SIDE_PAD = 230;

/** Marge au-dessus de Melina, pour que son halo ne soit pas coupé quand elle saute. */
export const TOP_PAD = 100;

/** Taille de toute la scène (Melina + marges). */
export const SCENE = {
    width: FRAME.width + 2 * SIDE_PAD,
    height: FRAME.height + TOP_PAD,
};

/** Points de repère sur le corps de Melina quand elle est debout. */
export const BODY = {
    feet: { x: 480, y: 1590 }, // les pieds : le corps pivote et se balance autour de ce point
    split: 720, // ligne de coupe : en dessous le corps est fixe, au-dessus il bouge (respiration…)
    neck: { x: 480, y: 440 }, // le cou : la tête pivote autour de ce point
    breathPeriod: 3.6, // durée d'une respiration, en secondes
    swayPeriod: 5.2, // durée d'un déhanché d'un côté à l'autre, en secondes
};

/** Les pieds touchent le sol à cette hauteur (sert à remettre les poses à la bonne taille). */
export const GROUND = { x: 480, y: 1604 };

/**
 * Les gestes de Melina.
 *   duration : durée en secondes
 *   emotion  : expression du visage pendant le geste (facultatif)
 *   pose     : image de pose complète qui apparaît en fondu (facultatif)
 */
export const GESTURES = {
    tilt: { duration: 2.2, emotion: "happy" }, // penche la tête
    hop: { duration: 1.3, emotion: "happy" }, // petit saut
    stretch: { duration: 2.4, emotion: "eyes_closed" }, // s'étire
    sway: { duration: 3.0 }, // se balance
    wave: { duration: 2.8, emotion: "happy" }, // fait coucou
    proud: { duration: 3.4, pose: "pose_proud" }, // mains sur les hanches
    think: { duration: 3.6, pose: "pose_think" }, // réfléchit
    yawn: { duration: 3.4, pose: "pose_yawn" }, // bâille et s'étire
    dance: { duration: 4.6, pose: "pose_dance" }, // danse
};

/**
 * Les images de pose sont dessinées environ 9 % plus petites que la forme de base.
 * Pour que Melina ne « rétrécisse » pas quand elle prend une pose, on les agrandit
 * (valeurs mesurées en comparant chaque pose avec l'image de base) :
 *   scale = agrandissement, dx / dy = petit décalage horizontal / vertical.
 */
export const POSE_FIX = {
    pose_proud: { scale: 1.1, dx: 0, dy: 0 },
    pose_think: { scale: 1.08, dx: 0, dy: -12 },
    pose_yawn: { scale: 1.08, dx: 0, dy: -12 },
    pose_dance: { scale: 1.06, dx: -6, dy: -8 },
};

/** Les trois petits fantômes. */
export const GHOSTS = [
    // id : nom des images ; x / y : place d'origine ; height : taille ; bob : amplitude du flottement ;
    // period : durée d'un flottement ; tilt : balancement en degrés ; phase : décalage pour qu'ils ne bougent pas en même temps ;
    // spring : raideur du ressort qui les attire vers leur place (plus grand = plus réactif).
    {
        id: "green_halo",
        x: 150,
        y: 470,
        height: 200,
        bob: 16,
        period: 2.6,
        tilt: 5,
        phase: 0.0,
        spring: 4.2,
    },
    {
        id: "pink_cat",
        x: 1275,
        y: 520,
        height: 200,
        bob: 14,
        period: 3.1,
        tilt: 6,
        phase: 1.7,
        spring: 5.0,
    },
    {
        id: "big_green",
        x: 1240,
        y: 1260,
        height: 230,
        bob: 18,
        period: 2.9,
        tilt: 4,
        phase: 3.1,
        spring: 3.6,
    },
];

/** Hauteur de référence d'une image de fantôme (sert à calculer leur taille à l'écran). */
export const GHOST_REFERENCE_HEIGHT = 440;

/** Numéro de chaque humeur dans les noms d'images (green_halo_mood_2 = « happy »). */
export const GHOST_MOODS = {
    neutral: 0,
    blink: 1,
    happy: 2,
    surprised: 3,
    laugh: 4,
    sleepy: 5,
    wink: 6,
    shy: 7,
};

/** Humeurs que les fantômes prennent au hasard de temps en temps. */
export const GHOST_RANDOM_MOODS = ["happy", "surprised", "laugh", "wink", "shy"];

/** Ondulation du bas du fantôme (sa « queue »). */
export const GHOST_TAIL = {
    start: 0.52, // où commence la queue (0 = haut, 1 = bas du fantôme)
    amplitude: 0.13, // largeur du balancement
    period: 2.08, // durée d'une ondulation, en secondes
    lag: 3.2, // retard du bout de la queue sur le haut
};
