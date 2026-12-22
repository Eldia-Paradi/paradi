# Paradi (パラディ)

Mon site personnel : un accueil qui ouvre plusieurs sites indépendants. Chaque site a son propre dépôt GitHub,
intégré ici comme submodule Git dans `sites/`.

## Les sites

Chaque site porte le nom japonais d'un titan primordial de SNK.

| Site | Titan | Sujet |
|---|---|---|
| [`shingeki`](https://github.com/SCHELL-dev/shingeki) | 進撃, l'Assaillant | Carte des voyages |

## Lancer en local

```
git clone --recurse-submodules https://github.com/SCHELL-dev/paradi.git
cd paradi
npm start
```

Puis ouvrir http://localhost:8000. Il faut Node.js, sans rien d'autre à installer.
Garde ce port : les données de la carte sont enregistrées dans le navigateur pour cette adresse.

## Mettre à jour les sites

- **Sur GitHub :** l'action « Mettre à jour les sites » récupère toutes les heures la dernière version de chaque site.
  On peut aussi la lancer à la main dans l'onglet Actions.
- **En local :** `npm run maj`.

## Ajouter un site

1. `git submodule add -b main https://github.com/SCHELL-dev/<repo>.git sites/<nom>`
2. Ajouter une image dans `covers/`.
3. Ajouter une entrée dans `sites.json` (`id`, `title`, `kanji`, `image`, `path`).

## Données personnelles

Ce dépôt est public. Les données restent dans le navigateur ou dans un dossier `data/`, ignoré par Git.
