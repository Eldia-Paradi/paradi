import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { request } from "node:http";
import { once } from "node:events";
import { mesurerServeur } from "./outils.mjs";
import { server } from "../server.mjs";

const finir = await mesurerServeur();
before(async () => { server.listen(0, "localhost"); await once(server, "listening"); });
after(async () => { server.closeAllConnections(); server.close(); await finir(); });

// http.request envoie le chemin tel quel ; fetch simplifierait les « .. » avant l'envoi
const demander = (path, method = "GET") => new Promise((ok, ko) => {
  request({ port: server.address().port, host: "localhost", path, method }, async (res) => {
    let corps = "";
    for await (const bout of res) corps += bout;
    ok({ code: res.statusCode, entetes: res.headers, corps });
  }).on("error", ko).end();
});

test("sert l'accueil et les bons types de fichiers", async () => {
  const accueil = await demander("/");
  assert.equal(accueil.code, 200);
  assert.match(accueil.entetes["content-type"], /text\/html/);
  assert.match(accueil.corps, /<h1>Paradi<\/h1>/);
  assert.match((await demander("/main.js")).entetes["content-type"], /javascript/);
});

test("HEAD répond sans contenu, un dossier est redirigé", async () => {
  const tete = await demander("/index.html", "HEAD");
  assert.equal(tete.code, 200);
  assert.equal(tete.corps, "");
  const dossier = await demander("/sites/shingeki");
  assert.equal(dossier.code, 301);
  assert.equal(dossier.entetes.location, "/sites/shingeki/");
});

test("ne donne jamais accès aux fichiers cachés ou hors du projet", async () => {
  for (const chemin of ["/.git/config", "/.gitignore", "/%2egit/config", "/sites/shingeki/.git"]) {
    assert.equal((await demander(chemin)).code, 404, chemin);
  }
  for (const chemin of ["/..%2f..%2fWindows%2fwin.ini", "/..%5c..%5cWindows%5cwin.ini", "/../../etc/passwd"]) {
    assert.notEqual((await demander(chemin)).code, 200, chemin);
  }
});

test("adresse inconnue ou mal écrite", async () => {
  assert.equal((await demander("/rien.html")).code, 404);
  assert.equal((await demander("/%E0%A4%A")).code, 400);
});
