"use strict";

/* SÉLÉNORY — fêtes fixes du calendrier français traditionnel.
   Référence : https://calendrier-a-imprimer.fr/fete-du-jour
   Dates de fêtes usuelles, non un calendrier liturgique exhaustif. */
(() => {
    const FETES = [
        ["Jour de l'An", "Basile", "Geneviève", "Odilon", "Édouard", "Mélaine", "Raymond", "Lucien", "Alix", "Guillaume", "Paulin", "Tatiana", "Yvette", "Nina", "Rémi", "Marcel", "Roseline", "Prisca", "Marius", "Sébastien", "Agnès", "Vincent", "Barnard", "François de Sales", "Conversion de Paul", "Paule", "Angèle", "Thomas d'Aquin", "Gildas", "Martine", "Marcelle"],
        ["Ella", "Présentation", "Blaise", "Véronique", "Agathe", "Gaston", "Eugénie", "Jacqueline", "Apolline", "Arnaud", "N.-D. de Lourdes", "Félix", "Béatrice", "Valentin", "Claude", "Julienne", "Alexis", "Bernadette", "Gabin", "Aimée", "Pierre Damien", "Isabelle", "Lazare", "Modeste", "Roméo", "Nestor", "Honorine", "Romain", "Auguste"],
        ["Aubin", "Charles le Bon", "Guénolé", "Casimir", "Olive", "Colette", "Félicité", "Jean de Dieu", "Françoise", "Vivien", "Rosine", "Justine", "Rodrigue", "Mathilde", "Louise", "Bénédicte", "Patrice", "Cyrille", "Joseph", "Herbert", "Clémence", "Léa", "Victorien", "Catherine de Suède", "Annonciation", "Larissa", "Habib", "Gontran", "Gwladys", "Amédée", "Benjamin"],
        ["Hugues", "Sandrine", "Richard", "Isidore", "Irène", "Marcellin", "J.-B. de la Salle", "Julie", "Gautier", "Fulbert", "Stanislas", "Jules", "Ida", "Maxime", "Paterne", "Benoît-Joseph", "Anicet", "Parfait", "Emma", "Odette", "Anselme", "Alexandre", "Georges", "Fidèle", "Marc", "Alida", "Zita", "Valérie", "Catherine de Sienne", "Robert"],
        ["Joseph", "Boris", "Philippe, Jacques", "Sylvain", "Judith", "Prudence", "Gisèle", "Désiré", "Pacôme", "Solange", "Estelle", "Achille", "Rolande", "Matthias", "Denise", "Honoré", "Pascal", "Éric", "Yves", "Bernardin", "Constantin", "Émile", "Didier", "Donatien", "Sophie", "Bérenger", "Augustin", "Germain", "Aymar", "Ferdinand", "Visitation"],
        ["Justin", "Blandine", "Kévin", "Clotilde", "Igor", "Norbert", "Gilbert", "Médard", "Diane", "Landry", "Barnabé", "Guy", "Antoine de Padoue", "Élisée", "Germaine", "J.-F. Régis", "Hervé", "Léonce", "Romuald", "Silvère", "Rodolphe", "Alban", "Audrey", "Jean-Baptiste", "Prosper", "Anthelme", "Fernand", "Irénée", "Pierre, Paul", "Martial"],
        ["Thierry", "Martinien", "Thomas", "Florent", "Antoine", "Mariette", "Raoul", "Thibaut", "Amandine", "Ulrich", "Benoît", "Olivier", "Henri, Joël", "Camille", "Donald", "N.-D. du Mont-Carmel", "Charlotte", "Frédéric", "Arsène", "Marina", "Victor", "Marie-Madeleine", "Brigitte", "Christine", "Jacques", "Anne, Joachim", "Nathalie", "Samson", "Marthe", "Juliette", "Ignace de Loyola"],
        ["Alphonse", "Julien Eymard", "Lydie", "Jean-Marie Vianney", "Abel", "Transfiguration", "Gaétan", "Dominique", "Amour", "Laurent", "Claire", "Clarisse", "Hippolyte", "Évrard", "Marie", "Armel", "Hyacinthe", "Hélène", "Jean Eudes", "Bernard", "Christophe", "Fabrice", "Rose de Lima", "Barthélemy", "Louis", "Natacha", "Monique", "Augustin", "Sabine", "Fiacre", "Aristide"],
        ["Gilles", "Ingrid", "Grégoire", "Rosalie", "Raïssa", "Bertrand", "Reine", "Adrien", "Alain", "Inès", "Adelphe", "Apollinaire", "Aimé", "Croix Glorieuse", "Roland", "Édith", "Renaud", "Nadège", "Émilie", "Davy", "Matthieu", "Maurice", "Constant", "Thècle", "Hermann", "Côme, Damien", "Vincent de Paul", "Venceslas", "Michel", "Jérôme"],
        ["Thérèse de l'E.-J.", "Léger", "Gérard", "François d'Assise", "Fleur", "Bruno", "Serge", "Pélagie", "Denis", "Ghislain", "Firmin", "Wilfried", "Géraud", "Juste", "Thérèse d'Avila", "Edwige", "Baudouin", "Luc", "René", "Adeline", "Céline", "Élodie", "Jean de Capistran", "Florentin", "Crépin", "Dimitri", "Émeline", "Simon, Jude", "Narcisse", "Bienvenue", "Quentin"],
        ["Toussaint", "Défunts", "Hubert", "Charles", "Sylvie", "Bertille", "Carine", "Geoffroy", "Théodore", "Léon", "Martin", "Christian", "Brice", "Sidoine", "Albert", "Marguerite", "Élisabeth", "Aude", "Tanguy", "Edmond", "Présentation de Marie", "Cécile", "Clément", "Flora", "Catherine", "Delphine", "Séverin", "Jacques de la Marche", "Saturnin", "André"],
        ["Florence", "Viviane", "François-Xavier", "Barbara", "Gérald", "Nicolas", "Ambroise", "Immaculée Conception", "Pierre Fourier", "Romaric", "Daniel", "Jeanne-Françoise", "Lucie", "Odile", "Ninon", "Alice", "Gaël", "Gatien", "Urbain", "Théophile", "Pierre Canisius", "Françoise-Xavière", "Armand", "Adèle", "Noël", "Étienne", "Jean", "Innocents", "David", "Roger", "Sylvestre"]
    ];
    const byId = id => document.getElementById(id);
    const fete = (m, d) => FETES[m - 1]?.[d - 1] || "";
    const feteDate = date => date instanceof Date && !Number.isNaN(date.getTime())
        ? fete(date.getMonth() + 1, date.getDate()) : "";
    const source = "https://calendrier-a-imprimer.fr/fete-du-jour";

    function dateDuJour() {
        const preference = byId("fuseau-horaire")?.value;
        const opts = { month: "numeric", day: "numeric" };
        if (preference && preference !== "auto") opts.timeZone = preference;
        let parts;
        try {
            parts = new Intl.DateTimeFormat("fr-FR", opts).formatToParts(new Date());
        } catch {
            delete opts.timeZone;
            parts = new Intl.DateTimeFormat("fr-FR", opts).formatToParts(new Date());
        }
        const read = type => Number(parts.find(p => p.type === type)?.value);
        return { mois: read("month"), jour: read("day") };
    }

    function afficherFeteAccueil() {
        const accueil = byId("accueil");
        if (!accueil) return;
        const { mois, jour } = dateDuJour();
        const nom = fete(mois, jour);
        if (!nom) return;
        let carte = byId("fete-du-jour");
        if (!carte) {
            carte = document.createElement("aside");
            carte.id = "fete-du-jour";
            carte.className = "fete-accueil";
            carte.setAttribute("aria-label", "Fête du jour");
            const label = document.createElement("span");
            label.className = "fete-libelle";
            label.textContent = "Fête du jour";
            const valeur = document.createElement("strong");
            valeur.className = "fete-nom";
            const note = document.createElement("span");
            note.className = "fete-note";
            note.textContent = "Calendrier traditionnel français";
            carte.append(label, valeur, note);
            const date = byId("date-actuelle");
            const titre = accueil.querySelector("h2");
            if (date && accueil.contains(date)) date.after(carte);
            else if (titre) titre.after(carte);
            else accueil.prepend(carte);
        }
        const valeur = carte.querySelector(".fete-nom");
        if (valeur.textContent !== nom) valeur.textContent = nom;
    }

    function calendrierMois() {
        let mois = null;
        if (typeof moisAffiche !== "undefined" && moisAffiche instanceof Date)
            mois = moisAffiche.getMonth() + 1;
        if (!mois) {
            const match = byId("choix-mois")?.value?.match(/^\d{4}-(\d{2})$/);
            if (match) mois = Number(match[1]);
        }
        return mois;
    }

    function ajouterFeteCase(caseJour, nom, classe) {
        if (!nom) return;
        let label = caseJour.querySelector("." + classe);
        if (!label) {
            label = document.createElement("span");
            label.className = classe;
            caseJour.append(label);
        }
        if (label.textContent !== nom) label.textContent = nom;

        // Conserver les informations astronomiques et ajouter la fête.
        const texte = caseJour.getAttribute("aria-label");
        if (texte) {
            const base = texte.split(" | Fête : ")[0];
            const prochain = base + " | Fête : " + nom;
            if (texte !== prochain) caseJour.setAttribute("aria-label", prochain);
        } else {
            const base = (caseJour.getAttribute("title") || caseJour.textContent)
                .replace(/(?: \| )?Fête : .*$/, "");
            caseJour.setAttribute("aria-label", base + " | Fête : " + nom);
        }
        const titre = caseJour.getAttribute("title");
        const baseTitre = titre?.replace(/(?: \| )?Fête : .*$/, "") || "";
        const prochainTitre = baseTitre
            ? baseTitre + " | Fête : " + nom : "Fête : " + nom;
        if (titre !== prochainTitre) caseJour.setAttribute("title", prochainTitre);
    }

    function afficherFetesMensuelles() {
        const grille = byId("grille-calendrier");
        const mois = calendrierMois();
        if (!grille || !mois) return;
        for (const cell of grille.querySelectorAll("button.jour")) {
            const jour = Number(cell.querySelector(".jour-numero")?.textContent.trim());
            if (jour > 0) ajouterFeteCase(cell, fete(mois, jour), "jour-fete");
        }
    }

    function afficherFetesAnnuelles() {
        const blocs = document.querySelectorAll(".mois-annuel");
        blocs.forEach((bloc, index) => {
            bloc.querySelectorAll("button.mini-jour").forEach(cell => {
                const titre = cell.getAttribute("title") || "";
                const date = titre.match(/(\d{4})-(\d{2})-(\d{2})/);
                const mois = date ? Number(date[2]) : index + 1;
                const jour = date ? Number(date[3]) :
                    Number(cell.querySelector("span")?.textContent.trim());
                ajouterFeteCase(cell, fete(mois, jour), "mini-fete");
            });
        });
    }

    function afficherFeteDetail() {
        const detail = byId("detail-calendrier");
        if (!detail || typeof dateSelectionnee === "undefined") return;
        const nom = feteDate(dateSelectionnee);
        let label = detail.querySelector(".detail-fete");
        if (!nom) {
            label?.remove();
            return;
        }
        if (!label) {
            label = document.createElement("span");
            label.className = "detail-fete";
            detail.append(label);
        }
        const valeur = "Fête du jour : " + nom;
        if (label.textContent !== valeur) label.textContent = valeur;
    }

    function installerNote() {
        const cal = byId("calendrier");
        if (!cal || byId("fetes-note-calendrier")) return;
        const p = document.createElement("p");
        p.id = "fetes-note-calendrier";
        p.className = "fetes-note-calendrier";
        p.textContent = "Fêtes de prénoms selon la tradition française. Les fêtes liturgiques et les variantes locales peuvent différer. ";
        const a = document.createElement("a");
        a.href = source;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = "Référence du calendrier";
        p.append(a);
        cal.append(p);
    }

    function actualiser() {
        afficherFeteAccueil();
        afficherFetesMensuelles();
        afficherFetesAnnuelles();
        afficherFeteDetail();
        installerNote();
    }

    // Compatible avec les changements de mois, année, jour et les
    // reconstructions du tableau de bord par le moteur existant.
    let queued = false;
    function planifier() {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => {
            queued = false;
            observer.disconnect();
            try { actualiser(); }
            finally {
                for (const id of ["accueil", "calendrier"]) {
                    const el = byId(id);
                    if (el) observer.observe(el, {childList:true, subtree:true});
                }
            }
        });
    }
    const observer = new MutationObserver(planifier);
    document.addEventListener("change", event => {
        if (event.target.id === "fuseau-horaire" || event.target.id === "choix-mois")
            planifier();
    });
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) planifier();
    });
    window.addEventListener("focus", planifier);
    // Mise à jour du rappel après minuit, sans recharger la page.
    setInterval(planifier, 15000);
    planifier();
})();
