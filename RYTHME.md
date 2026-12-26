# Rythme des messages — règles du jeu HSA

Ce fichier fixe comment et quand le jeu parle au joueur. Toute modification qui ajoute, déplace ou supprime un message (fenêtre, scène, conseil, bulle, alerte, nouveauté) doit respecter ces règles. En cas de doute, demander avant de coder.

Origine : inventaire et mesure du 2 novembre 2026 (v515). Au début de partie, le joueur recevait un message toutes les 5 secondes après l'ouverture, par dix canaux qui avaient chacun leur propre règle d'attente.

## 1. Trois niveaux, pas plus

Chaque message appartient à un seul niveau.

| Niveau | Pour quoi | Forme | Canaux actuels concernés |
| --- | --- | --- | --- |
| 1. Bloquant | Danger (surdose, accident), décision à prendre, bilan, chapitre | Fenêtre qui met le jeu en pause | Fenêtre plein écran (`#m`), scène illustrée (`popWin`), réunion de saison (`MEET`) |
| 2. Alerte persistante | Une action est attendue du joueur (salle fermée, appel, caisse basse, quartier à bout) | Pastille sur le plan ou sur le bandeau, reste tant que le problème existe, mène à l'action | Depuis la v532, plus aucun bandeau (`#alst` masqué) : ❗ à côté de l'argent (caisse basse) et sur la jauge du quartier (quartier à bout), « ! » sur les onglets Soins (naloxone) et Équipe (départ), icône au bord de l'écran avec une flèche pour un appel ou une salle fermée hors de la vue (`.edg`) |
| 3. Information | Tout le reste : retour d'action, astuce, nouveauté, ambiance | Non bloquant, disparaît seul | Bulle de Camille (`camSay`/`say`), conseils (`ctip`), toast de bilan, bannière. Depuis la v532, « Nouveau ! » (`ulSide`) n'est plus qu'un signe ✦ sur l'onglet concerné |

Un message qui ne demande ni décision ni action est de niveau 3, même s'il est important pour la pédagogie.

## 2. Un seul aiguilleur

Tous les messages passent par une file unique (l'aiguilleur). Aucun canal n'affiche directement : `popWin`, `ctip`, `ulSide`, `camSay`/`say`, les ouvertures de `#m` et les alertes déposent leur message dans la file avec son niveau et sa priorité. L'aiguilleur applique les règles 3 à 6.

Mis en place en v520 (objet `window.AG`, fin du code) :

- `popWin`, `ctip`, `ulSide` et `camSay` sont enveloppés : ils déposent leur message dans `AG.q` au lieu d'afficher.
- La fenêtre `#m` est surveillée : une ouverture décidée par le jeu (pas par un geste du joueur) est mise en attente si une autre fenêtre est à l'écran ou si le délai de la règle 4 n'est pas écoulé. Son contenu est mis de côté avec ses boutons et la partie continue.
- Ne sont jamais retardés : les dangers, les bilans, les chapitres, ce que le joueur ouvre lui-même (geste de moins de 0,4 s) et une fenêtre qui se redessine (fermée puis rouverte en moins de 1,5 s). La réunion de saison suit le bilan du mois sans délai, car elle s'ouvre quand le joueur ferme ce bilan.
- L'horloge de l'aiguilleur (`AG.clock`) ne compte que le temps hors pause et hors fenêtre bloquante.
- Les « Nouveau ! » ne sont jamais abandonnés, les conseils presque jamais : une couche de `ctip` (v734-v735) ignore un conseil non urgent arrivé moins de 35 s de jeu après le précédent, sans le noter comme vu (il peut revenir si son déclencheur se reproduit). Un conseil dont le drapeau est posé avant l'appel (`q20y` : `B.qTip[YR]`) serait alors perdu pour l'année. Seuls les retours d'action de la bulle sont abandonnés après 30 s.
- `AG.log` garde la trace des ouvertures de `#m` (montrée, différée, geste du joueur).
- **Toute nouvelle fenêtre passe par `openM(html, opts)`** (v589), qui la dépose dans la file de l'aiguilleur (`AG.push`) avec sa priorité (`opts.pri` : 1 danger, 2 décision, 3 bilan, 4 récit). Ne plus écrire `$('m').hidden=false` : la redéfinition de `hidden` sur `#m` ne reste que comme filet de sécurité pour les fenêtres anciennes.

## 3. Une seule chose à la fois

- Une seule fenêtre bloquante à l'écran.
- Pendant une fenêtre bloquante, rien d'autre n'apparaît : ni conseil, ni « Nouveau ! », ni bulle, ni alerte par-dessus. Les messages attendent dans la file.
- Un seul message de niveau 3 à la fois. Un message de niveau 3 n'efface jamais le précédent avant son temps de lecture (règle 5) : il attend son tour.

## 4. Délais minimum

Les délais se comptent en secondes de jeu non en pause, à vitesse ×1.

| Entre… | An 1 | Ans 2 et 3 |
| --- | --- | --- |
| Deux fenêtres bloquantes non urgentes | 40 s | 20 s |
| La fin d'un bilan, d'un chapitre ou d'une réunion et le prochain récit (rencontre, lettre, imprévu) | 5 jours de jeu | 5 jours de jeu |
| Deux conseils de Camille | 60 s | 60 s |
| Deux messages de niveau 3 | 6 s | 6 s |

Exceptions, qui passent avant tout délai : un danger (surdose, accident d'exposition) et ce que le joueur ouvre lui-même (onglet, salle, panneau).

Le courrier de doléances de l'année 2 a son propre rendez-vous (v1007) : un par mois, à partir du 20, dès qu'aucune fenêtre n'est ouverte. Il ne passe pas par la file et ne compte pas dans le délai entre deux fenêtres ; la scène suivante attend seulement 6 s après lui. Avant, ses 11 courriers par an prenaient un créneau sur trois et faisaient attendre les récits des semaines.

Les rendez-vous de l'année et le festival du square (v1145) ont une date : la question s'ouvre le jour prévu (une semaine avant le rendez-vous, le premier jour du festival), dès qu'aucune fenêtre n'est ouverte, sans passer par la file ; la scène suivante attend seulement 6 s. Le « jour J » s'affiche le jour même. Avant, en année 1 (40 s entre deux fenêtres), « Dans quelques jours, le 1er décembre » arrivait mi-janvier.

Le verdict de la HAS (v1133) s'ouvre dès la fin de la visite, sans passer par la file : le joueur vient de voir les évaluatrices, il attend la suite. La réponse d'un·e riverain·e à une lettre est un message de niveau 3 (bulle et journal), douze jours après.

## 5. Temps de lecture

Un message de niveau 3 reste affiché au moins 1 s + 40 ms par caractère, sans plafond inférieur à ce calcul. S'il est trop long pour être lu ainsi, il est trop long : le raccourcir ou le passer en fenêtre.

## 6. Priorités dans la file

1. Danger
2. Décision attendue (choix, appel d'un·e collègue)
3. Bilan, chapitre, réunion
4. Récit (rencontre, lettre, imprévu, rendez-vous)
5. Information (retour d'action, astuce, nouveauté)

Le fil rouge (tribune, visite surprise et tract de Crotti, débat, tournoi de pétanque, annonce d'un défi) est marqué `maj:1` dans son `popWin` et passe juste après les dangers, avant les autres décisions (priorité 1,5, toujours soumise au délai de la règle 4) : sinon il attendait derrière toute la file, jusqu'à plusieurs mois de jeu (v705-v706). Les rendez-vous de l'année (Mois sans tabac, 1er décembre, 31 août, Support. Don't Punish.) ont une date : leur proposition porte `pri:1.7` et passe juste après le fil rouge (v772). Depuis la v773, la question arrive une semaine avant la date et l'événement a lieu le jour J. Un `popWin` peut aussi fixer sa priorité avec `pri:` (le vote du conseil de quartier, en fin d'année 2, a `pri:3` : il s'affiche tout de suite après le bilan).

À priorité égale, le plus ancien passe d'abord. Les messages de niveau 3 trop vieux (plus de 30 s de jeu dans la file) sont abandonnés : un retour d'action périmé n'a plus de sens.

## 7. Conseils de Camille

- Déclenchés par une situation du jeu, jamais par une minuterie.
- Jamais répétés (mémorisés dans la sauvegarde, y compris après « Recommencer l'année »).
- Jamais affichés après que le joueur a déjà fait l'action qu'ils expliquent.

Décisions prises sur la liste actuelle (inventaire du 2 novembre) :

| Clé | Déclencheur | Décision |
| --- | --- | --- |
| hi | la halte vient d'ouvrir | Garder |
| syr | une seringue traîne dehors | Garder |
| card | première carte gagnée | Garder |
| score | 4 personnes accompagnées | Garder |
| tired | un·e collègue sous 55 d'énergie | Garder |
| eu | 2e mois ou budget sous 700 € | Espacer |
| stock | moins de 2 naloxone | Rétrograder en alerte persistante (niveau 2) |
| das | une boîte DASRI à 6/10 | Rétrograder en alerte persistante (niveau 2) |
| quart | onglet Quartier débloqué | Rétrograder en simple « Nouveau ! » |
| acc | 1 personne accompagnée | Supprimer |
| unl | première nouveauté | Supprimer |
| wheel | 3 personnes accompagnées | Supprimer |
| spd | 5 personnes accompagnées | Supprimer |
| call | un·e collègue appelle | Supprimer (l'alerte d'appel suffit) |
| room | salle de soins débloquée | Supprimer (le « Nouveau ! » suffit) |
| date | 20e jour du premier mois | Supprimer |
| yr | 2e mois | Supprimer |
| bub | une personne attend avec une bulle | À discuter |
| q | pétition ou tranquillité −4 | À discuter |

## 8. Bulle de Camille

La bulle de Camille reçoit `camSay` et tout ce qui s'écrit dans `#ev` et `#msg` (observateur placé après `camSay`). Le tri fait en v523-v582 porte sur 242 messages (`outils/messages-bulle.json` : 124 montrer, 98 taire, 18 regrouper, 2 à discuter) ; dans le code, seules les règles « taire » et « réécrire » existent (`window.__BULR`, 88 règles, appliquées par `bulApply`). Chaque message doit être classé :

- **montrer** : reste un message de niveau 3 dans la file ;
- **regrouper** : fusionné avec d'autres messages du même type (par exemple les retours d'action d'un même jour) ;
- **taire** : n'apparaît plus dans la bulle (il peut rester dans le journal ou les nouvelles).

Un message qui ne correspond à aucune règle de `__BULR` est **affiché** : c'est le cas de tous ceux « montrer » et de tous les textes écrits depuis le tri (v523). Un nouveau message s'affiche donc tant qu'on n'a pas ajouté de règle pour le taire. (Jusqu'à la v821, ce document disait l'inverse ; le code n'a jamais tu par défaut. Passer à « taire par défaut » demanderait d'abord d'écrire une règle pour chaque message à montrer.)

## 9. Vérifier

Après chaque version qui touche aux messages, relancer l'enregistrement des quatre premières minutes (nouvelle partie, format téléphone) avec `node outils/frise-messages.js` (mode d'emploi en tête du fichier). Le script affiche un résumé comparé aux objectifs ci-dessous.

Objectifs :

- avant l'ouverture : pas plus de 2 fenêtres bloquantes en dehors du guide ;
- après l'ouverture : pas plus de 5 messages par minute, tous canaux confondus (11,7 mesurés le 2 novembre sur la v515, 13,7 sur la v517) ;
- aucune paire de fenêtres bloquantes non urgentes à moins du délai de la règle 4 ;
- rien d'affiché par-dessus une fenêtre bloquante.
