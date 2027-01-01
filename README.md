# Ederlezi, console du conteur

Un hommage à *Chimères*, le jeu de rôle de Jean-Luc Bizien, Valérie Bizien, Frédéric Weil et Stéphane Adamiak (Multisim, 1994). Jeu amateur gratuit, sans lien avec les auteurs ni l’éditeur.

Jeu de rôle au tarot d’Aurélien Cador.

> Ce dépôt contient tous les secrets de la campagne. Joueurs, passez votre chemin.

La console fonctionne sans IA, sans compte et sans serveur. `index.html` est la page du conteur, `joueur.html` celle des téléphones, qui ne charge aucun fichier de scénario.

## L’écran et la musique

Le bouton **Coulisses**, en haut, ouvre l’écran des joueurs (à glisser sur le vidéoprojecteur, double-clic pour le plein écran) et commande la musique.

- **Ambiances** : 37 pistes de [Tabletop Audio](https://tabletopaudio.com/), licence [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/deed.fr), réencodées sans autre modification. Usage non commercial seulement. Leur place dans le fil des rêves se règle dans `data/musique.js`.
- **Générique** : *Ederlezi* est joué par YouTube, ou depuis le fichier que le conteur charge dans son navigateur. L’enregistrement n’est pas dans ce dépôt, et ne doit pas y être ajouté.

## Mettre en ligne

1. Déposer le contenu du dossier à la racine d’un dépôt GitHub.
2. *Settings › Pages*, branche `main`, dossier `/ (root)`.
3. Ouvrir l’adresse obtenue, puis le volet Table, « Ouvrir le direct ».
4. Chaque joueur scanne une fois le code de son Dragon.

## Les volets

- **Fleur** : les chimères posées selon le schéma. Toucher une carte l’agrandit, la toucher encore la retourne.
- **Souvenirs** : les Dragons, leur Lame, le tirage des vies et l’histoire de France, décennie par décennie.
- **Rêve** : le fil des heures, les anachronismes, les adversaires, le scénario.
- **Îles** : la traversée du Royaume du Rêve.
- **Livret** : les règles et l’index des Lames.
- **Table** : les téléphones, la sauvegarde.
- Sur le téléphone, l’onglet **La table** garde la trame : la fleur telle qu’elle est chez le conteur, et les Lames découvertes, rêve par rêve et Royaume par Royaume. Les Lames encore cachées ne sont jamais envoyées.

## Les Lames

Les vingt-deux Lames et leur dos sont ceux du tarot de Jean-Pierre Payen, gravé à Avignon en 1713. Exemplaire de la Yale University Library (Beinecke, Cary Collection of Playing Cards, FRA166). Les œuvres sont dans le domaine public, et Yale laisse l’usage de ses photographies libre.

## Les livrets

Le dossier `livrets` contient les PDF proposés dans le volet Livret. Pour en mettre un à jour, le remplacer sous le même nom.

## Les images

La consigne générale d’illustration se trouve dans le volet Livret (texte dans `data/consigne.js`). Les images se déposent ainsi, sans toucher au code :

- une chimère dans `img/chimeres`, par exemple `eresi-la-necropole.webp` ou `eresi-pilier.webp` ;
- un décor dans `img/theatre`, par exemple `rideau-eresi.webp` ; l’écran de titre utilise `paysage.webp` et `rideau-scene.webp`, la page d’entrée `affiche.webp`.

Tant qu’une image manque, le dessin au trait reste.

## Modifier les textes

`data/histoire.js` réunit les événements, les images et les questions des souvenirs. `data/donnees.js` est extrait des livrets.

## Le direct

Les messages partent chiffrés (AES 256) par trois relais publics gratuits (Eclipse, HiveMQ, EMQX), sans garantie de service. La clé n’est que dans les codes et dans le fichier de sauvegarde : ne pas diffuser ce fichier. La page du conteur doit rester ouverte.

Polices IM Fell (licence OFL). Générateur de QR codes de davidshimjs (licence MIT).
