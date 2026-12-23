"use strict";

/* SÉLÉNORY v0.2.0 : observation et espace pédagogique. */
(() => {
    const byId = id => document.getElementById(id);
    const ephemerides = byId("ephemerides");
    const connaissances = byId("connaissances");

    ephemerides.querySelector("h2").insertAdjacentHTML("afterend", `
        <section class="panneau observation-panel">
            <h3>Observer la Lune maintenant</h3>
            <p id="observation-date" class="observation-muted"></p>
            <div class="observation-grid">
                <article class="observation-card"><h4>Diamètre apparent</h4>
                    <p id="obs-diametre">—</p><small>Taille dans le ciel (géocentrique)</small></article>
                <article class="observation-card"><h4>Libration en longitude</h4>
                    <p id="obs-libration-lon">—</p></article>
                <article class="observation-card"><h4>Libration en latitude</h4>
                    <p id="obs-libration-lat">—</p></article>
                <article class="observation-card"><h4>Hauteur de la Lune</h4>
                    <p id="obs-altitude">—</p><small>Angle au-dessus ou au-dessous de l'horizon</small></article>
                <article class="observation-card"><h4>Azimut</h4>
                    <p id="obs-azimut">—</p><small>Direction depuis le nord géographique</small></article>
                <article class="observation-card"><h4>Hauteur du Soleil</h4>
                    <p id="obs-soleil">—</p></article>
            </div>
            <div id="obs-direction" class="observation-direction" hidden>
                <div class="obs-compass" aria-hidden="true">
                    <span class="obs-n">N</span><span class="obs-e">E</span>
                    <span class="obs-s">S</span><span class="obs-w">O</span>
                    <div class="obs-needle" id="obs-needle"><i></i></div>
                </div>
                <div><h4 id="obs-direction-label"></h4>
                    <p id="obs-visibility"></p>
                    <small>Conditions météorologiques et relief non pris en compte.</small>
                </div>
            </div>
            <p id="obs-position-message" aria-live="polite"></p>
            <button type="button" id="obs-refresh">Actualiser l'observation</button>
            <button type="button" id="obs-config">Configurer ma position</button>
        </section>
    `);

    const cardinal = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"];
    const cardinalLong = ["Nord", "Nord-est", "Est", "Sud-est", "Sud", "Sud-ouest", "Ouest", "Nord-ouest"];

    function updateObservation() {
        const date = new Date();
        byId("observation-date").textContent =
            formaterDate(date) + " à " + formaterHeure(date);
        byId("obs-direction").hidden = true;
        for (const id of ["obs-altitude","obs-azimut","obs-soleil"]) byId(id).textContent = "—";

        if (!moteurDisponible()) {
            byId("obs-position-message").textContent =
                "Le moteur astronomique est indisponible.";
            return;
        }

        try {
            const libration = Astronomy.Libration(date);
            byId("obs-diametre").textContent =
                arrondir(libration.diam_deg * 60, 2) + "′";
            byId("obs-libration-lon").textContent =
                arrondir(libration.elon, 2) + "°";
            byId("obs-libration-lat").textContent =
                arrondir(libration.elat, 2) + "°";

            if (!positionValide()) {
                byId("obs-position-message").textContent =
                    "Renseignez votre position dans Paramètres pour calculer la direction locale de la Lune.";
                return;
            }

            const observer = new Astronomy.Observer(
                preferences.latitude, preferences.longitude, 0
            );
            const moonEq = Astronomy.Equator(
                Astronomy.Body.Moon, date, observer, true, true
            );
            const sunEq = Astronomy.Equator(
                Astronomy.Body.Sun, date, observer, true, true
            );
            const moon = Astronomy.Horizon(
                date, observer, moonEq.ra, moonEq.dec, "normal"
            );
            const sun = Astronomy.Horizon(
                date, observer, sunEq.ra, sunEq.dec, "normal"
            );
            const direction = Math.round(moon.azimuth / 45) % 8;
            byId("obs-altitude").textContent = arrondir(moon.altitude, 1) + "°";
            byId("obs-azimut").textContent =
                arrondir(moon.azimuth, 1) + "° " + cardinal[direction];
            byId("obs-soleil").textContent = arrondir(sun.altitude, 1) + "°";
            byId("obs-needle").style.transform =
                "rotate(" + moon.azimuth + "deg)";
            byId("obs-direction-label").textContent =
                "Direction : " + cardinalLong[direction];
            byId("obs-visibility").textContent = moon.altitude > 0
                ? "Le centre de la Lune est au-dessus de l’horizon théorique."
                : "Le centre de la Lune est sous l’horizon théorique.";
            byId("obs-direction").hidden = false;
            byId("obs-position-message").textContent =
                "Calcul de position topocentrique avec une altitude d’observation supposée nulle.";
        } catch (error) {
            byId("obs-position-message").textContent =
                "Impossible de calculer la position. Vérifiez vos paramètres.";
            console.warn("Observation SÉLÉNORY", error);
        }
    }

    byId("obs-refresh").addEventListener("click", updateObservation);
    byId("obs-config").addEventListener("click", () => afficherPage("parametres"));
    document.querySelector('[data-page="ephemerides"]')
        .addEventListener("click", updateObservation);
    setInterval(() => {
        if (!ephemerides.hidden) updateObservation();
    }, 60000);

    connaissances.insertAdjacentHTML("beforeend", `
        <section class="panneau knowledge-panel">
            <h3>Le guide de l'observateur</h3>
            <details>
                <summary>Pourquoi voit-on toujours presque la même face ?</summary>
                <p>La rotation de la Lune sur elle-même est synchronisée avec son orbite autour de la Terre. De petites oscillations apparentes, dites librations, nous permettent d'apercevoir un peu au-delà de cette face moyenne.</p>
            </details>
            <details>
                <summary>Pourquoi ne voit-on pas une éclipse chaque mois ?</summary>
                <p>L'orbite lunaire est inclinée par rapport au plan dans lequel la Terre tourne autour du Soleil. L'alignement nécessaire à une éclipse ne se produit donc que lors de certaines nouvelles ou pleines lunes.</p>
            </details>
            <details>
                <summary>Pourquoi la Lune semble-t-elle parfois plus grande ?</summary>
                <p>L'orbite de la Lune est elliptique : sa distance à la Terre varie. Son diamètre apparent augmente lorsqu'elle est plus proche. L'impression d'une Lune très grande près de l'horizon est aussi un phénomène perceptif.</p>
            </details>
            <details>
                <summary>La Lune est-elle visible en plein jour ?</summary>
                <p>Oui, selon sa phase et sa position, la Lune peut être observable de jour. Sa présence au-dessus de l'horizon ne garantit cependant pas qu'elle sera visible à cause du ciel lumineux ou des nuages.</p>
            </details>
            <details>
                <summary>Quand observer les cratères lunaires ?</summary>
                <p>Près des quartiers, la frontière entre lumière et ombre met en évidence les reliefs. À la pleine lune, l'éclairage plus frontal fait moins ressortir leurs ombres.</p>
            </details>
            <h3>Glossaire</h3>
            <dl class="observation-glossary">
                <dt>Illumination</dt><dd>Part du disque lunaire visible éclairée par le Soleil.</dd>
                <dt>Libration</dt><dd>Oscillation apparente de la face de la Lune tournée vers la Terre.</dd>
                <dt>Azimut</dt><dd>Angle horizontal mesuré depuis le nord, vers l'est.</dd>
                <dt>Hauteur</dt><dd>Angle du corps céleste par rapport à l'horizon.</dd>
                <dt>Périgée et apogée</dt><dd>Distances respectivement minimale et maximale sur une portion de l'orbite lunaire.</dd>
                <dt>Lunaison</dt><dd>Cycle compris entre deux nouvelles lunes successives, environ 29,5 jours en moyenne.</dd>
            </dl>
            <h3>Pour aller plus loin</h3>
            <ul class="observation-sources">
                <li><a href="https://science.nasa.gov/moon/facts/" target="_blank" rel="noopener noreferrer">NASA — Faits sur la Lune</a></li>
                <li><a href="https://science.nasa.gov/moon/daily-moon-guide/" target="_blank" rel="noopener noreferrer">NASA — Guide d'observation lunaire</a></li>
                <li><a href="https://aa.usno.navy.mil/faq/moon_phases" target="_blank" rel="noopener noreferrer">US Naval Observatory — Phases et illumination</a></li>
                <li><a href="https://science.nasa.gov/eclipses/safety/" target="_blank" rel="noopener noreferrer">NASA — Sécurité lors des éclipses solaires</a></li>
            </ul>
        </section>

        <section class="panneau knowledge-panel">
            <h3>Testez vos connaissances</h3>
            <form id="quiz-lunaire"></form>
            <p id="quiz-resultat" aria-live="polite"></p>
        </section>
    `);

    const quiz = [
        { q:"Pourquoi la Lune présente-t-elle des phases ?", a:["Elle change réellement de forme.","Nous observons différentes portions éclairées par le Soleil.","Elle émet sa propre lumière."], c:1, e:"La Lune réfléchit la lumière solaire. La géométrie Soleil–Terre–Lune change au fil de son orbite." },
        { q:"Quelle est la durée moyenne d’une lunaison ?", a:["7 jours","29,5 jours","365 jours"], c:1, e:"Une lunaison dure environ 29,5 jours entre deux nouvelles lunes." },
        { q:"Comment appelle-t-on le point où la Lune est le plus proche de la Terre ?", a:["Apogée","Périgée","Équinoxe"], c:1, e:"Au périgée, la distance Terre–Lune atteint un minimum local." },
        { q:"La Lune peut-elle être visible en journée ?", a:["Oui","Non","Uniquement pendant une éclipse"], c:0, e:"La Lune est parfois au-dessus de l’horizon en plein jour." },
        { q:"Que mesure l’azimut ?", a:["La distance","La direction par rapport au nord","Le pourcentage éclairé"], c:1, e:"L’azimut indique la direction horizontale, en degrés depuis le nord." }
    ];

    const form = byId("quiz-lunaire");
    quiz.forEach((question, index) => {
        const field = document.createElement("fieldset");
        const legend = document.createElement("legend");
        legend.textContent = question.q;
        field.append(legend);
        question.a.forEach((answer, answerIndex) => {
            const label = document.createElement("label");
            const input = document.createElement("input");
            input.type = "radio";
            input.name = "question-" + index;
            input.value = answerIndex;
            input.required = true;
            label.append(input, document.createTextNode(answer));
            field.append(label);
        });
        const feedback = document.createElement("p");
        feedback.id = "quiz-feedback-" + index;
        feedback.className = "quiz-feedback";
        field.append(feedback);
        form.append(field);
    });
    const check = document.createElement("button");
    check.type = "submit";
    check.textContent = "Corriger le quiz";
    const reset = document.createElement("button");
    reset.type = "reset";
    reset.textContent = "Recommencer";
    form.append(check, reset);
    form.addEventListener("submit", event => {
        event.preventDefault();
        const data = new FormData(form);
        let score = 0;
        quiz.forEach((question, index) => {
            const correct = Number(data.get("question-" + index)) === question.c;
            if (correct) score++;
            byId("quiz-feedback-" + index).textContent =
                (correct ? "Bonne réponse. " : "Réponse correcte : " + question.a[question.c] + ". ") + question.e;
        });
        byId("quiz-resultat").textContent = "Résultat : " + score + " / " + quiz.length;
    });
    form.addEventListener("reset", () => {
        quiz.forEach((_, index) => byId("quiz-feedback-" + index).textContent = "");
        byId("quiz-resultat").textContent = "";
    });
})();
