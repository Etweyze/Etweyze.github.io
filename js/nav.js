/**
 * nav.js : tout ce qui concerne la barre de navigation.
 *   1. le menu déroulant sur téléphone (bouton à 3 traits),
 *   2. le soulignement du lien de la section affichée (« scrollspy »),
 *   3. la barre de progression de lecture sous le menu.
 */

/** Menu mobile : ouvrir et fermer. */
function initMobileMenu() {
    const nav = document.getElementById("nav");
    const burger = document.getElementById("burger");

    // Ferme le menu et prévient les lecteurs d'écran qu'il est fermé.
    const closeMenu = () => {
        nav.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
    };

    // Un clic sur le bouton ouvre ou ferme (classList.toggle renvoie true si la classe a été ajoutée).
    burger.addEventListener("click", () => {
        const isOpen = nav.classList.toggle("open");
        burger.setAttribute("aria-expanded", isOpen);
    });

    // Cliquer sur un lien du menu le referme (on a atteint sa destination).
    document
        .querySelectorAll("#links a")
        .forEach((link) => link.addEventListener("click", closeMenu));

    // La touche Échap ferme le menu.
    addEventListener("keydown", (event) => {
        if (event.key === "Escape") closeMenu();
    });

    // Cliquer ailleurs sur la page ferme aussi le menu.
    document.addEventListener("click", (event) => {
        if (nav.classList.contains("open") && !nav.contains(event.target)) closeMenu();
    });

    // Si l'écran devient large (rotation d'un téléphone), le menu mobile n'a plus de sens : on le ferme.
    matchMedia("(min-width: 821px)").addEventListener?.("change", closeMenu);
}

/** Scrollspy : le lien de la section visible à l'écran reçoit aria-current="true" (le CSS le souligne). */
function initScrollSpy() {
    if (!("IntersectionObserver" in window)) return; // très vieux navigateur : on laisse tomber

    const links = [...document.querySelectorAll('#links a[href^="#"]')];

    // L'observateur nous prévient quand une section entre dans la « zone de lecture » :
    // la bande au milieu de l'écran (on ignore 40 % en haut et 55 % en bas).
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                links.forEach((link) => link.removeAttribute("aria-current")); // on retire l'ancien lien actif
                const active = links.find(
                    (link) => link.getAttribute("href") === "#" + entry.target.id,
                );
                if (active) active.setAttribute("aria-current", "true"); // et on marque le nouveau
            });
        },
        { rootMargin: "-40% 0px -55% 0px" },
    );

    // Les sections à surveiller (« top » est l'accueil : il n'a pas de lien, donc il efface juste le soulignement).
    ["top", "a-propos", "competences", "projets", "parcours", "contact"].forEach((id) => {
        const section = document.getElementById(id);
        if (section) observer.observe(section);
    });
}

/** Barre de progression : sa largeur suit l'avancement du défilement. */
function initProgressBar() {
    const bar = document.getElementById("progress");
    let waiting = false; // vrai quand une mise à jour est déjà prévue (évite de recalculer trop souvent)

    const update = () => {
        waiting = false;
        // Hauteur totale que l'on peut faire défiler = hauteur de la page - hauteur de l'écran.
        const scrollable = document.documentElement.scrollHeight - innerHeight;
        // Avancement entre 0 (haut) et 1 (bas) ; le CSS en fait une largeur grâce à la variable --p.
        const progress = scrollable > 0 ? Math.min(1, scrollY / scrollable) : 0;
        bar.style.setProperty("--p", progress);
    };

    // À chaque défilement on demande une mise à jour, au plus une par image affichée.
    addEventListener(
        "scroll",
        () => {
            if (!waiting) {
                waiting = true;
                requestAnimationFrame(update);
            }
        },
        { passive: true }, // promet au navigateur qu'on ne bloque pas le défilement
    );

    update(); // état de départ
}

/** Démarre toute la navigation. */
export function initNav() {
    initMobileMenu();
    initScrollSpy();
    initProgressBar();
}
