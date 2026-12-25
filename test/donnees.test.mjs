import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { mkdir, mkdtemp, readFile, rm } from "node:fs/promises";
import { request } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { mesurerServeur } from "./outils.mjs";
import { creerServeur } from "../server.mjs";

const finir = await mesurerServeur();
let racine, serveur, hote;
before(async () => {
  racine = await mkdtemp(join(tmpdir(), "paradi-")); // jamais les vraies données
  await mkdir(join(racine, "sites", "essai"), { recursive: true });
  serveur = creerServeur(racine).listen(0, "localhost");
  await once(serveur, "listening");
  hote = `localhost:${serveur.address().port}`;
});
after(async () => { serveur.closeAllConnections(); serveur.close(); await rm(racine, { recursive: true }); await finir(); });

const LISTE = "/sites/essai/data/liste.json";
const demander = (path, method = "GET", headers = {}, corps) => new Promise((ok, ko) => {
  request({ port: serveur.address().port, host: "localhost", path, method, headers }, async (res) => {
    let texte = "";
    for await (const bout of res) texte += bout;
    ok({ code: res.statusCode, etag: res.headers.etag, texte });
  }).on("error", ko).end(corps);
});
const envoyer = (corps, entetes, path = LISTE) => demander(path, "PUT", { origin: `http://${hote}`, ...entetes }, corps);

test("enregistre les données d'un site et garde la version précédente", async () => {
  assert.equal((await demander(LISTE)).code, 404);
  const { code, etag } = await envoyer('{"n":1}', { "if-none-match": "*" });
  assert.equal(code, 204);
  assert.equal((await envoyer('{"n":2}', { "if-match": etag })).code, 204);
  assert.equal((await demander(LISTE)).texte, '{"n":2}');
  assert.equal(await readFile(join(racine, LISTE + ".bak"), "utf8"), '{"n":1}');
  assert.equal((await envoyer('{"n":3}', { "if-match": etag })).code, 412, "version dépassée");
  assert.equal((await envoyer('{"n":3}')).code, 412, "sans version");
  assert.equal((await envoyer('{"n":3}', { "if-none-match": "*" })).code, 412, "création d'un fichier qui existe");
  assert.equal((await demander(LISTE)).texte, '{"n":2}');
});

test("deux envois en même temps : un seul passe", async () => {
  const { etag } = await demander(LISTE);
  const reponses = await Promise.all([4, 5].map((n) => envoyer(`{"n":${n}}`, { "if-match": etag })));
  assert.deepEqual(reponses.map((r) => r.code).sort(), [204, 412]);
});

test("refuse les autres sites web, un contenu invalide ou trop gros", async () => {
  assert.equal((await envoyer("{}", { origin: "https://ailleurs.test" })).code, 403);
  assert.equal((await demander(LISTE, "GET", { host: "ailleurs.test" })).code, 403);
  assert.equal((await demander(LISTE, "DELETE")).code, 405);
  assert.equal((await envoyer("{")).code, 400);
  assert.equal((await envoyer("1".repeat(10_000_001))).code, 413);
});

test("n'écrit que dans data/ d'un site existant", async () => {
  assert.equal((await envoyer("{}", { "if-none-match": "*" }, "/sites/absent/data/liste.json")).code, 404);
  await envoyer("{}", { "if-none-match": "*" }, "/sites/essai/index.json");
  await envoyer("{}", { "if-none-match": "*" }, "/sites/essai/data/..%2findex.json");
  await assert.rejects(readFile(join(racine, "sites/essai/index.json")));
});
