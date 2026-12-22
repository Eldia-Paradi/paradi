// Chaque site est chargé seulement quand on l'ouvre (#id), et déchargé au retour à l'accueil.
const $ = (id) => document.getElementById(id);
const sites = await fetch("sites.json").then((r) => r.json());

for (const site of sites) {
  const card = document.createElement("a");
  card.className = "card";
  card.href = "#" + site.id;
  const image = document.createElement("img");
  image.src = site.image;
  image.alt = "";
  const kanji = document.createElement("b");
  kanji.lang = "ja";
  kanji.textContent = site.kanji;
  kanji.setAttribute("aria-hidden", "true");
  const title = document.createElement("span");
  title.textContent = site.title;
  card.append(image, kanji, title);
  $("grid").append(card);
}

let frame = null;

async function show() {
  frame?.remove();
  frame = null;
  const site = sites.find((s) => s.id === location.hash.slice(1));
  $("home").hidden = !!site;
  $("viewer").hidden = !site;
  document.title = site ? site.title : "Paradi";
  if (!site) return;

  $("site-title").textContent = site.title;
  $("loader-image").src = site.image;
  $("loader-text").textContent = `Chargement de ${site.title}…`;
  $("loader").className = "";

  const current = document.createElement("iframe");
  frame = current;
  const found = await fetch(site.path, { method: "HEAD" }).then((r) => r.ok, () => false);
  if (frame !== current) return; // on est déjà reparti ailleurs
  if (!found) {
    $("loader").className = "failed";
    $("loader-text").textContent = `Impossible de charger ${site.title}. Lance « git submodule update --init » puis recharge la page.`;
    return;
  }
  current.title = site.title;
  current.src = site.path;
  current.addEventListener("load", () => {
    if (frame !== current) return;
    $("loader").className = "done";
    current.focus();
  });
  $("stage").append(current);
}

addEventListener("hashchange", show);
show();
