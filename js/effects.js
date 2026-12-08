/**
 * effects.js : deux effets visuels discrets.
 *   1. l'apparition en douceur des éléments quand on arrive dessus en défilant,
 *   2. le halo violet qui suit la souris sur certaines cartes.
 */

/** Apparition au défilement : les éléments .reveal sont invisibles au départ (voir css/base.css). */
export function initScrollReveal() {
    const items = [...document.querySelectorAll(".reveal")];

    // Petit décalage automatique entre éléments frères, pour qu'ils n'arrivent pas tous en même temps.
    items.forEach((item) => {
        if (item.style.getPropertyValue("--d")) return; // un délai est déjà écrit dans le HTML : on le garde
        const siblings = [...item.parentElement.children].filter((child) =>
            child.classList.contains("reveal"),
        );
        const position = siblings.indexOf(item); // 0 pour le premier, 1 pour le deuxième…
        if (position > 0) item.style.setProperty("--d", Math.min(position, 5) * 0.08 + "s"); // 0,08 s par rang, 0,4 s maximum
    });

    // Vieux navigateur sans IntersectionObserver : on affiche tout directement.
    if (!("IntersectionObserver" in window)) {
        document.documentElement.classList.add("reveal-all");
        return;
    }

    // L'observateur nous prévient quand un élément devient visible à l'écran.
    const observer = new IntersectionObserver(
        (entries, obs) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("in"); // le CSS fait alors apparaître l'élément
                obs.unobserve(entry.target); // une fois apparu, inutile de le surveiller encore
            });
        },
        { rootMargin: "0px 0px -2% 0px", threshold: 0 },
    );
    items.forEach((item) => observer.observe(item));
}

/** Halo qui suit la souris : on écrit la position de la souris dans deux variables CSS (--mx et --my). */
export function initCardGlow() {
    document.querySelectorAll(".glowable").forEach((card) => {
        card.addEventListener("pointermove", (event) => {
            const box = card.getBoundingClientRect(); // position et taille de la carte à l'écran
            // Position de la souris DANS la carte (et non dans la page).
            card.style.setProperty("--mx", event.clientX - box.left + "px");
            card.style.setProperty("--my", event.clientY - box.top + "px");
        });
    });
}
