/**
 * translations.js : tous les textes anglais du site.
 *
 * Comment ça marche :
 *  - dans index.html, un élément écrit en français porte data-i="une.clé" ;
 *  - quand le visiteur clique sur « EN », js/i18n.js remplace son contenu par la valeur de cette clé ;
 *  - quand il revient en français, le texte d'origine (celui du HTML) est remis.
 *
 * Pour ajouter une traduction : écrire le texte en français dans le HTML,
 * lui donner un data-i="nouvelle.clé", puis ajouter la ligne ici.
 * (Le HTML est autorisé dans les valeurs, par exemple <strong>…</strong>.)
 */
export const EN = {
    // ----- Lien d'accessibilité -----
    skip: "Skip to content",

    // ----- Barre de navigation -----
    "nav.label": "Main navigation",
    "nav.about": "About",
    "nav.skills": "Skills",
    "nav.projects": "Projects",
    "nav.background": "Background",
    "nav.contact": "Contact me",

    // ----- Boutons du menu -----
    "theme.label": "Switch theme",
    "burger.label": "Menu",

    // ----- Photo de profil -----
    "photo.alt": "Photo of Mattéo Delacourt",

    // ----- Accueil -----
    "hero.badge": "Available for an internship, May 31 – June 25, 2027",
    "hero.h1": "Mattéo Delacourt,<br>aspiring <em>developer</em>.",
    "hero.lead":
        "Student in a <strong>BTS SIO, software development track (SLAM)</strong>. I built video games during my internships and I'm creating <strong>Melin'AI</strong>, a desktop AI assistant with an animated 2D avatar.",
    "hero.projects": "See my projects",
    "hero.contact": "Contact me",

    // ----- Scène de Melina -----
    "stage.label": "Melina, the animated avatar of the Melin'AI project",
    "stage.bubble": "Hi! I'm Melina.",
    "stage.hint": "Click on Melina to make her react",

    // ----- Carte de code -----
    "code.label": "Introduction written as code",
    "tech.line": "// languages: HTML · CSS · Java · C# · learning: Git, local AI",

    // ----- Section « À propos » -----
    "about.code":
        '<span class="k">public class</span> Matteo : Developer\n{\n    Education = <span class="s">"BTS SIO · SLAM track"</span>;\n    Languages = [<span class="s">"HTML"</span>, <span class="s">"CSS"</span>, <span class="s">"Java"</span>, <span class="s">"C#"</span>];\n    Project   = <span class="s">"Melin\'AI"</span>;\n\n    <span class="c">// Currently learning: Git, local AI</span>\n}',
    "about.h2": "About",
    "about.p1":
        "I'm studying for a <strong>BTS SIO</strong>, a two-year French IT degree, and I specialise in software development through the <strong>SLAM</strong> track (software solutions and business applications).",
    "about.p2":
        "I started by doing: during my internships at MD Consulting, I built <strong>Flash video games</strong> used in-house and discovered web development. Today I'm working on an ambitious personal project, <strong>Melin'AI</strong>, an AI assistant for Windows.",
    "about.p3":
        "I like learning by building, solving technical problems and seeing my projects through.",

    // ----- Fiche d'infos -----
    "facts.edu": "Education",
    "facts.edu.v": "BTS SIO · SLAM",
    "facts.looking": "Looking for",
    "facts.looking.v": "Web or software dev internship",
    "facts.avail": "Availability",
    "facts.avail.v": "May 31 – June 25, 2027",
    "facts.exp": "Experience",
    "facts.exp.v": "Internships 2022–2024",
    "facts.lang": "Languages",
    "facts.lang.v": "French, English",

    // ----- Section « Compétences » -----
    "skills.h2": "Skills",
    "skills.html": "Web page structure",
    "skills.css": "Layout and design",
    "skills.java": "Object-oriented programming",
    "skills.cs": "Unity and apps",
    "skills.d1": "<b>Web development</b>",
    "skills.d2": "<b>Video games</b> · Flash, Unity",
    "skills.d3": "<b>2D art</b>",
    "skills.d4": "<b>Prototyping</b>",
    "skills.d5": "<b>Tools</b> · VS Code, Unity, Ollama",
    "skills.learn": "Currently learning",
    "skills.ai": "Local AI (Ollama)",

    // ----- Section « Projets » -----
    "projects.h2": "Projects",

    // ----- Projet Melin'AI -----
    "p1.pill": "In progress",
    "p.personal": "Personal project",
    "p1.text":
        "A desktop AI assistant with an animated 2D avatar that lives on your screen. Melina comes in two forms, ghost and legged: she walks, sits, dances and reacts to what you do. Next step: give her a voice with a local AI.",
    "p1.s1": "Complete 2D avatar: two forms, expressions, poses and gestures",
    "p1.s2": "Animated desktop app for Mac, written in Swift",
    "p1.s3": "Windows version, built with Electron (in progress)",
    "p1.s4": "Local AI integration with Ollama",
    "p1.meter": "2 of 4 steps",
    "p1.cap": "2 of 4 steps",
    "p1.t1": "2D art",
    "p1.demo": "Try the demo",

    // ----- Projet jeux Flash -----
    "p2.pill": "Done",
    "p2.meta": "Internship · MD Consulting · 2022–2024",
    "p2.h3": "Flash video games",
    "p2.text":
        "During my internships, I built Flash video games used in-house by the company. I learned to make a game from start to finish: gameplay, graphics, testing and fixes.",
    "p2.hint":
        "Want to try? Play the mini-game, coded in JavaScript in the same spirit as my internship games.",
    "p2.t3": "Testing",

    // ----- Projet portfolio -----
    "p3.pill": "Version 2",
    "p3.h3": "This portfolio",
    "p3.text":
        "A handmade site, no framework: French and English, light and dark themes, a contact form, a mini-game, and an animated Melina in a canvas. It grows with my projects.",
    "p3.code": "View the code",

    // ----- Section « Parcours » -----
    "path.h2": "Background",
    "path.now": "In progress",
    "path.1.h": "BTS SIO, SLAM track",
    "path.1.p": "Application development, databases, programming.",
    "path.2.when": "Summer 2026",
    "path.2.h": "Shellfish farm worker, seasonal job",
    "path.2.p": "Teamwork, rigour and following instructions.",
    "path.3.h": "Internships at MD Consulting",
    "path.3.p": "Built Flash video games and discovered web development.",
    "path.4.when": "Diploma",
    "path.4.h": "Vocational baccalaureate",
    "path.4.p": "Passed with honours.",

    // ----- Section contact -----
    "contact.h2": "Looking for a motivated intern?",
    "contact.p":
        "I'm available for a web or software development internship. Write to me, I reply quickly.",

    // ----- Encadré des disponibilités -----
    "dispo.h3": "My availability",
    "dispo.dates": "Dates",
    "dispo.dates.v": "May 31 → June 25, 2027",
    "dispo.len": "Length",
    "dispo.len.v": "4 weeks",
    "dispo.place": "Location",
    "dispo.place.v": "Amiens or remote",

    // ----- Section contact -----
    "contact.copy": "Copy",
    "contact.cv": "Download my CV (PDF, in French)",

    // ----- Formulaire -----
    "form.h3": "Send a message",
    "form.name": "Name",
    "form.name.ph": "Your name or company",
    "form.email.ph": "you@company.com",
    "form.msg.ph": "Hi Mattéo, we offer an internship…",
    "form.send": "Send",

    // ----- Pied de page -----
    "foot.tag": "BTS SIO student, SLAM track · Amiens",
    "foot.top": "Back to top",
    "foot.made": "handmade with HTML, CSS and JS",

    // ----- Chat Melin'AI -----
    "mai.panel": "Chat with Melin'AI",
    "mai.title": 'Melin\'AI <span class="demo">DEMO</span>',
    "mai.sub": "Mattéo's assistant",
    "mai.close": "Close",
    "mai.ph": "Ask a question…",
    "mai.q": "Your question",
    "mai.send": "Send",
    "mai.note":
        "Demo: pre-written answers. The real Melin'AI will run locally on Windows with Ollama.",
    "mai.teaser": "Hi, I'm Melin'AI! Any questions about Mattéo?",
    "mai.hide": "Hide",
    "mai.open": "Open Melin'AI",
};
