/* SÉLÉNORY - Moteur astronomique */

"use strict";

const maintenant = new Date();

const dateFormatee = maintenant.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
});

console.log("SÉLÉNORY - Moteur initialisé");
console.log(dateFormatee);
/* Gestion des onglets */

const onglets = document.querySelectorAll(".onglet");
const pages = document.querySelectorAll(".page");

onglets.forEach(onglet => {
    onglet.addEventListener("click", () => {

        onglets.forEach(bouton => {
            bouton.classList.remove("actif");
        });

        pages.forEach(page => {
            page.hidden = true;
        });

        onglet.classList.add("actif");

        const pageActive = onglet.dataset.page;
        document.getElementById(pageActive).hidden = false;

    });
});

/* Affichage de la date actuelle */

document.getElementById("date-actuelle").textContent = dateFormatee;
/* Calculs astronomiques */

function calculerLune(date) {

    const angle = Astronomy.MoonPhase(date);

    const info = Astronomy.Illumination(
        Astronomy.Body.Moon,
        date
    );

    const phases = [
        "Nouvelle lune",
        "Premier croissant",
        "Premier quartier",
        "Gibbeuse croissante",
        "Pleine lune",
        "Gibbeuse décroissante",
        "Dernier quartier",
        "Dernier croissant"
    ];

    const symboles = [
        "🌑", "🌒", "🌓", "🌔",
        "🌕", "🌖", "🌗", "🌘"
    ];

    const indice = Math.round(angle / 45) % 8;

    const derniereNouvelleLune =
        Astronomy.SearchMoonPhase(0, date, -35);

    const age = derniereNouvelleLune
        ? (date - derniereNouvelleLune.date) / 86400000
        : null;

    return {
        phase: phases[indice],
        symbole: symboles[indice],
        illumination: info.phase_fraction * 100,
        distance: info.geo_dist * 149597870.7,
        age: age,
        prochainePleineLune:
            Astronomy.SearchMoonPhase(180, date, 35),
        prochaineNouvelleLune:
            Astronomy.SearchMoonPhase(0, date, 35)
    };
}

/* Tableau de bord lunaire */

function afficherLune() {

    const accueil = document.getElementById("accueil");

    if (typeof Astronomy === "undefined") {
        accueil.textContent = "Moteur astronomique indisponible.";
        return;
    }

    const date = new Date();
    const lune = calculerLune(date);

    const formatDate = evenement => evenement
        ? evenement.date.toLocaleString("fr-FR")
        : "Indisponible";

    accueil.innerHTML = `
        <h2>Phase lunaire du jour</h2>

        <p>${date.toLocaleDateString("fr-FR")}</p>

        <div class="lune-visuelle">
            ${lune.symbole}
        </div>

        <h2>${lune.phase}</h2>

        <div class="indicateurs">

            <article class="indicateur">
                <h3>Illumination</h3>
                <p>${lune.illumination.toFixed(1)} %</p>
            </article>

            <article class="indicateur">
                <h3>Âge lunaire</h3>
                <p>${lune.age === null
                    ? "Indisponible"
                    : lune.age.toFixed(2) + " jours"}</p>
            </article>

            <article class="indicateur">
                <h3>Distance Terre-Lune</h3>
                <p>${Math.round(lune.distance)
                    .toLocaleString("fr-FR")} km</p>
            </article>

            <article class="indicateur">
                <h3>Prochaine pleine lune</h3>
                <p>${formatDate(lune.prochainePleineLune)}</p>
            </article>

            <article class="indicateur">
                <h3>Prochaine nouvelle lune</h3>
                <p>${formatDate(lune.prochaineNouvelleLune)}</p>
            </article>

        </div>

        <small>
            Calculs astronomiques géocentriques.
            Phase indicative sur huit catégories.
            Horaires locaux de votre appareil.
        </small>
    `;
}

afficherLune();

setInterval(afficherLune, 60000);
