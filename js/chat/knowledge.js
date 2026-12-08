/**
 * chat/knowledge.js : ce que Melin'AI sait dire (questions, mots-clés, réponses).
 *
 * C'est une DÉMO : les réponses sont écrites à l'avance. Le programme cherche des mots-clés
 * dans la question tapée par le visiteur et répond avec le texte le plus adapté.
 *
 * Chaque entrée de FAQ contient :
 *   id        : nom interne
 *   question  : texte du bouton, en français et en anglais (sans « question » = pas de bouton, simple conversation)
 *   keywords  : mots repérés dans ce que tape le visiteur (écrits sans accents, en minuscules)
 *   answers   : une ou plusieurs réponses {fr, en} ; s'il y en a plusieurs, une est tirée au hasard
 *   mood      : humeur des petits fantômes quand Melina répond ('happy', 'shy', 'surprised', 'laugh')
 *   gesture   : geste de Melina pendant la réponse (facultatif : 'wave', 'hop', 'tilt', 'dance')
 *   spin      : vrai = les petits fantômes font un tour sur eux-mêmes (facultatif)
 *   wholeWord : vrai = les mots-clés doivent être des mots entiers (évite que « yo » soit trouvé dans « you ») (facultatif)
 */
export const FAQ = [
    // ----- Questions proposées sous forme de boutons -----
    {
        id: "who",
        question: { fr: "Qui est Mattéo ?", en: "Who is Mattéo?" },
        keywords: ["qui est", "matteo", "presente", "who is", "about him"],
        mood: "happy",
        answers: [
            {
                fr: "Mattéo est étudiant en BTS SIO, option SLAM. Il a développé des jeux vidéo Flash pendant ses stages et il me construit, moi, Melin'AI !",
                en: "Mattéo is a student in a BTS SIO, software development track. He built Flash video games during his internships and he's building me, Melin'AI!",
            },
        ],
    },
    {
        id: "languages",
        question: { fr: "Quels langages ?", en: "Which languages?" },
        keywords: [
            "langage",
            "code",
            "java",
            "html",
            "css",
            "c#",
            "competence",
            "sait faire",
            "skill",
            "language",
            "programming",
        ],
        mood: "happy",
        answers: [
            {
                fr: "Il code en HTML, CSS, Java et C#. Il utilise VS Code et Unity, et il expérimente l'IA locale avec Ollama.",
                en: "He codes in HTML, CSS, Java and C#. He uses VS Code and Unity, and he's experimenting with local AI using Ollama.",
            },
        ],
    },
    {
        id: "looking",
        question: { fr: "Il cherche quoi ?", en: "What is he looking for?" },
        keywords: [
            "stage",
            "cherche",
            "recherche",
            "dispo",
            "quand",
            "date",
            "alternance",
            "emploi",
            "internship",
            "looking",
            "available",
            "when",
            "job",
        ],
        mood: "happy",
        answers: [
            {
                fr: "Un stage en développement web ou logiciel de 4 semaines, du 31 mai au 25 juin 2027, à Amiens ou à distance. Il apprend vite en pratiquant et il a hâte de travailler sur de vrais projets.",
                en: "A 4-week web or software development internship, from May 31 to June 25, 2027, in Amiens or remote. He learns fast by doing and can't wait to work on real projects.",
            },
        ],
    },
    {
        id: "why",
        question: { fr: "Pourquoi le prendre ?", en: "Why hire him?" },
        keywords: ["pourquoi", "embaucher", "recruter", "prendre", "why", "hire", "recruit"],
        mood: "shy",
        answers: [
            {
                fr: "Il a déjà livré des jeux utilisés en entreprise, il apprend vite, et il mène un projet perso ambitieux : moi ! Et entre nous, il ne lâche jamais un bug.",
                en: "He has already shipped games used by a company, he learns fast, and he's running an ambitious personal project: me! And between us, he never gives up on a bug.",
            },
        ],
    },
    {
        id: "melina",
        question: { fr: "C'est quoi Melin'AI ?", en: "What is Melin'AI?" },
        keywords: [
            "melin",
            "assistante",
            "assistant",
            "avatar",
            "tu es qui",
            "who are you",
            "qui es-tu",
            "qui es tu",
        ],
        mood: "happy",
        answers: [
            {
                fr: "Je suis une assistante IA de bureau avec un avatar 2D animé. Mattéo m'a dessinée en deux formes, fantôme et avec des jambes, et il m'a appris à marcher, m'asseoir et danser dans une appli de bureau. Bientôt, une vraie IA locale (Ollama) me donnera la parole.",
                en: "I'm a desktop AI assistant with an animated 2D avatar. Mattéo drew me in two forms, ghost and legged, and taught me to walk, sit and dance in a desktop app. Soon a real local AI (Ollama) will give me a voice.",
            },
        ],
    },
    {
        id: "contact",
        question: { fr: "Le contacter", en: "Contact him" },
        keywords: ["contact", "mail", "joindre", "ecrire", "github", "reach", "write"],
        mood: "happy",
        answers: [
            {
                fr: "Le plus simple : le formulaire en bas de la page, ou un e-mail à delacourtmatteopro@gmail.com. Son GitHub : github.com/Etweyze.",
                en: "The easiest way: the form at the bottom of the page, or an email to delacourtmatteopro@gmail.com. His GitHub: github.com/Etweyze.",
            },
        ],
    },

    // ----- Autres questions (« Surprends-moi » en choisit une au hasard) -----
    {
        id: "experience",
        question: { fr: "Ses expériences ?", en: "His experience?" },
        keywords: ["experience", "md consulting", "flash", "travail", "worked", "work"],
        mood: "happy",
        answers: [
            {
                fr: "De 2022 à 2024, il a fait des stages chez MD Consulting. Il y a développé des jeux vidéo Flash utilisés en interne et découvert le développement web.",
                en: "From 2022 to 2024 he did internships at MD Consulting. He built Flash video games used in-house and discovered web development.",
            },
        ],
    },
    {
        id: "strengths",
        question: { fr: "Ses qualités ?", en: "His strengths?" },
        keywords: [
            "qualite",
            "atout",
            "force",
            "caractere",
            "strength",
            "quality",
            "qualities",
            "personality",
        ],
        mood: "shy",
        answers: [
            {
                fr: "Esprit d'équipe, motivation, autonomie, curiosité et capacité d'adaptation. Son job d'été en conchyliculture l'a aussi rendu très rigoureux.",
                en: "Team spirit, motivation, autonomy, curiosity and adaptability. His summer job on a shellfish farm also made him very rigorous.",
            },
        ],
    },
    {
        id: "projects",
        question: { fr: "Ses projets ?", en: "His projects?" },
        keywords: ["projet", "realisation", "portfolio", "project"],
        mood: "happy",
        answers: [
            {
                fr: "Moi, Melin'AI, son projet principal ; les jeux vidéo Flash faits en stage ; et ce portfolio, codé à la main en français et en anglais. D'autres arrivent sur son GitHub !",
                en: "Me, Melin'AI, his main project; the Flash video games from his internships; and this portfolio, handmade in French and English. More are coming to his GitHub!",
            },
        ],
    },
    {
        id: "english",
        question: { fr: "Il parle anglais ?", en: "Does he speak English?" },
        keywords: ["anglais", "english", "speak"],
        mood: "happy",
        answers: [
            {
                fr: "Oui ! D'ailleurs, ce site existe aussi en anglais : essaie le bouton EN en haut de la page.",
                en: "Yes! This site is also available in French: try the FR button at the top of the page.",
            },
        ],
    },
    {
        id: "creation",
        question: { fr: "Comment tu as été créée ?", en: "How were you made?" },
        keywords: [
            "cree",
            "creation",
            "dessine",
            "comment tu",
            "made",
            "built",
            "how were you",
            "draw",
        ],
        mood: "happy",
        answers: [
            {
                fr: "Mattéo m'a dessinée pièce par pièce : corps, jambes, cheveux, visage, halo et petits fantômes. Puis il m'anime avec du code JavaScript, dans une appli de bureau. Bientôt, une IA locale me donnera vraiment la parole.",
                en: "Mattéo drew me piece by piece: body, legs, hair, face, halo and little ghosts. Then he animates me with JavaScript code, in a desktop app. Soon a local AI will truly let me talk.",
            },
        ],
    },
    {
        id: "joke",
        question: { fr: "Une blague ?", en: "Tell me a joke" },
        keywords: ["blague", "drole", "rigol", "joke", "funny", "laugh"],
        mood: "laugh",
        gesture: "hop",
        answers: [
            {
                fr: "Pourquoi les fantômes sont de mauvais menteurs ? Parce qu'on voit à travers !",
                en: "Why are ghosts bad liars? Because you can see right through them!",
            },
            {
                fr: "Il y a 10 sortes de personnes : celles qui comprennent le binaire et les autres.",
                en: "There are 10 kinds of people: those who understand binary and those who don't.",
            },
            {
                fr: "Mattéo m'a demandé de corriger un bug. Je lui ai répondu : ce n'est pas un bug, c'est une fonctionnalité fantôme.",
                en: "Mattéo asked me to fix a bug. I told him: it's not a bug, it's a ghost feature.",
            },
        ],
    },

    // ----- Petite conversation (sans bouton) -----
    {
        id: "hello",
        keywords: ["bonjour", "salut", "coucou", "hello", "hey", "bonsoir", "yo"],
        wholeWord: true,
        mood: "happy",
        gesture: "wave",
        answers: [
            {
                fr: "Salut ! Ravie de te voir ici. Qu'est-ce que tu veux savoir sur Mattéo ?",
                en: "Hi! Nice to see you here. What would you like to know about Mattéo?",
            },
        ],
    },
    {
        id: "thanks",
        keywords: ["merci", "thanks", "thank you", "thx"],
        mood: "shy",
        gesture: "tilt",
        answers: [
            {
                fr: "Avec plaisir ! Et si tu as un stage à proposer, Mattéo sera ravi d'en parler.",
                en: "You're welcome! And if you have an internship to offer, Mattéo would love to talk.",
            },
        ],
    },
    {
        id: "howare",
        keywords: ["ca va", "comment vas", "how are you", "how's it going"],
        mood: "happy",
        answers: [
            {
                fr: "Super, merci ! Je suis bien debout sur le site de Mattéo. Et toi ?",
                en: "Great, thanks! I'm standing right here on Mattéo's site. And you?",
            },
        ],
    },
    {
        id: "ghosts",
        keywords: ["fantome", "ghost", "petits", "boo"],
        mood: "surprised",
        spin: true,
        answers: [
            {
                fr: "Ce sont mes amis fantômes ! Ils clignent des yeux, changent d'humeur et font parfois un tour sur eux-mêmes. Regarde !",
                en: "Those are my ghost friends! They blink, change moods and sometimes spin around. Look!",
            },
        ],
    },
    {
        id: "dance",
        keywords: ["danse", "tourne", "dance", "spin"],
        mood: "laugh",
        spin: true,
        gesture: "dance",
        answers: [{ fr: "C'est parti, on danse !", en: "Here we go, let's dance!" }],
    },
    {
        id: "compliment",
        keywords: [
            "jolie",
            "belle",
            "mignonne",
            "cute",
            "pretty",
            "beautiful",
            "love you",
            "je t'aime",
            "bravo",
            "genial",
            "cool",
        ],
        mood: "shy",
        answers: [
            {
                fr: "Oh, merci… Je le dirai à Mattéo, c'est lui qui m'a dessinée !",
                en: "Oh, thank you… I'll tell Mattéo, he's the one who drew me!",
            },
        ],
    },
];

/** Nombre de questions affichées sous forme de boutons (les premières de la liste). */
export const BUTTON_COUNT = 6;

/** Questions parmi lesquelles le bouton « Surprends-moi » choisit au hasard (par id). */
export const SURPRISE_IDS = ["strengths", "creation", "joke", "english", "projects", "experience"];

/** Réponses quand rien n'est reconnu (on les alterne). */
export const FALLBACKS = [
    {
        fr: "Je suis encore une démo, je ne connais que quelques réponses. Essaie une des questions proposées !",
        en: "I'm still a demo and only know a few answers. Try one of the suggested questions!",
    },
    {
        fr: "Hmm, ça, je ne sais pas encore. Demande-moi plutôt ses compétences ou ses projets !",
        en: "Hmm, I don't know that one yet. Ask me about his skills or projects instead!",
    },
    {
        fr: "Bonne question ! Mattéo y répondra mieux que moi : écris-lui avec le formulaire de contact.",
        en: "Good question! Mattéo will answer better than me: write to him using the contact form.",
    },
];

/** Premier message de Melina quand on ouvre le chat. */
export const GREETING = {
    fr: "Salut ! Je suis Melin'AI, l'assistante que Mattéo est en train de créer. Pose-moi une question sur lui !",
    en: "Hi! I'm Melin'AI, the assistant Mattéo is building. Ask me anything about him!",
};
