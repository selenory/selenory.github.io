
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

/* =========================================
   MOTEUR DE RENDU GRAPHIQUE LUNAIRE
   ========================================= */

function dessinerDisqueLunaire(conteneur, date) {

    const lune = calculerPhaseSimple(date);

    const canvas = document.createElement("canvas");

    const taille = 320;

    canvas.width = taille;
    canvas.height = taille;

    canvas.style.width = "280px";
    canvas.style.maxWidth = "100%";
    canvas.style.height = "auto";
    canvas.style.display = "block";
    canvas.style.margin = "auto";

    canvas.setAttribute("role", "img");

    canvas.setAttribute(
        "aria-label",
        `${lune.phase}, illumination de ${arrondir(lune.illumination)} %`
    );

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    const image = ctx.createImageData(taille, taille);

    const rayon = taille / 2 - 12;
    const centre = taille / 2;

    const fraction = lune.illumination / 100;

    const lumiereZ = 2 * fraction - 1;

    const direction = lune.angle < 180 ? 1 : -1;

    const lumiereX =
        direction * Math.sqrt(
            Math.max(0, 1 - lumiereZ * lumiereZ)
        );

    /* Cratères décoratifs */

    const crateres = [
        [-0.30, -0.25, 0.12],
        [0.22, -0.37, 0.09],
        [-0.41, 0.35, 0.11],
        [0.35, 0.24, 0.15],
        [0.05, 0.08, 0.08],
        [-0.12, 0.55, 0.07],
        [0.48, -0.17, 0.06],
        [-0.58, -0.02, 0.08],
        [0.12, -0.65, 0.05],
        [0.15, 0.55, 0.10]
    ];

    for (let py = 0; py < taille; py++) {

        for (let px = 0; px < taille; px++) {

            const x = (px - centre) / rayon;
            const y = (py - centre) / rayon;

            const r2 = x * x + y * y;

            if (r2 > 1) continue;

            const z = Math.sqrt(1 - r2);

            let texture = 185;

            texture += 18 * Math.sin(x * 13 + y * 8);
            texture += 12 * Math.sin(x * 31 - y * 21);
            texture += 5 * Math.sin(px * 7.31 + py * 9.17);

            /* Relief des cratères */

            crateres.forEach(cratere => {

                const dx = x - cratere[0];
                const dy = y - cratere[1];

                const distance = Math.sqrt(dx * dx + dy * dy);

                const rapport = distance / cratere[2];

                if (rapport < 1) {

                    texture -= 38 * (1 - rapport);

                } else if (rapport < 1.15) {

                    texture += 18 * (1.15 - rapport) / 0.15;
                }
            });

            /* Éclairage du disque lunaire */

            const eclairage = Math.max(
                0,
                x * lumiereX + z * lumiereZ
            );

            const luminosite =
                texture * (
                    0.045 + 0.955 * Math.pow(eclairage, 0.5)
                );

            const index = (py * taille + px) * 4;

            const gris = Math.max(
                0,
                Math.min(255, luminosite)
            );

            image.data[index] = gris;
            image.data[index + 1] = gris;
            image.data[index + 2] = gris;
            image.data[index + 3] = 255;
        }
    }

    ctx.putImageData(image, 0, 0);

    conteneur.replaceChildren(canvas);
}

/* Application du rendu graphique */

function actualiserVisuelsLunaires() {

    if (!moteurDisponible()) return;

    const luneAccueil =
        document.querySelector("#accueil .lune-visuelle");

    if (
        luneAccueil &&
        !luneAccueil.querySelector("canvas")
    ) {

        dessinerDisqueLunaire(luneAccueil, new Date());
    }

    const luneSimulation =
        document.querySelector("#simulation .lune-visuelle");

    if (
        luneSimulation &&
        !luneSimulation.querySelector("canvas")
    ) {

        const date = new Date($("date-simulation").value);

        if (Number.isFinite(date.getTime())) {

            dessinerDisqueLunaire(luneSimulation, date);
        }
    }
}

/* Actualisation automatique des visuels */

const observateurLunaire = new MutationObserver(
    actualiserVisuelsLunaires
);

observateurLunaire.observe($("accueil"), {
    childList: true,
    subtree: true
});

observateurLunaire.observe($("resultat-simulation"), {
    childList: true,
    subtree: true
});

actualiserVisuelsLunaires();

/* =========================================
   CALENDRIER ANNUEL ET EXPORT CSV
   ========================================= */

$("calendrier").insertAdjacentHTML("beforeend", `

    <div class="panneau">

        <h3>Calendrier lunaire annuel</h3>

        <div class="commandes-calendrier">

            <button id="annee-precedente">❮</button>

            <input id="choix-annee"
                   type="number"
                   min="1900"
                   max="2100"
                   value="${new Date().getFullYear()}"
                   aria-label="Année du calendrier">

            <button id="annee-suivante">❯</button>

            <button id="afficher-annee">
                Afficher l'année
            </button>

        </div>

        <div id="calendrier-annuel"
             class="calendrier-annuel">
        </div>

    </div>

    <div class="panneau">

        <h3>Exportation des données</h3>

        <div class="commandes-calendrier">

            <button id="export-mois">
                Exporter le mois (CSV)
            </button>

            <button id="export-annee">
                Exporter l'année (CSV)
            </button>

        </div>

    </div>

`);

/* Génération du calendrier sur 12 mois */

function afficherCalendrierAnnuel() {

    const annee = Number($("choix-annee").value);
    const conteneur = $("calendrier-annuel");

    if (!moteurDisponible()) {

        conteneur.textContent =
            "Moteur astronomique indisponible.";

        return;
    }

    if (
        !Number.isInteger(annee) ||
        annee < 1900 ||
        annee > 2100
    ) {

        conteneur.textContent =
            "Sélectionnez une année entre 1900 et 2100.";

        return;
    }

    conteneur.replaceChildren();

    for (let mois = 0; mois < 12; mois++) {

        const carte = document.createElement("article");
        carte.className = "mois-annuel";

        const titre = document.createElement("h3");

        titre.textContent =
            new Date(annee, mois, 1)
                .toLocaleDateString("fr-FR", {
                    month: "long"
                });

        carte.appendChild(titre);

        const grille = document.createElement("div");
        grille.className = "mini-calendrier";

        JOURS.forEach(jour => {

            const entete = document.createElement("span");

            entete.className = "mini-entete";
            entete.textContent = jour.charAt(0);

            grille.appendChild(entete);
        });

        const decalage =
            (new Date(annee, mois, 1).getDay() + 6) % 7;

        for (let vide = 0; vide < decalage; vide++) {

            grille.appendChild(
                document.createElement("span")
            );
        }

        const total =
            new Date(annee, mois + 1, 0).getDate();

        for (let jour = 1; jour <= total; jour++) {

            const date = new Date(annee, mois, jour, 12);
            const lune = calculerPhaseSimple(date);

            const cellule = document.createElement("button");

            cellule.type = "button";
            cellule.className = "mini-jour";

            cellule.innerHTML = `
                <span>${jour}</span>
                <span>${lune.symbole}</span>
            `;

            cellule.title =
                `${cleDate(date)} — ${lune.phase}
                 — ${arrondir(lune.illumination)} %`;

            cellule.setAttribute(
                "aria-label",
                cellule.title
            );

            cellule.addEventListener("click", () => {

                moisAffiche = new Date(annee, mois, 1);
                dateSelectionnee = date;

                afficherCalendrier();

                $("detail-calendrier").scrollIntoView({
                    behavior: "smooth",
                    block: "center"
                });
            });

            grille.appendChild(cellule);
        }

        carte.appendChild(grille);
        conteneur.appendChild(carte);
    }
}

/* Navigation annuelle */

function changerAnnee(delta) {

    const champ = $("choix-annee");
    const annee = Number(champ.value) + delta;

    if (annee < 1900 || annee > 2100) return;

    champ.value = annee;

    afficherCalendrierAnnuel();
}

$("annee-precedente").addEventListener(
    "click", () => changerAnnee(-1)
);

$("annee-suivante").addEventListener(
    "click", () => changerAnnee(1)
);

$("afficher-annee").addEventListener(
    "click", afficherCalendrierAnnuel
);

/* Export des données compatible Excel */

function exporterCSV(annee, mois = null) {

    if (!moteurDisponible()) {

        alert("Moteur astronomique indisponible.");

        return;
    }

    if (
        !Number.isInteger(annee) ||
        annee < 1900 ||
        annee > 2100
    ) {

        alert("Sélectionnez une année valide.");

        return;
    }

    const lignes = [
        "Date;Phase lunaire;Illumination (%);Distance (km)"
    ];

    const premierMois = mois === null ? 0 : mois;
    const dernierMois = mois === null ? 11 : mois;

    for (let m = premierMois; m <= dernierMois; m++) {

        const total =
            new Date(annee, m + 1, 0).getDate();

        for (let jour = 1; jour <= total; jour++) {

            const date = new Date(annee, m, jour, 12);
            const lune = calculerPhaseSimple(date);

            lignes.push([
                date.toLocaleDateString("fr-FR"),
                lune.phase,
                lune.illumination.toFixed(2).replace(".", ","),
                Math.round(lune.distance)
            ].join(";"));
        }
    }

    const fichier = new Blob(
        ["\uFEFF" + lignes.join("\r\n")],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(fichier);
    const lien = document.createElement("a");

    const suffixe = mois === null
        ? annee
        : `${annee}-${String(mois + 1).padStart(2, "0")}`;

    lien.href = url;
    lien.download = `SELENORY_${suffixe}.csv`;

    document.body.appendChild(lien);

    lien.click();
    lien.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

$("export-mois").addEventListener("click", () => {

    exporterCSV(
        moisAffiche.getFullYear(),
        moisAffiche.getMonth()
    );
});

$("export-annee").addEventListener("click", () => {

    exporterCSV(Number($("choix-annee").value));
});

/* =========================================
   PHÉNOMÈNES ASTRONOMIQUES ANNUELS
   ========================================= */

$("ephemerides").insertAdjacentHTML("beforeend", `

    <div class="panneau">

        <h3>Phénomènes astronomiques annuels</h3>

        <div class="commandes-calendrier">

            <label for="annee-phenomenes">Année UTC</label>

            <input id="annee-phenomenes"
                   type="number"
                   min="1900"
                   max="2100"
                   value="${new Date().getUTCFullYear()}">

            <button id="calculer-phenomenes">
                Calculer
            </button>

        </div>

        <h3>Éclipses lunaires et solaires</h3>

        <div class="tableau-responsive">

            <table class="tableau">

                <thead>
                    <tr>
                        <th>Phénomène</th>
                        <th>Type</th>
                        <th>Date</th>
                        <th>Heure maximale</th>
                    </tr>
                </thead>

                <tbody id="tableau-eclipses">
                    <tr>
                        <td colspan="4">Calcul en attente...</td>
                    </tr>
                </tbody>

            </table>

        </div>

        <p>
            Les éclipses répertoriées sont mondiales.
            Leur visibilité locale n'est pas garantie.
        </p>

        <small>
            Ne regardez jamais directement le Soleil sans
            protection spécialement conçue pour son observation.
            <a href="https://science.nasa.gov/eclipses/safety/"
               target="_blank" rel="noopener noreferrer">
                Consignes de sécurité de la NASA
            </a>
        </small>

    </div>

    <div class="panneau">

        <h3>Périgées et apogées lunaires</h3>

        <div class="tableau-responsive">

            <table class="tableau">

                <thead>
                    <tr>
                        <th>Événement</th>
                        <th>Date</th>
                        <th>Heure</th>
                        <th>Distance</th>
                    </tr>
                </thead>

                <tbody id="tableau-apsides">
                    <tr>
                        <td colspan="4">Calcul en attente...</td>
                    </tr>
                </tbody>

            </table>

        </div>

        <p>
            Périgée : point de l'orbite où la Lune
            est la plus proche de la Terre.
        </p>

        <p>
            Apogée : point de l'orbite où la Lune
            est la plus éloignée de la Terre.
        </p>

    </div>

`);

function traduireEclipse(type) {

    const types = {
        penumbral: "Pénombrale",
        partial: "Partielle",
        annular: "Annulaire",
        total: "Totale"
    };

    return types[type] || "Non déterminé";
}

function afficherPhenomenes() {

    const annee = Number($("annee-phenomenes").value);

    const tableauEclipses = $("tableau-eclipses");
    const tableauApsides = $("tableau-apsides");

    if (!moteurDisponible()) return;

    if (
        !Number.isInteger(annee) ||
        annee < 1900 ||
        annee > 2100
    ) {

        alert("Choisissez une année entre 1900 et 2100.");

        return;
    }

    const debut = new Date(Date.UTC(annee, 0, 1));
    const fin = new Date(Date.UTC(annee + 1, 0, 1));

    const eclipses = [];

    /* Éclipses lunaires */

    let lunaire = Astronomy.SearchLunarEclipse(debut);

    while (lunaire && lunaire.peak.date < fin) {

        eclipses.push({
            nom: "Éclipse lunaire",
            type: traduireEclipse(lunaire.kind),
            date: lunaire.peak.date
        });

        lunaire = Astronomy.NextLunarEclipse(lunaire.peak);
    }

    /* Éclipses solaires */

    let solaire =
        Astronomy.SearchGlobalSolarEclipse(debut);

    while (solaire && solaire.peak.date < fin) {

        eclipses.push({
            nom: "Éclipse solaire",
            type: traduireEclipse(solaire.kind),
            date: solaire.peak.date
        });

        solaire =
            Astronomy.NextGlobalSolarEclipse(solaire.peak);
    }

    /* Classement chronologique */

    eclipses.sort((a, b) => a.date - b.date);

    tableauEclipses.replaceChildren();

    eclipses.forEach(eclipse => {

        const ligne = document.createElement("tr");

        ligne.innerHTML = `
            <td>${eclipse.nom}</td>
            <td>${eclipse.type}</td>
            <td>${formaterDate(eclipse.date)}</td>
            <td>${formaterHeure(eclipse.date)}</td>
        `;

        tableauEclipses.appendChild(ligne);
    });

    /* Périgées et apogées */

    tableauApsides.replaceChildren();

    let apside = Astronomy.SearchLunarApsis(debut);

    while (apside && apside.time.date < fin) {

        const type =
            apside.kind === Astronomy.ApsisKind.Pericenter
                ? "Périgée"
                : "Apogée";

        const ligne = document.createElement("tr");

        ligne.innerHTML = `
            <td>${type}</td>
            <td>${formaterDate(apside.time.date)}</td>
            <td>${formaterHeure(apside.time.date)}</td>
            <td>${arrondir(apside.dist_km, 0)} km</td>
        `;

        tableauApsides.appendChild(ligne);

        apside = Astronomy.NextLunarApsis(apside);
    }

}

$("calculer-phenomenes").addEventListener(
    "click",
    afficherPhenomenes
);

document.querySelector('[data-page="ephemerides"]')
    .addEventListener("click", afficherPhenomenes);

/* =========================================
   GRAPHIQUES ASTRONOMIQUES
   ========================================= */

$("calendrier").insertAdjacentHTML("beforeend", `

    <div class="panneau" id="panneau-graphiques">

        <h3>Évolution de l'illumination lunaire</h3>

        <canvas id="graphique-illumination"
                width="900"
                height="280"
                role="img"
                aria-label="Graphique mensuel de l'illumination lunaire">
        </canvas>

        <h3>Évolution de la distance Terre-Lune</h3>

        <canvas id="graphique-distance"
                width="900"
                height="280"
                role="img"
                aria-label="Graphique mensuel de la distance Terre-Lune">
        </canvas>

        <small>Mesures calculées à midi, heure locale.</small>

    </div>

`);

function tracerGraphique(canvas, valeurs, minimum, maximum, unite) {

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    const largeur = canvas.width;
    const hauteur = canvas.height;

    const margeGauche = 100;
    const margeDroite = 25;
    const margeHaut = 25;
    const margeBas = 40;

    const zoneLargeur =
        largeur - margeGauche - margeDroite;

    const zoneHauteur =
        hauteur - margeHaut - margeBas;

    ctx.clearRect(0, 0, largeur, hauteur);

    ctx.font = "13px Arial";

    /* Lignes horizontales et échelle */

    for (let i = 0; i <= 5; i++) {

        const valeur =
            maximum - (maximum - minimum) * i / 5;

        const y = margeHaut + zoneHauteur * i / 5;

        ctx.strokeStyle = "#334155";

        ctx.beginPath();
        ctx.moveTo(margeGauche, y);
        ctx.lineTo(largeur - margeDroite, y);
        ctx.stroke();

        ctx.fillStyle = "#94a3b8";

        ctx.textAlign = "right";

        ctx.fillText(
            Math.round(valeur).toLocaleString("fr-FR") + " " + unite,
            margeGauche - 8,
            y + 4
        );
    }

    /* Axe horizontal : jours du mois */

    ctx.textAlign = "center";

    valeurs.forEach((valeur, index) => {

        const x =
            margeGauche + index / (valeurs.length - 1) * zoneLargeur;

        if (index % 5 === 0 || index === valeurs.length - 1) {

            ctx.fillStyle = "#94a3b8";

            ctx.fillText(
                String(index + 1),
                x,
                hauteur - 15
            );
        }
    });

    /* Courbe des données */

    ctx.strokeStyle = "#60a5fa";
    ctx.lineWidth = 3;

    ctx.beginPath();

    valeurs.forEach((valeur, index) => {

        const x =
            margeGauche + index / (valeurs.length - 1) * zoneLargeur;

        const y =
            margeHaut +
            (maximum - valeur) / (maximum - minimum) * zoneHauteur;

        if (index === 0) {

            ctx.moveTo(x, y);

        } else {

            ctx.lineTo(x, y);
        }
    });

    ctx.stroke();

    /* Points de mesure */

    valeurs.forEach((valeur, index) => {

        const x =
            margeGauche + index / (valeurs.length - 1) * zoneLargeur;

        const y =
            margeHaut +
            (maximum - valeur) / (maximum - minimum) * zoneHauteur;

        ctx.fillStyle = "#93c5fd";

        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();
    });

}

function afficherGraphiquesLunaires() {

    if (!moteurDisponible()) return;

    const annee = moisAffiche.getFullYear();
    const mois = moisAffiche.getMonth();

    const total =
        new Date(annee, mois + 1, 0).getDate();

    const illuminations = [];
    const distances = [];

    for (let jour = 1; jour <= total; jour++) {

        const date = new Date(annee, mois, jour, 12);
        const lune = calculerPhaseSimple(date);

        illuminations.push(lune.illumination);
        distances.push(lune.distance);
    }

    tracerGraphique(
        $("graphique-illumination"),
        illuminations,
        0,
        100,
        "%"
    );

    const minimum =
        Math.floor(Math.min(...distances) / 5000) * 5000;

    const maximum =
        Math.max(
            minimum + 5000,
            Math.ceil(Math.max(...distances) / 5000) * 5000
        );

    tracerGraphique(
        $("graphique-distance"),
        distances,
        minimum,
        maximum,
        "km"
    );
}

/* Actualisation au changement de mois */

const observateurGraphiques = new MutationObserver(
    afficherGraphiquesLunaires
);

observateurGraphiques.observe($("titre-calendrier"), {
    childList: true,
    subtree: true
});

afficherGraphiquesLunaires();
/* Impression des calendriers */

$("calendrier-annuel").closest(".panneau").id =
    "panneau-annuel";

$("calendrier").insertAdjacentHTML("beforeend", `

    <div class="panneau">

        <h3>Impression et export PDF</h3>

        <div class="commandes-calendrier">

            <button id="imprimer-mois">
                Imprimer le mois
            </button>

            <button id="imprimer-annee">
                Imprimer l'année
            </button>

        </div>

    </div>

`);

$("imprimer-mois").addEventListener("click", () => {

    document.body.classList.add("impression-mois");

    window.print();
});

$("imprimer-annee").addEventListener("click", () => {

    const annee = Number($("choix-annee").value);

    if (
        !moteurDisponible() ||
        !Number.isInteger(annee) ||
        annee < 1900 ||
        annee > 2100
    ) {

        alert("Sélectionnez une année valide.");

        return;
    }

    afficherCalendrierAnnuel();

    document.body.classList.add("impression-annee");

    window.print();
});

window.addEventListener("afterprint", () => {

    document.body.classList.remove(
        "impression-mois",
        "impression-annee"
    );
});
