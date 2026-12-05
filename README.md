# SDS Blind Test V1

Blind test personnel à quatre adresses, une par rôle. GitHub Pages héberge les pages et Supabase enregistre les réglages et synchronise la partie. Les morceaux sont lus dans le lecteur YouTube; aucun fichier musical n’est fourni ni stocké.

## Pages

Pour le site `https://sebastiendesouza-tech.github.io/blindtest/` :

- `/animation/` : sur la tablette, affiche le QR code joueur, le nombre de joueurs connectés et le bouton **Lancer le jeu**. La salle utilise les réglages enregistrés dans Supabase.
- `/joueur/` : adresse ouverte directement par le QR code. Le joueur saisit le code de salle et son pseudo.
- `/arbitre/` : sur le téléphone de l’arbitre, saisir le code de salle et le PIN `1973`. Cette page affiche le titre, l’artiste et la file de buzzers.
- `/administrateur/` : régler la partie; les changements sont enregistrés dans Supabase.

Les pages Animation et Administrateur demandent aussi le PIN `1973`. Le QR code est réservé aux joueurs.

## Installation Supabase

1. Crée un projet Supabase personnel.
2. Dans **SQL Editor**, colle puis exécute tout le fichier `sql/schema.sql`.
3. Dans **Project Settings → API**, copie l’URL du projet et la clé publique **anon/publishable**.
4. Dans `config.js`, renseigne ces deux valeurs. Garde les apostrophes autour du texte si tu les colles directement dans les chaînes JavaScript.
5. Dans **Database → Replication**, vérifie que `sds_rooms`, `sds_players` et `sds_buzzes` sont activées pour Realtime (le script tente aussi de les ajouter à la publication).

Ne mets jamais la clé `service_role` dans l’application. La clé publique anon est faite pour être utilisée côté navigateur; les écritures passent par les fonctions SQL contrôlées.

## Publication GitHub Pages

1. Copie les fichiers du ZIP dans le dépôt GitHub de l’application, en remplaçant les anciens fichiers.
2. Dans **Settings → Pages**, choisis **GitHub Actions** comme source de publication.
3. Envoie les fichiers sur la branche `main`; le workflow `.github/workflows/pages.yml` publie les quatre adresses.
4. Ouvre `/administrateur/` et enregistre les réglages par défaut. Ouvre ensuite `/animation/` sur la tablette.

## Jeu

Le catalogue de départ contient 10 liens YouTube par décennie (1960–2020). La sélection est aléatoire, équilibrée par décennie et sans doublon dans la partie. Le mode musical peut démarrer au début ou à un instant aléatoire. Le lecteur YouTube joue jusqu’à une minute.

Seul le premier buzzer est prioritaire. L’arbitre valide séparément artiste et titre, un point chacun. Après l’arbitrage, le joueur est bloqué pendant 10 secondes de lecture effective (réglable). Le temps de réponse oral par défaut est de 5 secondes. La page affiche le classement progressif et le podium final; les joueurs peuvent reprendre leur session après reconnexion.

Le catalogue de départ se trouve dans `src/starter-songs.js`.

## Vérification

```sh
npm test
node --check app.js
```
