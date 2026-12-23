"use strict";

/* SÉLÉNORY 1.0.0 – précision, navigation et maintenance. */
(() => {
    const id = name => document.getElementById(name);

    /* Les noms de quartiers représentent un instant, non plusieurs jours.
       Utiliser la catégorie croissante/décroissante entre les événements,
       en conservant le symbole simplifié pour le calendrier. */
    const phaseOriginale = calculerPhaseSimple;
    calculerPhaseSimple = function(date) {
        const lune = phaseOriginale(date);
        const angle = ((lune.angle % 360) + 360) % 360;
        if (angle === 0) lune.phase = "Nouvelle lune";
        else if (angle < 90) lune.phase = "Premier croissant";
        else if (angle === 90) lune.phase = "Premier quartier";
        else if (angle < 180) lune.phase = "Gibbeuse croissante";
        else if (angle === 180) lune.phase = "Pleine lune";
        else if (angle < 270) lune.phase = "Gibbeuse décroissante";
        else if (angle === 270) lune.phase = "Dernier quartier";
        else lune.phase = "Dernier croissant";
        return lune;
    };

    /* Toutes les fiches du calendrier représentent midi local, y compris
       lorsque l’utilisateur clique sur Aujourd’hui. */
    const detailOriginal = afficherDetailCalendrier;
    afficherDetailCalendrier = function(date) {
        return detailOriginal(new Date(
            date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0
        ));
    };

    // Les dates des phases exactes continuent d'être calculées séparément.
    afficherAccueil();

    /* Navigation via ancre URL, partage d'un onglet et retour arrière. */
    const tabs = [...document.querySelectorAll(".onglet")];
    const valid = new Set(tabs.map(tab => tab.dataset.page));
    let changingHash = false;
    tabs.forEach(tab => tab.addEventListener("click", () => {
        if(changingHash) return;
        const hash = "#" + tab.dataset.page;
        if(location.hash !== hash) history.pushState(null, "", hash);
    }));
    function showHash() {
        const name = location.hash.slice(1);
        const target = valid.has(name) ? name : "accueil";
        const tab = tabs.find(item => item.dataset.page === target);
        if (!tab) return;
        changingHash = true;
        try { tab.click(); } finally { changingHash = false; }
    }
    window.addEventListener("popstate", showHash);
    window.addEventListener("hashchange", showHash);
    if(location.hash) showHash();

    /* Vérification des mises à jour de la PWA. */
    const settings = id("parametres");
    settings.insertAdjacentHTML("beforeend", `
        <section class="panneau release-panel">
            <h3>Version et maintenance</h3>
            <p><strong>SÉLÉNORY 1.0.0</strong> — publiée par le projet SÉLÉNORY.</p>
            <p id="release-update-status" aria-live="polite">
                Vérifiez les mises à jour lorsque vous êtes en ligne.
            </p>
            <button type="button" id="release-check-update">Vérifier les mises à jour</button>
            <button type="button" id="release-apply-update" hidden>Appliquer la mise à jour</button>
            <p><a href="https://github.com/selenory/selenory.github.io/blob/main/CHANGELOG.md" target="_blank" rel="noopener noreferrer">Historique des versions</a></p>
        </section>

        <section class="panneau release-panel">
            <h3>Précision des données</h3>
            <p>Les phases sont calculées à partir de la position de la Lune et du Soleil. Les quatre phases principales ont des instants précis, indiqués dans les éphémérides.</p>
            <p>Le disque lunaire et les icônes du calendrier sont des illustrations simplifiées. Les phases quotidiennes sont calculées à midi local.</p>
            <p>Les observations locales ne prennent pas en compte la météo, le relief ou l'altitude réelle. Ne déduisez jamais la visibilité d'une éclipse solaire de son heure maximale mondiale.</p>
            <p><a href="https://aa.usno.navy.mil/calculated/moon/phases?date=2026-12-01&amp;format=t&amp;nump=5&amp;submit=Get+Data" target="_blank" rel="noopener noreferrer">Vérifier les phases auprès de l'US Naval Observatory</a></p>
        </section>
    `);

    const status = id("release-update-status");
    const check = id("release-check-update");
    const apply = id("release-apply-update");
    let registration = null;
    let userRequestedReload = false;

    function displayUpdate() {
        if (!registration) return;
        if (registration.waiting) {
            apply.hidden = false;
            status.textContent = "Une nouvelle version est prête à être activée.";
        } else {
            apply.hidden = true;
        }
    }

    if ("serviceWorker" in navigator) {
        navigator.serviceWorker.ready.then(reg => {
            registration = reg;
            displayUpdate();
            reg.addEventListener("updatefound", () => {
                const worker=reg.installing;
                if (!worker) return;
                status.textContent = "Téléchargement de la mise à jour…";
                worker.addEventListener("statechange", () => {
                    if(worker.state==="installed") displayUpdate();
                    if(worker.state==="redundant") status.textContent =
                        "La mise à jour n’a pas pu être préparée.";
                });
            });
        }).catch(() => {
            status.textContent = "La mise en cache n’est pas disponible.";
        });

        navigator.serviceWorker.addEventListener("controllerchange", () => {
            if (userRequestedReload) location.reload();
        });
        check.addEventListener("click", async () => {
            if(!registration) {
                status.textContent = "Le service hors connexion n’est pas encore prêt.";
                return;
            }
            if(!navigator.onLine) {
                status.textContent = "Connectez-vous à Internet pour vérifier les mises à jour.";
                return;
            }
            check.disabled=true;
            try {
                await registration.update();
                if (registration.waiting) displayUpdate();
                else status.textContent = registration.installing
                    ? "Téléchargement de la mise à jour…"
                    : "Aucune mise à jour en attente.";
            } catch {
                status.textContent = "Impossible de vérifier les mises à jour.";
            } finally {check.disabled=false;}
        });
        apply.addEventListener("click", () => {
            if(!registration?.waiting) return;
            userRequestedReload=true;
            registration.waiting.postMessage({type:"SELENORY_ACTIVATE_UPDATE"});
            status.textContent="Activation en cours…";
            apply.disabled=true;
        });
    } else {
        check.disabled=true;
        status.textContent="Ce navigateur ne gère pas les mises à jour hors connexion.";
    }
})();
