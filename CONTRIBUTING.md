# Règles de travail

Les mêmes pour `paradi` et pour chaque site.

## Un changement, de bout en bout

1. Partir de `main` à jour, sur une nouvelle branche : `git switch main`, `git pull`, puis `git switch -c feat/recherche-ville`.
2. Faire des commits courts, qui disent chacun une seule chose.
3. Lancer `npm test`, puis pousser la branche et ouvrir une PR. Sa description suit le modèle que GitHub préremplit.
4. Fusionner quand les tests sont verts. La PR devient un seul commit sur `main` et sa branche est supprimée.

`main` est protégée : on ne peut pas y pousser directement.

## Noms

Les branches et les commits commencent par le type de changement :

| Type | Pour |
|---|---|
| `feat` | une nouveauté visible |
| `fix` | une correction |
| `docs` | le README ou la documentation |
| `test`, `refactor`, `perf`, `style` | le code, sans changement visible |
| `chore`, `ci` | l'entretien, les dépendances, l'automatisation |

Exemples : branche `fix/zoom-mobile`, commit `fix: corrige le zoom sur mobile`.

Le titre d'une PR commence par le projet visé entre crochets, puis dit clairement ce que ça fait : `[Shingeki] Corriger le zoom sur mobile`. Il est vérifié automatiquement, et devient le nom du commit sur `main`. La description reste courte.

## Ce que GitHub fait tout seul

- **Tests** à chaque envoi sur une PR, avec une couverture minimale (`SEUIL` dans `test/couverture.mjs`).
- **Review par Claude** à l'ouverture de la PR. Pour en redemander une, ajouter le label `review`. Elle conseille, elle ne bloque pas la fusion.
  Chacune de ses remarques porte un tag de couleur : Bloquant et Important sont à corriger avant de fusionner, Mineur et Suggestion sont au choix. La review et son format sont communs à tous les sites : pour les changer, modifier `.github/workflows/review-partagee.yml` ou `.github/review_template.md` dans `paradi` seulement.
- **Dépendances** : une PR groupée par mois si besoin.
- **Secrets** : GitHub refuse un envoi qui contient une clé reconnue.

### Activer la review

Elle utilise l'abonnement Claude, sans clé API payante.

Le jeton s'enregistre une seule fois, pour toute l'organisation `Eldia-Paradi` :

1. `claude setup-token` crée un jeton, valable un an.
2. `gh auth refresh -s admin:org`, puis `gh secret set CLAUDE_CODE_OAUTH_TOKEN --org Eldia-Paradi --visibility all`.

`paradi` et `shingeki` ont aussi leur propre secret, prioritaire sur celui de l'organisation : au renouvellement, le supprimer avec `gh secret delete CLAUDE_CODE_OAUTH_TOKEN --repo Eldia-Paradi/<dépôt>`.

Sans ce jeton, la review est simplement ignorée. Il ne doit jamais être écrit dans un fichier.

## Données personnelles

Les dépôts sont publics. Tout le dossier `data/` est ignoré par Git, sauf `data/exemple.json`, qui montre le format avec de fausses données. Les tests échouent si un autre fichier de `data/` est ajouté.

## README

Il dit à quoi sert le projet, comment le lancer, où sont les données et comment le code est organisé. Il change dans la même PR que le code.

## Créer un nouveau site

1. Créer le dépôt public `Eldia-Paradi/<nom>` et y copier le contenu de `modele/`, y compris les fichiers cachés.
2. Remplir le README, puis ajouter un `package.json` avec un script `test` (celui de `shingeki` sert d'exemple, avec son dossier `test/`).
   Lancer `npm install` et committer aussi `package-lock.json` : les tests sur GitHub en ont besoin.
3. Lancer `node scripts/regler-github.mjs <nom>` depuis `paradi`.
4. L'intégrer à l'accueil : voir « Ajouter un site » dans le [README](README.md).
