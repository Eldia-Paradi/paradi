# Paradi (パラディ)

Mon site personnel : un accueil qui ouvre plusieurs sites indépendants. Chaque site a son propre dépôt GitHub,
intégré ici comme submodule Git dans `sites/`.

## Les sites

Chaque site porte le nom japonais d'un titan primordial de SNK.

| Site | Titan | Sujet |
|---|---|---|
| [`shingeki`](https://github.com/Eldia-Paradi/shingeki) | 進撃, l'Assaillant | Carte des voyages |

## Lancer en local

```
git clone --recurse-submodules https://github.com/Eldia-Paradi/paradi.git
cd paradi
npm start
```

Puis ouvrir http://localhost:8000. Il faut Node.js 24 ou plus récent, sans rien d'autre à installer.
Garde ce port : les données de la carte sont enregistrées dans le navigateur pour cette adresse.

## Mettre à jour les sites

- **Sur GitHub :** l'action « Mettre à jour les sites » cherche toutes les heures la dernière version de chaque site.
  Si les tests passent, elle ouvre une PR et la fusionne. On peut aussi la lancer à la main dans l'onglet Actions.
- **En local :** `npm run maj`, depuis la branche `main`.

## Ajouter un site

1. `git submodule add -b main https://github.com/Eldia-Paradi/<repo>.git sites/<nom>`
2. Ajouter une image dans `covers/`.
3. Ajouter une entrée dans `sites.json` (`id`, `title`, `kanji`, `image`, `path`).
4. Ajouter une ligne au tableau ci-dessus.

Pour créer le dépôt du site lui-même : [règles de travail](CONTRIBUTING.md#créer-un-nouveau-site).

## Organisation du code

| Fichier | Rôle |
|---|---|
| `server.mjs` | petit serveur local, sans dépendance |
| `donnees.mjs` | enregistre les données des sites dans `sites/<nom>/data/` |
| `index.html`, `main.js`, `style.css` | l'accueil et l'écran de chargement |
| `sites.json`, `covers/` | la liste des sites et leurs images |
| `sites/` | un submodule Git par site |
| `modele/` | les fichiers de départ d'un nouveau site |
| `scripts/` | image de la carte, réglages GitHub d'un dépôt |
| `test/` | tests du serveur et de l'accueil |

## Tests

`npm install` une seule fois, puis `npm test`. Il faut Google Chrome. Le détail de la couverture est dans `coverage/index.html`.

## Travailler sur le projet

Branches, PR, review et données : voir les [règles de travail](CONTRIBUTING.md), communes à tous les sites.

## Données personnelles

Ce dépôt est public. Les données restent dans le navigateur ou dans un dossier `data/`, ignoré par Git.

Un site enregistre un fichier avec `PUT data/<nom>.json`. L'envoi cite la version qu'il remplace (`If-Match` avec l'`ETag` reçu, ou `If-None-Match: *` pour un nouveau fichier), sinon il est refusé. La limite est de 10 Mo. Le serveur garde la version précédente à côté (`.bak`) et refuse les demandes venues d'un autre site web.
