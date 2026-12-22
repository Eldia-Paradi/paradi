import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright-core";
import { ajouterMesures } from "./outils.mjs";
import { server } from "../server.mjs";

const sites = JSON.parse(await readFile(new URL("../sites.json", import.meta.url), "utf8"));
let navigateur, adresse;
before(async () => {
  server.listen(0, "localhost");
  await once(server, "listening");
  adresse = `http://localhost:${server.address().port}/`;
  navigateur = await chromium.launch({ channel: "chrome" });
});
after(async () => { await navigateur?.close(); server.closeAllConnections(); server.close(); });

async function avecAccueil(essai) {
  const page = await navigateur.newPage();
  page.setDefaultTimeout(15_000);
  const erreurs = [];
  page.on("pageerror", (e) => erreurs.push(e.message));
  await page.coverage.startJSCoverage();
  await page.goto(adresse);
  await page.locator(".card").first().waitFor();
  await essai(page);
  assert.deepEqual(erreurs, []);
  await ajouterMesures(await page.coverage.stopJSCoverage());
  await page.close();
}

test("l'accueil montre une vignette par site", () => avecAccueil(async (page) => {
  assert.deepEqual(await page.locator(".card span").allTextContents(), sites.map((s) => s.title));
}));

for (const site of sites) {
  test(`${site.id} s'ouvre depuis l'accueil, puis on revient`, () => avecAccueil(async (page) => {
    const image = await page.request.get(adresse + site.image);
    assert.ok(image.ok(), `image manquante : ${site.image}`);
    await page.locator(`.card[href="#${site.id}"]`).click();
    await page.locator("#loader.done").waitFor({ state: "attached" });
    assert.equal(await page.title(), site.title);
    assert.ok(await page.locator("#home").isHidden());
    await page.locator("nav a").click();
    await page.locator("#home").waitFor();
    assert.equal(await page.locator("iframe").count(), 0);
  }));
}

test("un site absent affiche une explication", () => avecAccueil(async (page) => {
  await page.route("**/sites/**", (route) => route.fulfill({ status: 404 }));
  await page.locator(".card").first().click();
  await page.getByText("Impossible de charger").waitFor();
}));
