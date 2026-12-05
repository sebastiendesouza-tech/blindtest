# SDS Blind Test V1

Blind test personnel en ligne : GitHub Pages sert l’application, Supabase synchronise la partie, et les extraits sont lus dans le lecteur YouTube. Aucun MP3 n’est téléchargé ni stocké.

## Parcours de jeu

1. Dans **Administrateur**, enregistre les règles et la bibliothèque sur la tablette. Cette page est protégée par le PIN `1973`.
2. Sur la tablette, ouvre **Animation** avec le PIN `1973`. Elle crée une salle avec les paramètres enregistrés; lance ensuite le jeu depuis l’écran d’animation.
3. Les joueurs scannent le QR code Joueur : il ouvre directement leur page, sans repasser par l’accueil. Ils saisissent leur pseudo.
4. Le téléphone d’arbitre scanne son QR dédié et saisit aussi le PIN `1973`. Son écran montre l’artiste et le titre; la tablette ne les montre pas.
5. La tablette lance le blind test : une décennie est tirée et un extrait YouTube d’une minute démarre.
6. Seul le premier buzzer gagne. Le son s’arrête sur la tablette. L’arbitre interroge la personne, coche artiste et/ou titre, puis valide. Chaque élément vaut un point, attribué à la personne qui l’a trouvé.
7. Après l’arbitrage, cette personne est bloquée 10 secondes de lecture par défaut. La musique reprend et les autres peuvent buzzer. L’arbitre peut révéler la réponse et passer à la chanson suivante.

L’accueil propose une page par rôle : **Animation**, **Arbitre**, **Administrateur** et **Joueur**. Les paramètres de jeu sont sauvegardés dans le navigateur de l’administrateur et réutilisés par Animation sur le même appareil.

## Architecture

```text
index.html + styles.css + app.js     Tablette animateur, arbitre, projection et joueurs
src/starter-songs.js                 70 liens de départ, 10 par décennie (1960–2020)
src/game-logic.js                    Tirage aléatoire équilibré et règles locales
sql/schema.sql                       Tables, RLS et fonctions Supabase protégées
.github/workflows/pages.yml          Publication GitHub Pages à chaque push
```

La bibliothèque de départ est versionnée dans GitHub. Les liens que tu ajoutes depuis le formulaire de l’application sont enregistrés dans le navigateur de l’animateur. Quand une partie est créée, sa sélection privée est enregistrée dans Supabase pour l’arbitre et la synchronisation du jeu. Les joueurs et l’écran public ne reçoivent que les identifiants de morceaux et décennies avant la révélation.

Le PIN 1973 ouvre les écrans animateur et arbitre. Les actions Supabase sont en plus contrôlées par des jetons secrets propres à la salle, conservés sous forme hachée dans la base.

## Préparer Supabase

1. Crée un projet Supabase personnel.
2. Dans **SQL Editor**, colle puis exécute `sql/schema.sql`.
3. Dans **Project Settings → API**, copie l’URL du projet et la clé publique **anon/publishable**.
4. Dans **Database → Replication**, vérifie que `sds_rooms`, `sds_players` et `sds_buzzes` sont activées pour Realtime (le script tente aussi de les ajouter à la publication).
5. Inscris l’URL et la clé publique dans `config.js` avant de publier. Si ton projet contient une version précédente, exécute de nouveau le fichier SQL complet pour installer les accès arbitre et les nouvelles règles.
6. N’utilise jamais la clé `service_role` dans cette application.

La clé anon/publishable est visible par les visiteurs du site : c’est normal pour une application web. Les actions d’écriture passent par les fonctions SQL et les jetons de salle/joueur/arbitre.

## Déployer sur GitHub Pages

1. Crée un dépôt GitHub pour l’application. Avec GitHub Free, le dépôt doit être public pour utiliser Pages; le site publié sera accessible à toute personne qui connaît son adresse.
2. Dans **Settings → Pages**, choisis **GitHub Actions** comme source de publication.
3. Envoie la branche `main` : le workflow `.github/workflows/pages.yml` publie l’application.
4. Ouvre l’adresse GitHub Pages sur la tablette animateur et configure Supabase dans **Réglages**.
5. Les joueurs et l’arbitre scannent chacun le QR correspondant affiché par la tablette.

Ne mets pas de clé privée ni de fichiers musicaux dans GitHub.

## Bibliothèque musicale

Le catalogue de départ contient 10 liens par décennie, avec des chansons françaises et internationales. Dans **Préparer le jeu**, tu peux ajouter un lien YouTube avec son artiste, son titre et sa décennie. Ces ajouts personnels restent dans le navigateur qui les a créés; ajoute-les à `src/starter-songs.js` si tu veux les versionner avec l’application dans GitHub.

Le mode aléatoire choisit une minute du morceau; le mode début commence au début. Le lecteur YouTube reste visible sur l’écran animateur. La disponibilité des vidéos et de leur intégration dépend de YouTube et des réglages de chaque vidéo; une vidéo qui ne se lit pas peut être remplacée avec un autre lien.

## Règles V1

- Mode individuel ou par équipes, nombre de chansons et décennies réglables.
- Tirage aléatoire sans doublon dans une partie, équilibré entre les décennies sélectionnées.
- Un seul buzzer prioritaire à la fois; l’ordre du serveur décide en cas de buzz simultanés.
- L’arbitre valide séparément l’artiste et le titre : un point chacun, même si deux joueurs trouvent les deux éléments.
- Le blocage après arbitrage est de 10 secondes par défaut et ne diminue que pendant la lecture musicale.
- Le délai de réponse orale est de 5 secondes par défaut et reste paramétrable.
- Le classement s’actualise, peut être dévoilé progressivement, puis montre le podium final.
- La reconnexion d’un joueur réutilise son jeton local et conserve son score.

## Tests et vérifications

Prérequis : navigateur moderne, Node.js 18+.

```sh
npm test
node --check app.js
```

Les tests automatisés couvrent le tirage, les 70 morceaux, les règles de buzzer et les contrats de sécurité SQL. Un essai complet Realtime nécessite un projet Supabase configuré.
