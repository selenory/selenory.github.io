# SÉLÉNORY — Observatoire lunaire

**Version 1.0.0 • 23 décembre 2026 • Logiciel libre sous licence MIT**

[Ouvrir SÉLÉNORY](https://selenory.github.io/)

SÉLÉNORY est un outil francophone d'astronomie grand public. Il calcule les
phases lunaires, renseigne l'observation du ciel et permet de tenir un journal
personnel. Le projet est indépendant de la NASA et de l'US Naval Observatory.

## Fonctionnalités

- Accueil centré : phase, illumination, âge lunaire, distance, prochaines phases et rappel de la fête du jour.
- Fêtes traditionnelles françaises intégrées au calendrier mensuel, annuel et au détail de date (366 dates fixes).
- Calendriers mensuels et annuels (1900–2100), graphiques et exports CSV.
- Éphémérides : quatre phases principales, éclipses mondiales, périgées et apogées.
- Observation locale : lever/coucher, altitude et azimut avec position autorisée.
- Simulation à une date et heure choisies, disque lunaire schématique.
- Connaissances : guide pédagogique, glossaire et quiz.
- Agenda exportable en iCalendar (.ics), journal local et sauvegardes JSON/CSV.
- Impression et sauvegarde PDF via le navigateur.
- Application web installable (PWA) sur navigateur compatible.

## Installation

Ouvrir [selenory.github.io](https://selenory.github.io/) dans un navigateur
récent. Dans le menu, sélectionner l'installation de l'application si elle est
proposée. Sur iOS, utiliser l'option d'ajout à l'écran d'accueil. Une première
visite en ligne est nécessaire pour préparer le cache ; son contenu peut être
effacé par le navigateur. Les liens externes nécessitent un accès réseau.

Pour importer les événements, ouvrir **Agenda et journal**, sélectionner l'année
et les catégories, exporter le fichier .ics, puis l'importer dans votre agenda.
Les heures des événements .ics sont enregistrées en UTC afin que l'agenda les
adapte à son fuseau local.

## Modèle scientifique et limites

Calculs produits côté navigateur par
[Astronomy Engine 2.1.19](https://github.com/cosinekitty/astronomy) (MIT).

L'illumination et la distance sont géocentriques. La position et le lever/coucher
sont calculés pour une latitude et une longitude renseignées par l'utilisateur,
à altitude supposée nulle. Le relief et la météorologie ne sont pas modélisés.
Les heures des calendriers quotidiens correspondent à midi local ; les instants
des phases principales sont présentés séparément. Le cadrage du disque est
schématique : les cratères ne sont pas une carte réelle du relief lunaire.
Le journal et le simulateur interprètent la saisie date-heure dans le fuseau
de l'appareil, tandis que les résultats affichés suivent le réglage de fuseau.
Les événements annuels sont sélectionnés selon l'année UTC.

Les éclipses répertoriées sont des événements mondiaux, et non une prévision
de leur visibilité depuis une position locale. Pour observer le Soleil,
consulter les [consignes de sécurité de la NASA](https://science.nasa.gov/eclipses/safety/).
L'application est éducative et n'est ni un instrument professionnel certifié
ni un service de prévision météorologique.

### Vérification ponctuelle

Les instants affichés par la version 0.3.0 ont été comparés à la table de
l'[US Naval Observatory](https://aa.usno.navy.mil/calculated/moon/phases?date=2026-10-01&format=t&nump=30&submit=Get+Data).
Les valeurs suivantes sont en UTC, arrondies à la minute :

| Événement | SÉLÉNORY | USNO |
|---|---:|---:|
| Pleine lune 24/12/2026 | 01:28 | 01:28 |
| Dernier quartier 30/12/2026 | 19:00 | 18:59 |
| Nouvelle lune 07/01/2027 | 20:25 | 20:24 |
| Premier quartier 15/01/2027 | 20:35 | 20:34 |
| Pleine lune 22/01/2027 | 12:17 | 12:17 |

Ces cinq comparaisons concordent à une minute près ; elles ne certifient pas
l'ensemble de la période 1900–2100.

## Confidentialité

Aucun compte SÉLÉNORY n'est requis. Les observations et préférences sont
enregistrées localement. Une sauvegarde JSON permet de conserver le journal.
Consulter [PRIVACY.md](PRIVACY.md) pour les détails et les limites.

## Développement

Le site repose sur HTML, CSS et JavaScript, sans serveur applicatif.
Pour l'exécuter, servir les fichiers depuis un serveur web local ou un
hébergement HTTPS. Ne pas ouvrir directement index.html depuis le disque
pour tester le service worker.

Pour publier une nouvelle version, mettre à jour les noms de cache dans
sw.js et les versions des ressources modifiées dans index.html. Tester
les fonctions dans un navigateur récent, ainsi que l'installation et le
fonctionnement hors connexion.

Les rapports de problèmes et contributions sont possibles via les
[Issues GitHub](https://github.com/selenory/selenory.github.io/issues).

## Licence et sources

Code du projet : [MIT](LICENSE).
Moteur de calcul : [Astronomy Engine, MIT](https://github.com/cosinekitty/astronomy).
Le moteur est chargé depuis jsDelivr et mis en cache par la PWA.
Sources pédagogiques : [NASA Moon Facts](https://science.nasa.gov/moon/facts/),
[NASA Daily Moon Guide](https://science.nasa.gov/moon/daily-moon-guide/),
[USNO](https://aa.usno.navy.mil/faq/moon_phases).

## Fêtes de prénoms

Les dates fixes du calendrier traditionnel français sont disponibles hors connexion.
Référence : [Calendrier à imprimer – fêtes du jour](https://calendrier-a-imprimer.fr/fete-du-jour).
Le 29 février est inclus. Les fêtes ne constituent pas une liste exhaustive
des saints du calendrier liturgique ; les traditions locales et les célébrations
mobiles peuvent différer. Les noms dans les petites cases annuelles peuvent
être abrégés visuellement : le survol fournit le nom complet.
Le rappel d’accueil suit le fuseau sélectionné ou celui du navigateur.
