export const locales = {
  fr: {
    path: "/",
    legal: "/mentions-legales/",
    title: "Artemis · Vos portes coupe-feu, vérifiées une par une",
    description:
      "Artemis lit le cahier des charges, compare chaque porte coupe-feu aux PV et prépare le bordereau. Vos deviseurs relisent et décident.",
    ogLocale: "fr_BE",
    ogImageAlt:
      "Une porte coupe-feu fermée au milieu de flammes faites de points, avec sa barre antipanique orange.",
    city: "Bruxelles",
  },
  en: {
    path: "/en/",
    legal: "/en/legal/",
    title: "Artemis · Your fire doors, checked one by one",
    description:
      "Artemis reads the specification, compares every fire door with the approvals and prepares the schedule. Your estimators review and decide.",
    ogLocale: "en_GB",
    ogImageAlt:
      "A closed fire door among flames made of points, with its orange panic bar.",
    city: "Brussels",
  },
};

export type Locale = keyof typeof locales;
