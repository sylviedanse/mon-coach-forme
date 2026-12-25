# Mon Coach Forme

Une petite application en français, à installer sur l'écran d'accueil, pour prendre soin de soi en s'amusant.

**Tes données personnelles ne sont jamais ici.** Elles restent dans ton téléphone. Ce dépôt contient seulement le programme. N'y dépose jamais ton fichier de sauvegarde.

## Mettre en ligne

1. Sur GitHub, ouvre **Settings**, puis **Pages**.
2. Sous **Branch**, choisis la branche qui contient `index.html`, laisse `/ (root)`, puis **Save**.
3. Après une ou deux minutes, l'adresse s'affiche en haut de la page.

## Installer sur le téléphone

- **iPhone** : ouvrir l'adresse dans Safari, **Partager**, **Sur l'écran d'accueil**. À faire avant de remplir son profil.
- **Android** : ouvrir l'adresse dans Chrome, menu **⋮**, **Ajouter à l'écran d'accueil**.

## Modifier l'application

- `data.js` : aliments, phrases et défis.
- `logic.js` : calculs et règles du jeu. Tests : `npm test`.
- `app.js`, `style.css`, `ara.js`, `mannequin.js` : écrans et dessins.
- Après chaque changement, augmenter `VERSION` dans `sw.js` pour que les téléphones reçoivent la mise à jour.

Données produits : [Open Food Facts](https://world.openfoodfacts.org) (ODbL). Autres licences dans `LICENCES.txt`.
