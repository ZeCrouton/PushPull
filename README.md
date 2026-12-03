# PushPull

Web app de musculation qui génère un programme adapté à chaque utilisateur : âge, gabarit, niveau, objectif, jours disponibles, durée des séances, matériel, muscles ciblés et zones sensibles.

- **100 % gratuit**, sans compte, sans publicité, sans serveur.
- **Données locales** : tout est stocké sur l'appareil (localStorage). Export / import d'une sauvegarde JSON dans les réglages.
- **Installable et hors ligne** (PWA) : pratique en salle quand le réseau capte mal.
- **Sans IA** : le programme sort d'un moteur de règles déterministe (même profil = même programme).
- **Séance guidée** : saisie des charges et répétitions, suggestion de charge à partir de la dernière fois (double progression), minuteur de repos avec bip et vibration, écran maintenu allumé, pause et reprise.
- **Progrès** : séries par semaine, courbe par exercice (charge max estimée), records, historique.
- **Séances perso** : l'utilisateur peut créer sa séance du jour ou ses séances de la semaine en choisissant ses exercices (parmi ceux faisables avec son matériel). Avant validation, le coach donne son avis à titre informatif (durée, volume, équilibre, ordre, récupération, zones sensibles). Le programme généré reste disponible, on bascule de l'un à l'autre dans l'onglet Programme.
- **Remplacements retenus** : un exercice remplacé l'est dans toutes les séances, même après un recalcul du programme.

## Lancer en local

Aucune compilation. Il suffit d'un petit serveur statique à la racine du dépôt :

```
python -m http.server 8080
```

puis ouvrir http://localhost:8080.

## Mise en ligne

Fichiers statiques : GitHub Pages (Settings → Pages → branche `main`, dossier `/`) ou Cloudflare Pages.
À chaque nouvelle version, changer `VERSION` dans `sw.js`.

## Organisation

| Fichier | Rôle |
|---|---|
| `js/data.js` | Muscles, matériel, zones sensibles, objectifs, niveaux, questionnaire santé, couleurs |
| `js/exercises.js` | Base d'exercices (muscles, matériel requis, difficulté, contre-indications, consignes) |
| `js/engine.js` | Moteur de programme : découpage, volume, choix des exercices, durée, périodisation, explications |
| `js/steps.js` | Les 8 étapes du questionnaire (aussi utilisées pour modifier le profil) |
| `js/main.js` | Navigation, écrans et actions |
| `js/theme.js` | Couleur d'accent réglable (contrastes calculés automatiquement) |
| `js/store.js` | Stockage local, export / import |
| `js/custom.js` | Séances créées par l'utilisateur : catalogue d'exercices, construction, avis du coach |
| `js/progress.js` | Dernières performances, suggestion de charge, records, volumes |

## Règles du moteur (résumé)

- **Découpage** selon le nombre de jours : full body (1 à 3 j), haut / bas (4 j), haut / bas + push / pull / legs (5 j), push / pull / legs ×2 (6 j). En mode « muscles choisis », séances ciblées réparties sur la semaine.
- **Volume** hebdomadaire par muscle selon le niveau (≈ 10 / 13 / 16 séries pour les gros muscles), ajusté par l'objectif, l'âge, le mode prudent ; +30 % pour les muscles prioritaires.
- **Fréquence** : chaque muscle réparti sur 2 à 3 séances quand c'est possible, en évitant les jours consécutifs.
- **Exercices** filtrés par matériel, zones sensibles, niveau et exclusions ; schémas de mouvement variés dans une même séance.
- **Durée** : le volume est réduit proportionnellement pour tenir dans le temps choisi, en protégeant les muscles prioritaires.
- **Effort** en répétitions en réserve (RIR) ; **blocs de 6 semaines** avec semaine de récupération.
- **Sécurité** : questionnaire inspiré du PAR-Q+ ; une réponse « oui » active un mode prudent et conseille un avis médical.

PushPull donne des conseils d'entraînement généraux et ne remplace pas l'avis d'un médecin.
