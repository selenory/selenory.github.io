"use strict";

/* SÉLÉNORY – installation et état de la connexion. */
(() => {
    const settings = document.getElementById("parametres");
    if (!settings) return;

    const panel = document.createElement("section");
    panel.className = "panneau";
    panel.id = "installation-pwa";
    panel.innerHTML = `
        <h3>Installer SÉLÉNORY</h3>
        <p id="statut-installation" aria-live="polite">
            Vous pouvez installer SÉLÉNORY depuis le menu de votre navigateur
            si celui-ci prend en charge les applications web.
        </p>
        <button id="installer-selenory" type="button" hidden>
            Installer l'application
        </button>
        <p id="statut-connexion" aria-live="polite"></p>
        <p id="statut-hors-ligne" aria-live="polite">
            Initialisation du mode hors connexion…
        </p>
        <small>
            Les fichiers de calcul sont mis en cache sur cet appareil.
            Une première ouverture en ligne est nécessaire.
            La localisation et les préférences restent locales.
        </small>
    `;
    settings.prepend(panel);

    const button = document.getElementById("installer-selenory");
    const installStatus = document.getElementById("statut-installation");
    const connectionStatus = document.getElementById("statut-connexion");
    const offlineStatus = document.getElementById("statut-hors-ligne");

    let promptEvent = null;

    function displayConnection() {
        connectionStatus.textContent = navigator.onLine
            ? "Connexion réseau détectée."
            : "Hors connexion.";
    }

    function installed() {
        return window.matchMedia("(display-mode: standalone)").matches ||
            navigator.standalone === true;
    }

    if (installed()) {
        installStatus.textContent = "SÉLÉNORY est ouvert en mode application.";
    } else {
        installStatus.textContent =
            "Sur Chrome : menu du navigateur, puis Installer si proposé. " +
            "Sur iPhone ou iPad : menu Partager, puis Sur l’écran d’accueil.";
    }

    window.addEventListener("beforeinstallprompt", event => {
        event.preventDefault();
        promptEvent = event;
        button.hidden = false;
        installStatus.textContent =
            "Votre navigateur propose l’installation de SÉLÉNORY.";
    });

    button.addEventListener("click", async () => {
        if (!promptEvent) return;
        const invitation = promptEvent;
        promptEvent = null;
        button.hidden = true;
        try {
            await invitation.prompt();
            const choice = await invitation.userChoice;
            installStatus.textContent = choice.outcome === "accepted"
                ? "Demande d’installation acceptée."
                : "Installation annulée. Vous pouvez réessayer depuis le menu.";
        } catch {
            installStatus.textContent =
                "Installation indisponible. Utilisez le menu du navigateur.";
        }
    });

    window.addEventListener("appinstalled", () => {
        promptEvent = null;
        button.hidden = true;
        installStatus.textContent = "Application installée.";
    });

    window.addEventListener("online", displayConnection);
    window.addEventListener("offline", displayConnection);
    displayConnection();

    if (!("serviceWorker" in navigator)) {
        offlineStatus.textContent =
            "Le mode hors connexion n’est pas pris en charge par ce navigateur.";
        return;
    }

    navigator.serviceWorker.register("./sw.js").then(registration => {
        const worker = registration.installing || registration.waiting;
        if (worker) {
            worker.addEventListener("statechange", () => {
                if (worker.state === "redundant") {
                    offlineStatus.textContent =
                        "Mise en cache interrompue. Ouvrez à nouveau le site en ligne.";
                }
            });
        }
        navigator.serviceWorker.ready.then(() => {
            offlineStatus.textContent =
                "Mode hors connexion préparé. Vérifiez-le après une première ouverture en ligne.";
        });
    }).catch(() => {
        offlineStatus.textContent =
            "Mode hors connexion non activé. Vérifiez votre connexion et réessayez.";
    });
})();
