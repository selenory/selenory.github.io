
"use strict";

/* =========================================
   SÉLÉNORY - MOTEUR ASTRONOMIQUE
   Version 0.0.1 Alpha
   ========================================= */

const $ = id => document.getElementById(id);

const PHASES = [
    "Nouvelle lune",
    "Premier croissant",
    "Premier quartier",
    "Gibbeuse croissante",
    "Pleine lune",
    "Gibbeuse décroissante",
    "Dernier quartier",
    "Dernier croissant"
];

const SYMBOLES = [
    "🌑", "🌒", "🌓", "🌔",
    "🌕", "🌖", "🌗", "🌘"
];

const PHASES_PRINCIPALES = [
    "Nouvelle lune",
    "Premier quartier",
    "Pleine lune",
    "Dernier quartier"
];

const JOURS = [
    "Lun", "Mar", "Mer", "Jeu",
    "Ven", "Sam", "Dim"
];

let moisAffiche = new Date();
moisAffiche.setDate(1);

let dateSelectionnee = new Date();

let preferences = {
    latitude: null,
    longitude: null,
    fuseau: "auto"
};

/* =========================================
   OUTILS ET FORMATS
   ========================================= */

function optionsFuseau() {
    return preferences.fuseau === "auto"
        ? {}
        : { timeZone: preferences.fuseau };
}

function formaterDate(date) {
    return date.toLocaleDateString("fr-FR", {
        dateStyle: "long",
        ...optionsFuseau()
    });
}

function formaterHeure(date) {
    return date.toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
        timeZoneName: "short",
        ...optionsFuseau()
    });
}

function formaterEvenement(evenement) {
    if (!evenement) return "Indisponible";

    return formaterDate(evenement.date)
        + " à " + formaterHeure(evenement.date);
}

function arrondir(nombre, decimales = 1) {
    return nombre.toLocaleString("fr-FR", {
        maximumFractionDigits: decimales,
        minimumFractionDigits: decimales
    });
}

function cleDate(date) {
    const annee = date.getFullYear();
    const mois = String(date.getMonth() + 1).padStart(2, "0");
    const jour = String(date.getDate()).padStart(2, "0");

    return `${annee}-${mois}-${jour}`;
}

function valeurDateHeure(date) {
    const heures = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");

    return `${cleDate(date)}T${heures}:${minutes}`;
}

function moteurDisponible() {
    return typeof Astronomy !== "undefined";
}

/* =========================================
   NAVIGATION ENTRE LES MODULES
   ========================================= */

const onglets = document.querySelectorAll(".onglet");
const pages = document.querySelectorAll(".page");

function afficherPage(id) {

    pages.forEach(page => {
        page.hidden = page.id !== id;
    });

    onglets.forEach(onglet => {
        const actif = onglet.dataset.page === id;

        onglet.classList.toggle("actif", actif);
        onglet.setAttribute("aria-pressed", actif);
    });

    if (id === "accueil") afficherAccueil();
    if (id === "calendrier") afficherCalendrier();
    if (id === "ephemerides") afficherEphemerides();
}

onglets.forEach(onglet => {
    onglet.addEventListener("click", () => {
        afficherPage(onglet.dataset.page);
    });
});

/* =========================================
   MOTEUR DES PHASES LUNAIRES
   ========================================= */

function calculerPhaseSimple(date) {

    const angle = Astronomy.MoonPhase(date);

    const information = Astronomy.Illumination(
        Astronomy.Body.Moon,
        date
    );

    const indice = Math.round(angle / 45) % 8;

    return {
        angle: angle,
        phase: PHASES[indice],
        symbole: SYMBOLES[indice],
        illumination: information.phase_fraction * 100,
        distance: information.geo_dist * 149597870.7
    };
}

function calculerLune(date) {

    const lune = calculerPhaseSimple(date);

    const derniereNouvelleLune =
        Astronomy.SearchMoonPhase(0, date, -35);

    lune.age = derniereNouvelleLune
        ? (date - derniereNouvelleLune.date) / 86400000
        : null;

    lune.prochainePleineLune =
        Astronomy.SearchMoonPhase(180, date, 35);

    lune.prochaineNouvelleLune =
        Astronomy.SearchMoonPhase(0, date, 35);

    return lune;
}

/* =========================================
   MODULE 1 : TABLEAU DE BORD
   ========================================= */

function afficherAccueil() {

    const accueil = $("accueil");

    if (!moteurDisponible()) {
        accueil.textContent =
            "Le moteur astronomique est indisponible.";
        return;
    }

    const date = new Date();
    const lune = calculerLune(date);

    accueil.innerHTML = `

        <h2>Phase lunaire du jour</h2>

        <p>${formaterDate(date)} — ${formaterHeure(date)}</p>

        <div class="lune-visuelle">
            ${lune.symbole}
        </div>

        <h2>${lune.phase}</h2>

        <div class="indicateurs">

            <article class="indicateur">
                <h3>Illumination</h3>
                <p>${arrondir(lune.illumination)} %</p>
            </article>

            <article class="indicateur">
                <h3>Âge lunaire</h3>
                <p>${lune.age === null
                    ? "Indisponible"
                    : arrondir(lune.age, 2) + " jours"}</p>
            </article>

            <article class="indicateur">
                <h3>Distance Terre-Lune</h3>
                <p>${arrondir(lune.distance, 0)} km</p>
            </article>

            <article class="indicateur">
                <h3>Prochaine pleine lune</h3>
                <p>${formaterEvenement(
                    lune.prochainePleineLune)}</p>
            </article>

            <article class="indicateur">
                <h3>Prochaine nouvelle lune</h3>
                <p>${formaterEvenement(
                    lune.prochaineNouvelleLune)}</p>
            </article>

        </div>

        <small>
            Données astronomiques géocentriques.
            Phase indicative sur huit catégories.
            Actualisation toutes les minutes.
        </small>

    `;
}

/* =========================================
   MODULE 2 : CALENDRIER LUNAIRE
   ========================================= */

function afficherCalendrier() {

    const grille = $("grille-calendrier");

    grille.replaceChildren();

    const annee = moisAffiche.getFullYear();
    const mois = moisAffiche.getMonth();

    $("choix-mois").value =
        `${annee}-${String(mois + 1).padStart(2, "0")}`;

    $("titre-calendrier").textContent =
        moisAffiche.toLocaleDateString("fr-FR", {
            month: "long",
            year: "numeric"
        });

    if (!moteurDisponible()) {
        $("detail-calendrier").textContent =
            "Moteur astronomique indisponible.";
        return;
    }

    JOURS.forEach(jour => {

        const entete = document.createElement("div");

        entete.className = "jour-semaine";
        entete.textContent = jour;

        grille.appendChild(entete);
    });

    const premierJour =
        (new Date(annee, mois, 1).getDay() + 6) % 7;

    const nombreJours =
        new Date(annee, mois + 1, 0).getDate();

    for (let i = 0; i < premierJour; i++) {

        const vide = document.createElement("div");

        vide.className = "jour vide";
        vide.setAttribute("aria-hidden", "true");

        grille.appendChild(vide);
    }

    for (let jour = 1; jour <= nombreJours; jour++) {

        const date = new Date(annee, mois, jour, 12);
        const lune = calculerPhaseSimple(date);

        const bouton = document.createElement("button");

        bouton.type = "button";
        bouton.className = "jour";

        bouton.innerHTML = `
            <span class="jour-numero">${jour}</span>
            <span class="jour-phase">${lune.symbole}</span>
            <span class="jour-illumination">
                ${arrondir(lune.illumination, 0)} %
            </span>
        `;

        bouton.setAttribute(
            "aria-label",
            `${date.toLocaleDateString("fr-FR")} :
             ${lune.phase}, ${arrondir(lune.illumination)} %`
        );

        if (cleDate(date) === cleDate(new Date())) {

            bouton.classList.add("aujourdhui");
            bouton.setAttribute("aria-current", "date");
        }

        const selectionne =
            cleDate(date) === cleDate(dateSelectionnee);

        bouton.classList.toggle("selectionne", selectionne);
        bouton.setAttribute("aria-pressed", selectionne);

        bouton.addEventListener("click", () => {

            dateSelectionnee = date;

            afficherCalendrier();
            afficherDetailCalendrier(date);
        });

        grille.appendChild(bouton);
    }

    if (
        dateSelectionnee.getFullYear() === annee &&
        dateSelectionnee.getMonth() === mois
    ) {
        afficherDetailCalendrier(dateSelectionnee);
    } else {
        $("detail-calendrier").textContent =
            "Sélectionnez une journée.";
    }
}

function afficherDetailCalendrier(date) {

    const lune = calculerPhaseSimple(date);

    $("detail-calendrier").innerHTML = `
        <strong>
            ${date.toLocaleDateString("fr-FR", {
                dateStyle: "full"
            })}
        </strong>
        <p>${lune.symbole} ${lune.phase}</p>
        <p>Illumination : ${arrondir(lune.illumination)} %</p>
        <p>Distance : ${arrondir(lune.distance, 0)} km</p>
    `;
}

function changerMois(delta) {

    const nouveau = new Date(
        moisAffiche.getFullYear(),
        moisAffiche.getMonth() + delta,
        1
    );

    if (
        nouveau.getFullYear() < 1900 ||
        nouveau.getFullYear() > 2100
    ) return;

    moisAffiche = nouveau;

    afficherCalendrier();
}

$("mois-precedent").addEventListener("click", () => {
    changerMois(-1);
});

$("mois-suivant").addEventListener("click", () => {
    changerMois(1);
});

$("calendrier-aujourdhui").addEventListener("click", () => {

    dateSelectionnee = new Date();
    moisAffiche = new Date();
    moisAffiche.setDate(1);

    afficherCalendrier();
});

$("choix-mois").min = "1900-01";
$("choix-mois").max = "2100-12";

$("choix-mois").addEventListener("change", evenement => {

    const valeur = evenement.target.value;

    if (!valeur) return;

    const [annee, mois] = valeur.split("-").map(Number);

    if (annee < 1900 || annee > 2100) return;

    moisAffiche = new Date(annee, mois - 1, 1);

    afficherCalendrier();
});

/* =========================================
   MODULE 3 : ÉPHÉMÉRIDES
   ========================================= */

function positionValide() {

    return Number.isFinite(preferences.latitude)
        && Number.isFinite(preferences.longitude)
        && Math.abs(preferences.latitude) <= 90
        && Math.abs(preferences.longitude) <= 180;
}

function afficherEphemerides() {

    const tableau = $("tableau-ephemerides");

    if (!moteurDisponible()) {

        tableau.innerHTML = `
            <tr>
                <td colspan="3">
                    Moteur astronomique indisponible.
                </td>
            </tr>
        `;

        return;
    }

    tableau.replaceChildren();

    const maintenant = new Date();

    let evenement = Astronomy.SearchMoonQuarter(maintenant);

    for (let i = 0; i < 8; i++) {

        if (!evenement) break;

        const ligne = document.createElement("tr");

        ligne.innerHTML = `
            <td>${PHASES_PRINCIPALES[evenement.quarter]}</td>
            <td>${formaterDate(evenement.time.date)}</td>
            <td>${formaterHeure(evenement.time.date)}</td>
        `;

        tableau.appendChild(ligne);

        evenement = Astronomy.NextMoonQuarter(evenement);
    }

    const lune = calculerPhaseSimple(maintenant);

    $("distance-lune").textContent =
        `Distance Terre-Lune : ${arrondir(lune.distance, 0)} km`;

    if (!positionValide()) {

        $("lever-lune").textContent =
            "Lever : renseignez votre position dans Paramètres.";

        $("coucher-lune").textContent =
            "Coucher : renseignez votre position dans Paramètres.";

        return;
    }

    const observateur = new Astronomy.Observer(
        preferences.latitude,
        preferences.longitude,
        0
    );

    const lever = Astronomy.SearchRiseSet(
        Astronomy.Body.Moon,
        observateur,
        1,
        maintenant,
        2
    );

    const coucher = Astronomy.SearchRiseSet(
        Astronomy.Body.Moon,
        observateur,
        -1,
        maintenant,
        2
    );

    $("lever-lune").textContent = lever
        ? `Prochain lever : ${formaterEvenement(lever)}`
        : "Aucun lever trouvé dans les prochaines 48 heures.";

    $("coucher-lune").textContent = coucher
        ? `Prochain coucher : ${formaterEvenement(coucher)}`
        : "Aucun coucher trouvé dans les prochaines 48 heures.";
}

/* =========================================
   MODULE 4 : SIMULATION
   ========================================= */

$("date-simulation").value = valeurDateHeure(new Date());
$("date-simulation").min = "1900-01-01T00:00";
$("date-simulation").max = "2100-12-31T23:59";

function lancerSimulation() {

    const resultat = $("resultat-simulation");
    const valeur = $("date-simulation").value;

    if (!moteurDisponible()) {

        resultat.textContent =
            "Moteur astronomique indisponible.";

        return;
    }

    if (!valeur || !$("date-simulation").checkValidity()) {

        resultat.textContent =
            "Sélectionnez une date comprise entre 1900 et 2100.";

        return;
    }

    const date = new Date(valeur);

    if (!Number.isFinite(date.getTime())) {

        resultat.textContent = "Date invalide.";

        return;
    }

    const lune = calculerLune(date);

    resultat.innerHTML = `

        <div class="lune-visuelle">
            ${lune.symbole}
        </div>

        <h2>${lune.phase}</h2>

        <p>${formaterDate(date)} à ${formaterHeure(date)}</p>

        <div class="indicateurs">

            <article class="indicateur">
                <h3>Illumination</h3>
                <p>${arrondir(lune.illumination)} %</p>
            </article>

            <article class="indicateur">
                <h3>Âge lunaire</h3>
                <p>${lune.age === null
                    ? "Indisponible"
                    : arrondir(lune.age, 2) + " jours"}</p>
            </article>

            <article class="indicateur">
                <h3>Distance</h3>
                <p>${arrondir(lune.distance, 0)} km</p>
            </article>

        </div>

        <small>
            Heure saisie selon le fuseau local de votre appareil.
            Résultat affiché selon vos préférences horaires.
        </small>

    `;
}

$("lancer-simulation").addEventListener(
    "click",
    lancerSimulation
);

/* =========================================
   MODULE 5 : CONNAISSANCES
   Contenu pédagogique intégré au HTML.
   ========================================= */

/* =========================================
   MODULE 6 : PARAMÈTRES
   ========================================= */

function chargerPreferences() {

    try {

        const sauvegarde =
            localStorage.getItem("selenory-preferences");

        if (sauvegarde) {

            const donnees = JSON.parse(sauvegarde);

            preferences.latitude =
                Number.isFinite(donnees.latitude)
                    ? donnees.latitude : null;

            preferences.longitude =
                Number.isFinite(donnees.longitude)
                    ? donnees.longitude : null;

            if (
                ["auto", "Europe/Paris", "UTC"]
                    .includes(donnees.fuseau)
            ) {
                preferences.fuseau = donnees.fuseau;
            }
        }

    } catch (erreur) {

        console.warn("Préférences indisponibles.", erreur);
    }

    $("latitude").value = preferences.latitude ?? "";
    $("longitude").value = preferences.longitude ?? "";
    $("fuseau-horaire").value = preferences.fuseau;
}

function enregistrerPreferences() {

    const latitude = $("latitude").value.trim();
    const longitude = $("longitude").value.trim();

    const message = $("message-parametres");

    if (
        (latitude && !longitude) ||
        (!latitude && longitude)
    ) {

        message.textContent =
            "Renseignez les deux coordonnées ou laissez-les vides.";

        return;
    }

    if (
        latitude &&
        (!$("latitude").checkValidity() ||
         !$("longitude").checkValidity())
    ) {

        message.textContent = "Coordonnées invalides.";

        return;
    }

    preferences.latitude =
        latitude === "" ? null : Number(latitude);

    preferences.longitude =
        longitude === "" ? null : Number(longitude);

    preferences.fuseau = $("fuseau-horaire").value;

    try {

        localStorage.setItem(
            "selenory-preferences",
            JSON.stringify(preferences)
        );

        message.textContent =
            "Paramètres enregistrés sur cet appareil.";

    } catch (erreur) {

        message.textContent =
            "Paramètres appliqués uniquement pour cette session.";
    }

    afficherAccueil();
    afficherEphemerides();

    if ($("resultat-simulation").textContent.trim()) {
        lancerSimulation();
    }
}

$("enregistrer-parametres").addEventListener(
    "click",
    enregistrerPreferences
);

/* Géolocalisation avec autorisation */

$("localisation-auto").addEventListener("click", () => {

    const message = $("message-parametres");

    if (!navigator.geolocation) {

        message.textContent =
            "Géolocalisation non disponible.";

        return;
    }

    message.textContent = "Recherche de votre position...";

    navigator.geolocation.getCurrentPosition(

        position => {

            $("latitude").value =
                position.coords.latitude.toFixed(5);

            $("longitude").value =
                position.coords.longitude.toFixed(5);

            message.textContent =
                "Position détectée. Cliquez sur Enregistrer.";
        },

        () => {

            message.textContent =
                "Position inaccessible. Saisissez les coordonnées manuellement.";
        },

        {
            enableHighAccuracy: false,
            timeout: 10000,
            maximumAge: 300000
        }
    );
});

/* =========================================
   INITIALISATION DE SÉLÉNORY
   ========================================= */

chargerPreferences();
afficherPage("accueil");

/* Actualisation toutes les minutes */

setInterval(() => {

    if (!$("accueil").hidden) {
        afficherAccueil();
    }

    if (!$("ephemerides").hidden) {
        afficherEphemerides();
    }

}, 60000);

console.log("SÉLÉNORY v0.0.1 Alpha - Initialisé");
