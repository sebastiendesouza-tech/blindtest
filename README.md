# SDS Blind Test V1

Application web statique de blind test personnel : GitHub Pages pour l’interface, Supabase pour les salles et la synchronisation en direct, et fichiers audio lus depuis l’appareil de l’animateur.

## Architecture

```text
index.html + styles.css + app.js     Interfaces animateur / projection / téléphone
src/game-logic.js                    Tirage équilibré et règles locales
sql/schema.sql                       Tables, RLS et RPC Supabase sécurisés
tests/                               Vérifications automatisées sans dépendance
.github/workflows/pages.yml          Déploiement GitHub Pages à chaque push
```

Les métadonnées des morceaux et les clés de réponse sont enregistrées séparément. Les téléphones et l’écran de projection reçoivent uniquement les identifiants et décennies jusqu’à la révélation. Les mots de passe de salle ne sont jamais stockés en clair. Les fichiers audio ne sont ni téléversés vers GitHub ni vers Supabase.

## Préparer Supabase

1. Crée un projet Supabase personnel.
2. Dans **SQL Editor**, colle puis exécute `sql/schema.sql`.
3. Dans **Project Settings → API**, copie l’URL du projet et la clé publique **anon/publishable**.
4. Dans **Database → Replication**, vérifie que `sds_rooms`, `sds_players` et `sds_buzzes` sont activées pour Realtime (le script SQL tente aussi de les ajouter à la publication).
5. Inscris l’URL et la clé publique dans `config.js` avant de publier. Les téléphones et la projection doivent connaître les mêmes réglages pour se connecter.
6. N’utilise jamais la clé `service_role` dans cette application.

La clé anon/publishable est visible par les visiteurs du site : c’est normal pour une application web. Les droits d’écriture passent par les fonctions SQL et les jetons de salle/joueur. Le panneau **Réglages** sert à une surcharge locale pour tester un projet différent.

## Déployer sur GitHub Pages

1. Crée un dépôt privé nommé `sds-blind-test` et ajoute les fichiers de ce dossier.
2. Dans GitHub, ouvre **Settings → Pages**, puis choisis **GitHub Actions** comme source de publication.
3. Envoie la branche `main` : le workflow `.github/workflows/pages.yml` publie l’application.
4. Ouvre l’adresse GitHub Pages sur l’ordinateur animateur, configure Supabase dans Réglages, puis prépare une partie.
5. Affiche la page de projection sur un deuxième écran et scanne le QR code avec les téléphones.

Le dépôt privé réduit l’exposition du code, mais l’adresse Pages doit être considérée comme accessible à toute personne qui la connaît. L’usage est donc conçu pour des parties personnelles ; le code de salle et les jetons contrôlent les actions de jeu.

## Constituer la bibliothèque locale

Organise les fichiers ainsi, ou sélectionne un dossier parent contenant ces sous-dossiers :

```text
Blind-Test-Musique/
├── 1960/ Artiste - Titre.mp3
├── 1970/ Artiste - Titre.mp3
├── 1980/ Artiste - Titre.mp3
├── 1990/ Artiste - Titre.mp3
├── 2000/ Artiste - Titre.mp3
├── 2010/ Artiste - Titre.mp3
└── 2020/ Artiste - Titre.mp3
```

Les dossiers et noms sont analysés au moment où l’animateur choisit sa bibliothèque. Les morceaux sont sélectionnés sans doublon et répartis en tours entre les décennies disponibles. L’audio est lu automatiquement depuis un passage aléatoire (sans les 35 dernières secondes) ou depuis le début. Si la page animateur est rechargée, les fichiers locaux doivent être sélectionnés de nouveau.

## Règles V1

- Individuel ou équipes, nombre de morceaux et décennies réglables.
- Buzzer validé par le serveur Supabase ; l’ordre d’insertion côté base détermine la file.
- L’animateur valide oralement l’artiste et le titre séparément : un point chacun.
- Une réponse totalement fausse donne une pénalité de 10 secondes par défaut. Elle diminue seulement pendant la lecture musicale.
- Le délai oral par défaut est de 5 secondes. À l’expiration, le joueur suivant est appelé.
- Le classement s’actualise et peut être dévoilé progressivement, puis le podium final apparaît à la fin.
- La reconnexion d’un joueur réutilise son jeton local et conserve son score.

## Développement et tests

Prérequis : navigateur moderne, Node.js 18+ pour les tests. Aucun outil de compilation n’est nécessaire.

```sh
npm test
node --check app.js
```

Pour une vérification manuelle, ouvrir l’application depuis un serveur statique, créer une salle Supabase de test, puis joindre deux fenêtres ou téléphones. Vérifier la file de buzz, les validations partielles et complètes, la pénalité avec pause/reprise audio, la reconnexion, le classement, puis une partie en équipes.

## Limites de V1

- Il faut une connexion Internet pour Supabase Realtime et les bibliothèques d’interface chargées depuis CDN.
- La lecture audio est faite sur le navigateur animateur ; le navigateur doit rester ouvert pendant la partie.
- Les réponses sont validées par l’animateur à l’oral. Aucune reconnaissance vocale n’est utilisée.
- Le tirage des décennies est équilibré lors de la préparation de la liste de morceaux, qui est ensuite jouée dans cet ordre.
