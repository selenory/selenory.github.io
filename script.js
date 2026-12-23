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
