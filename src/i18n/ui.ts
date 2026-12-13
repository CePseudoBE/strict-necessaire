type Status = "ok" | "no";

const fr = {
  meta: {
    title: "Le Strict Nécessaire · Outils IA sur mesure pour PME, Bruxelles",
    description:
      "Studio IA à deux, à Bruxelles. On construit des outils qui font à votre place le travail long, répétitif et vérifiable. Quand un tableur suffit, on vous le dit.",
    locale: "fr_BE",
    ogImageAlt:
      "Bureau en bois vu du dessus : pile de procès-verbaux surlignés, tampon, encreur violet et surligneur jaune.",
    city: "Bruxelles",
  },
  skipLink: "Aller au contenu",
  nav: {
    label: "Navigation principale",
    refus: "Nos principes",
    artemis: "Artemis",
    duo: "Qui sommes-nous",
    contact: "Nous écrire",
    switchLabel: "English version",
    switchText: "EN",
  },
  hero: {
    title: "L'IA, mais seulement là où il en faut.",
    lead: "On construit pour les PME des outils qui font le travail long, répétitif et vérifiable. Quand un tableur suffit, on vous le dit, et on ne vous vend pas d'IA.",
    cta: "Décrire ma tâche",
    ctaArtemis: "Voir Artemis",
    benchLabel:
      "Exemple fictif : une demande de prix pour un bloc-porte, vérifiée exigence par exigence",
    fictional: "Exemple fictif",
    subjectLabel: "Objet :",
    subject: "Résidence du Vieux-Moulin, 14 blocs-portes",
    fromLabel: "De :",
    from: "bureau d'études",
    greeting: "Bonjour, pour ce chantier, il nous faudrait :",
    requirements: [
      {
        text: "résistance au feu EI1 30",
        verdict: "Couvert, ATG 9114 § 7.1",
        status: "ok" as Status,
      },
      {
        text: "vantail de 1030 × 2315 mm",
        verdict: "Couvert, ATG 9114 § 4.1",
        status: "ok" as Status,
      },
      {
        text: "oculus vitré 400 × 600 mm",
        verdict: "Question au spécialiste",
        status: "no" as Status,
      },
      {
        text: "ferme-porte encastré",
        verdict: "Hors PV choisis",
        status: "no" as Status,
      },
      {
        text: "finition stratifiée chêne",
        verdict: "Sans incidence",
        status: "ok" as Status,
      },
    ],
    stamp: "Analysé · 1 question · 1 hors PV",
    replay: "Rejouer la vérification",
    foot: [
      { title: "Bloc-porte type A", text: "Élévation, face couloir" },
      { title: "EI1 30", text: "Classement demandé" },
      { title: "Vérifié par Artemis", text: "Relu par votre spécialiste" },
    ],
  },
  refus: {
    label: "Nos principes",
    title: "Trois projets qu'on refusera de vous vendre.",
    instead: "À la place :",
    items: [
      {
        title: "Un chatbot sur votre site",
        why: "Vos clients veulent une réponse, pas une conversation.",
        instead:
          "un outil interne qui aide votre équipe à répondre plus vite et plus juste.",
      },
      {
        title: "Une IA qui décide seule",
        why: "Dans un métier technique, quelqu'un signe et en répond.",
        instead:
          "un dossier préparé, des questions posées à votre spécialiste, et le dernier mot pour lui.",
      },
      {
        title: "De l'IA pour faire moderne",
        why: "Si une règle métier, un formulaire ou un script suffit, l'IA n'apporte que du coût.",
        instead:
          "la solution la plus simple qui marche. Elle coûte moins cher, et elle ne devine pas.",
      },
    ],
  },
  artemis: {
    label: "Ce qu'on a construit",
    title:
      "Artemis vérifie vos demandes de portes coupe-feu dans vos PV, puis prépare le bordereau.",
    intro:
      "Pour chaque porte demandée, il faut retrouver dans les procès-verbaux (PV, ATG) ce que vous avez le droit de vendre, puis remplir le bordereau article par article. Artemis fait ce travail de lecture. Votre spécialiste relit et décide.",
    steps: [
      {
        title: "Le mail arrive",
        text: "Vous collez le message du client, tel qu'il est. Pas de formulaire à remplir.",
        alt: "Enveloppe kraft ouverte sur un bureau en bois.",
      },
      {
        title: "Les pièces jointes",
        text: "Plans, métrés, cahier des charges, bordereau du client : PDF, Word, Excel ou photos.",
        alt: "Plans d'architecte attachés par un trombone.",
      },
      {
        title: "Vos PV",
        text: "Vous cochez les procès-verbaux à comparer, dans votre propre bibliothèque.",
        alt: "Classeurs rouges, l'un sorti du rang.",
      },
      {
        title: "Quelques questions",
        text: "L'IA lit tout, puis pose à votre spécialiste les quelques questions qu'elle ne peut pas trancher seule.",
        alt: "Notes adhésives jaunes et un stylo rouge.",
      },
      {
        title: "Le rapport",
        text: "Un verdict par porte, avec le paragraphe et la page du PV. L'outil revérifie lui-même chaque page citée.",
        alt: "Chemise kraft marquée d'un tampon rouge.",
      },
      {
        title: "Le bordereau",
        text: "L'équipement de chaque porte, article par article, dans un fichier Excel prêt à relire.",
        alt: "Bordereau imprimé rempli de croix, une ligne surlignée, et un stylo.",
      },
    ],
    timeLabel: "Le temps gagné",
    minutes: "min",
    timeLead: "pour analyser un vrai dossier de 62 portes et 52 pages.",
    timeNote: "Le même travail, à la main : une journée, parfois plusieurs.",
    withArtemis: "Avec Artemis",
    byHand: "À la main",
    byHandValue: "des heures",
  },
  demo: {
    label: "La démo",
    title: "L'outil, du mail du client au bordereau, en 1 min 37.",
    videoLabel: "Vidéo de démonstration d'Artemis, sans son.",
    video: "/artemis-demo.mp4",
    poster: "/artemis-demo.jpg",
    caption: "Sans son. Exemple fictif : chantier, PV et produits inventés.",
    viewpointLabel: "Choisir votre point de vue",
    viewpoints: [
      {
        id: "dir",
        label: "Vous dirigez",
        args: [
          {
            title: "Plus d'offres envoyées",
            text: "Faute de temps, une partie des demandes n'est jamais chiffrée. Avec la vérification préparée, vous en traitez davantage.",
          },
          {
            title: "Vos experts récupèrent des heures",
            text: "Le temps de vos profils les plus chers passe de la lecture de PV à la décision et à la relation client.",
          },
          {
            title: "Une réponse défendable",
            text: "Chaque conclusion renvoie au PV qui la justifie. On sait pourquoi on a dit oui ou non.",
          },
        ],
      },
      {
        id: "met",
        label: "Vous traitez les demandes",
        args: [
          {
            title: "Fini la relecture ligne par ligne",
            text: "L'outil repère les exigences dans le mail et les pièces, et les compare aux PV choisis.",
          },
          {
            title: "On ne vous demande que l'essentiel",
            text: "Quelques questions courtes, sur les points où votre jugement compte vraiment.",
          },
          {
            title: "Le rapport et le bordereau sont prêts",
            text: "Vous relisez et corrigez au lieu de partir d'une page blanche.",
          },
        ],
      },
    ],
    dataTitle: "Vos documents",
    data: "Vos fichiers restent stockés chez vous. Seul le contenu à analyser est envoyé au modèle d'IA, et il ne sert pas à entraîner des modèles.",
  },
  duo: {
    label: "Qui sommes-nous",
    title: "Deux ingénieurs. Vous parlez directement à ceux qui codent.",
    intro: "Pas de commercial entre nous et vous, pas de sous-traitance.",
    people: [
      {
        role: "Backend et infrastructure",
        name: "Axel Hoffmann",
        bio: "Ingénieur backend. Rust et TypeScript en production, hébergement et sécurité compris. Il fait en sorte que l'outil tourne, tienne la charge et que vos fichiers restent chez vous.",
      },
      {
        role: "Intelligence artificielle",
        name: "Ilias Ibishev",
        bio: "Ingénieur informatique, spécialisé en intelligence artificielle. Il conçoit la partie IA de nos outils et la garde là où elle est vraiment utile.",
      },
    ],
    howLabel: "Comment on travaille",
    how: [
      {
        title: "On vient voir",
        text: "Une visite pour comprendre la tâche, sur vos vrais documents.",
      },
      {
        title: "Un premier outil",
        text: "Construit sur un de vos cas réels, pas sur une maquette.",
      },
      {
        title: "Vous jugez sur pièces",
        text: "Vous gardez l'outil si le temps gagné se voit.",
      },
    ],
  },
  contact: {
    label: "Contact",
    title: "Envoyez-nous la tâche que personne ne veut faire.",
    text: "Décrivez-la en trois lignes. On vous dit si l'IA peut aider, et sinon ce qu'on ferait à la place.",
    writeTo: "Écrire à",
    by: "Par",
    where: "Où",
    copy: "Copier l'adresse",
    copied: "Adresse copiée",
    selected: "Adresse sélectionnée",
  },
  footer: "Le Strict Nécessaire, Bruxelles",
  legal: {
    link: "Mentions légales et confidentialité",
    title: "Mentions légales et confidentialité",
    editorTitle: "Qui édite ce site",
    editor:
      "Ce site est édité par Axel Hoffmann et Ilias Ibishev, à Bruxelles. Il n'y a pas encore de société.",
    contactLabel: "Contact :",
    privacyTitle: "Vos données sur ce site",
    privacy:
      "Ce site ne dépose aucun cookie et ne contient ni formulaire ni outil de mesure d'audience. Si vous nous écrivez, votre message sert uniquement à vous répondre.",
    documentsTitle: "Vos documents dans Artemis",
    documents:
      "Vos fichiers restent stockés chez vous. Seul le contenu à analyser est envoyé au modèle d'IA, et il ne sert pas à entraîner des modèles.",
    back: "Retour à l'accueil",
  },
  notFound: {
    title: "Page introuvable",
    text: "Cette page n'existe pas, ou plus.",
    back: "Retour à l'accueil",
  },
};

const en: typeof fr = {
  meta: {
    title: "Le Strict Nécessaire · Custom AI tools for SMEs, Brussels",
    description:
      "A two-person AI studio in Brussels. We build tools that do the long, repetitive, verifiable work for you. When a spreadsheet will do, we tell you.",
    locale: "en_GB",
    ogImageAlt:
      "Wooden desk seen from above: a stack of highlighted reports, a rubber stamp, a purple ink pad and a yellow highlighter.",
    city: "Brussels",
  },
  skipLink: "Skip to content",
  nav: {
    label: "Main navigation",
    refus: "Our principles",
    artemis: "Artemis",
    duo: "Who we are",
    contact: "Write to us",
    switchLabel: "Version française",
    switchText: "FR",
  },
  hero: {
    title: "AI, but only where it's needed.",
    lead: "We build tools for SMEs that do the long, repetitive, verifiable work. When a spreadsheet will do, we tell you, and we don't sell you AI.",
    cta: "Describe my task",
    ctaArtemis: "See Artemis",
    benchLabel:
      "Fictional example: a price request for a door set, checked requirement by requirement",
    fictional: "Fictional example",
    subjectLabel: "Subject:",
    subject: "Vieux-Moulin residence, 14 door sets",
    fromLabel: "From:",
    from: "design office",
    greeting: "Hello, for this site we would need:",
    requirements: [
      {
        text: "fire resistance EI1 30",
        verdict: "Covered, ATG 9114 § 7.1",
        status: "ok",
      },
      {
        text: "1030 × 2315 mm door leaf",
        verdict: "Covered, ATG 9114 § 4.1",
        status: "ok",
      },
      {
        text: "400 × 600 mm vision panel",
        verdict: "Question for the specialist",
        status: "no",
      },
      {
        text: "concealed door closer",
        verdict: "Outside the chosen PVs",
        status: "no",
      },
      { text: "oak laminate finish", verdict: "No impact", status: "ok" },
    ],
    stamp: "Checked · 1 question · 1 outside PVs",
    replay: "Replay the check",
    foot: [
      { title: "Door set type A", text: "Elevation, corridor side" },
      { title: "EI1 30", text: "Rating requested" },
      { title: "Checked by Artemis", text: "Reviewed by your specialist" },
    ],
  },
  refus: {
    label: "Our principles",
    title: "Three projects we'll refuse to sell you.",
    instead: "Instead:",
    items: [
      {
        title: "A chatbot on your website",
        why: "Your customers want an answer, not a conversation.",
        instead:
          "an internal tool that helps your team answer faster and more accurately.",
      },
      {
        title: "An AI that decides alone",
        why: "In a technical trade, someone signs and answers for it.",
        instead:
          "a prepared file, questions put to your specialist, and the final word for them.",
      },
      {
        title: "AI to look modern",
        why: "If a business rule, a form or a script will do, AI only adds cost.",
        instead:
          "the simplest solution that works. It costs less, and it doesn't guess.",
      },
    ],
  },
  artemis: {
    label: "What we built",
    title:
      "Artemis checks your fire-door requests against your PVs, then prepares the schedule.",
    intro:
      "For every door requested, you have to find in the technical approvals (PVs, ATG) what you are allowed to sell, then fill in the schedule item by item. Artemis does that reading. Your specialist reviews and decides.",
    steps: [
      {
        title: "The email arrives",
        text: "You paste the client's message as it is. No form to fill in.",
        alt: "Open kraft envelope on a wooden desk.",
      },
      {
        title: "The attachments",
        text: "Plans, quantities, specification, the client's schedule: PDF, Word, Excel or photos.",
        alt: "Architect's plans held by a paper clip.",
      },
      {
        title: "Your PVs",
        text: "You tick the technical approvals to compare against, in your own library.",
        alt: "Red binders, one pulled out of line.",
      },
      {
        title: "A few questions",
        text: "The AI reads everything, then asks your specialist the few questions it cannot settle alone.",
        alt: "Yellow sticky notes and a red pen.",
      },
      {
        title: "The report",
        text: "One verdict per door, with the paragraph and page of the PV. The tool re-checks every cited page itself.",
        alt: "Kraft folder marked with a red stamp.",
      },
      {
        title: "The schedule",
        text: "Each door's hardware, item by item, in an Excel file ready to review.",
        alt: "Printed schedule full of crosses, one row highlighted, and a pen.",
      },
    ],
    timeLabel: "Time saved",
    minutes: "min",
    timeLead: "to analyse a real file of 62 doors and 52 pages.",
    timeNote: "The same work by hand: a day, sometimes several.",
    withArtemis: "With Artemis",
    byHand: "By hand",
    byHandValue: "hours",
  },
  demo: {
    label: "The demo",
    title: "The tool, from the client's email to the schedule, in 1 min 37.",
    videoLabel: "Artemis demo video, no sound.",
    video: "/artemis-demo-en.mp4",
    poster: "/artemis-demo-en.jpg",
    caption: "No sound. Fictional example: site, PVs and products are made up.",
    viewpointLabel: "Choose your point of view",
    viewpoints: [
      {
        id: "dir",
        label: "You run the company",
        args: [
          {
            title: "More quotes sent",
            text: "For lack of time, some requests are never priced. With the check prepared, you handle more of them.",
          },
          {
            title: "Your experts get hours back",
            text: "Your most expensive people spend their time on decisions and clients, not on reading PVs.",
          },
          {
            title: "An answer you can defend",
            text: "Every conclusion points to the PV that supports it. You know why you said yes or no.",
          },
        ],
      },
      {
        id: "met",
        label: "You handle the requests",
        args: [
          {
            title: "No more line-by-line reading",
            text: "The tool finds the requirements in the email and attachments, and compares them with the chosen PVs.",
          },
          {
            title: "Only the essentials are asked",
            text: "A few short questions, on the points where your judgement really matters.",
          },
          {
            title: "The report and schedule are ready",
            text: "You review and correct instead of starting from a blank page.",
          },
        ],
      },
    ],
    dataTitle: "Your documents",
    data: "Your files stay stored on your side. Only the content to be analysed is sent to the AI model, and it isn't used to train models.",
  },
  duo: {
    label: "Who we are",
    title: "Two engineers. You talk directly to the people who write the code.",
    intro: "No salesperson between us and you, no subcontracting.",
    people: [
      {
        role: "Backend and infrastructure",
        name: "Axel Hoffmann",
        bio: "Backend engineer. Rust and TypeScript in production, hosting and security included. He makes sure the tool runs, holds the load and that your files stay with you.",
      },
      {
        role: "Artificial intelligence",
        name: "Ilias Ibishev",
        bio: "Computer engineer, specialised in artificial intelligence. He designs the AI part of our tools and keeps it where it is really useful.",
      },
    ],
    howLabel: "How we work",
    how: [
      {
        title: "We come and see",
        text: "A visit to understand the task, on your real documents.",
      },
      {
        title: "A first tool",
        text: "Built on one of your real cases, not on a mock-up.",
      },
      {
        title: "You judge the results",
        text: "You keep the tool if the time saved shows.",
      },
    ],
  },
  contact: {
    label: "Contact",
    title: "Send us the task nobody wants to do.",
    text: "Describe it in three lines. We'll tell you whether AI can help, and if not, what we would do instead.",
    writeTo: "Write to",
    by: "By",
    where: "Where",
    copy: "Copy the address",
    copied: "Address copied",
    selected: "Address selected",
  },
  footer: "Le Strict Nécessaire, Brussels",
  legal: {
    link: "Legal notice and privacy",
    title: "Legal notice and privacy",
    editorTitle: "Who publishes this site",
    editor:
      "This site is published by Axel Hoffmann and Ilias Ibishev, in Brussels. There is no company yet.",
    contactLabel: "Contact:",
    privacyTitle: "Your data on this site",
    privacy:
      "This site sets no cookies and has no forms or audience measurement. If you write to us, your message is only used to reply to you.",
    documentsTitle: "Your documents in Artemis",
    documents:
      "Your files stay stored on your side. Only the content to be analysed is sent to the AI model, and it isn't used to train models.",
    back: "Back to the home page",
  },
  notFound: {
    title: "Page not found",
    text: "This page doesn't exist, or no longer does.",
    back: "Back to the home page",
  },
};

export const ui = { fr, en };
export type Locale = keyof typeof ui;

export function translations(locale: string | undefined) {
  return ui[locale === "en" ? "en" : "fr"];
}
