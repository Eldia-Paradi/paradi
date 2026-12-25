// Petit serveur local, sans dépendance.
// Le port reste 8000 : les données de la carte sont liées à l'adresse http://localhost:8000.
import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { readdir, stat } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { adresseLocale, servirDonnees } from "./donnees.mjs";

const ROOT = fileURLToPath(new URL(".", import.meta.url));
const PORT = 8000;
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".ico": "image/x-icon",
  ".woff2": "font/woff2", ".wasm": "application/wasm",
};

// `racine` : dossier servi, remplacé par un dossier temporaire dans les tests
export const creerServeur = (racine = ROOT) => createServer(async (req, res) => {
  const fail = (code) => { res.writeHead(code, { "Content-Type": "text/plain; charset=utf-8" }); res.end(String(code)); };
  try {
    if (!adresseLocale(req)) return fail(403);
    const path = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    let file = resolve(racine, "." + path);
    if (file !== resolve(racine) && !file.startsWith(resolve(racine) + sep)) return fail(403);
    if (path.split(/[\\/]/).some((part) => part.startsWith("."))) return fail(404); // .git, .env…
    if (/^\/sites\/[\w-]+\/data\/[\w-]+\.json$/.test(path)) return await servirDonnees(req, res, file);
    let info = await stat(file);
    if (info.isDirectory()) {
      if (!path.endsWith("/")) { res.writeHead(301, { Location: path + "/" }); return res.end(); }
      file = join(file, "index.html");
      info = await stat(file);
    }
    res.writeHead(200, {
      "Content-Type": TYPES[extname(file).toLowerCase()] ?? "application/octet-stream",
      "Content-Length": info.size,
      "Cache-Control": "no-cache",
    });
    if (req.method === "HEAD") return res.end();
    createReadStream(file).on("error", () => res.destroy()).pipe(res);
  } catch (e) {
    if (res.headersSent) return res.destroy();
    fail(e.code === "ENOENT" ? 404 : e instanceof URIError ? 400 : 500);
  }
});
export const server = creerServeur();

// Lancé directement (npm start), et pas importé par les tests
if (import.meta.main !== false) {
  server.on("error", (e) => {
    console.error(e.code === "EADDRINUSE"
      ? `Le port ${PORT} est déjà utilisé. Ferme l'autre serveur (l'ancienne carte ?) puis relance.`
      : e.message);
    process.exit(1);
  });

  for (const dir of await readdir(join(ROOT, "sites")).catch(() => [])) {
    if (!(await readdir(join(ROOT, "sites", dir))).length) {
      console.warn(`sites/${dir} est vide : lance « git submodule update --init ».`);
    }
  }
  server.listen(PORT, "localhost", () => console.log(`Site ouvert sur http://localhost:${PORT}`));
}
