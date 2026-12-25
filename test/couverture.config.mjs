// Couverture du serveur et de l'accueil (chaque site mesure la sienne dans son dépôt).
export default {
  name: "Couverture de Paradi",
  outputDir: "coverage",
  reports: ["v8", "console-details"],
  entryFilter: (entree) => /\/(server\.mjs|donnees\.mjs|main\.js)$/.test(entree.url),
};
