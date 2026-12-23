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
