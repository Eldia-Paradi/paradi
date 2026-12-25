// Mesure de la couverture, côté navigateur et côté Node, réunie dans un seul rapport.
import { readFile } from "node:fs/promises";
import { Session } from "node:inspector/promises";
import { fileURLToPath } from "node:url";
import MCR from "monocart-coverage-reports";
import options from "./couverture.config.mjs";

export const ajouterMesures = (mesures) => MCR(options).add(mesures);

// À appeler avant les tests ; la fonction rendue enregistre les mesures de server.mjs et donnees.mjs.
export async function mesurerServeur() {
  const session = new Session();
  session.connect();
  await session.post("Profiler.enable");
  await session.post("Profiler.startPreciseCoverage", { callCount: true, detailed: true });
  return async () => {
    const { result } = await session.post("Profiler.takePreciseCoverage");
    const serveur = result.filter((m) => /\/(server|donnees)\.mjs$/.test(m.url));
    for (const m of serveur) m.source = await readFile(fileURLToPath(m.url), "utf8");
    session.disconnect();
    await ajouterMesures(serveur);
  };
}
