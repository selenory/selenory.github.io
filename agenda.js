"use strict";

/* SÉLÉNORY 0.3.0 - agenda et journal local */
(() => {
    const byId = id => document.getElementById(id);
    const section = byId("agenda");
    const yearInput = byId("agenda-annee");
    const filters = [...section.querySelectorAll(".agenda-filtres input")];
    let events = [];
    let calculatedYear = null;
    yearInput.value = new Date().getUTCFullYear();

    function download(filename, data, mime) {
        const url = URL.createObjectURL(new Blob([data], {type:mime}));
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = filename;
        document.body.append(anchor);
        anchor.click();
        anchor.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function csvCell(value) {
        let s = String(value ?? "");
        if (/^[\s]*[=+@-]/.test(s)) s = "'" + s;
        return '"' + s.replace(/"/g, '""') + '"';
    }

    function csv(rows) {
        return "\uFEFF" + rows.map(row => row.map(csvCell).join(";")).join("\r\n") + "\r\n";
    }

    const names = ["Nouvelle lune","Premier quartier","Pleine lune","Dernier quartier"];
    const eclipseNames = {penumbral:"Pénombrale",partial:"Partielle",annular:"Annulaire",total:"Totale"};

    function calculate() {
        const year = Number(yearInput.value);
        const status = byId("agenda-count");
        if (!moteurDisponible()) {
            status.textContent = "Moteur astronomique indisponible.";
            return false;
        }
        if (!Number.isInteger(year) || year < 1900 || year > 2100) {
            status.textContent = "Sélectionnez une année comprise entre 1900 et 2100.";
            return false;
        }
        const start = new Date(Date.UTC(year, 0, 1));
        const end = new Date(Date.UTC(year + 1, 0, 1));
        const result = [];
        const add = (category,name,date,info) => {
            if (date >= start && date < end) result.push({category,name,date,info});
        };
        try {
            let item = Astronomy.SearchMoonQuarter(start);
            for (let i=0; item && item.time.date<end && i<60; i++) {
                add("phases",names[item.quarter],item.time.date,"Phase principale géocentrique");
                item = Astronomy.NextMoonQuarter(item);
            }
            item = Astronomy.SearchLunarEclipse(start);
            for (let i=0; item && item.peak.date<end && i<12; i++) {
                add("eclipses","Éclipse lunaire",item.peak.date,(eclipseNames[item.kind] || "Type indéterminé") + " — maximum mondial");
                item = Astronomy.NextLunarEclipse(item.peak);
            }
            item = Astronomy.SearchGlobalSolarEclipse(start);
            for (let i=0; item && item.peak.date<end && i<12; i++) {
                add("eclipses","Éclipse solaire",item.peak.date,(eclipseNames[item.kind] || "Type indéterminé") + " — maximum mondial, visibilité locale non garantie");
                item = Astronomy.NextGlobalSolarEclipse(item.peak);
            }
            item = Astronomy.SearchLunarApsis(start);
            for (let i=0; item && item.time.date<end && i<40; i++) {
                add("orbite",item.kind === Astronomy.ApsisKind.Pericenter ? "Périgée" : "Apogée",item.time.date,arrondir(item.dist_km,0)+" km");
                item = Astronomy.NextLunarApsis(item);
            }
            events = result.sort((a,b) => a.date-b.date);
            calculatedYear = year;
            renderAgenda();
            return true;
        } catch (error) {
            status.textContent = "Calcul interrompu. Veuillez réessayer.";
            console.warn("Agenda SÉLÉNORY",error);
            return false;
        }
    }

    function selectedEvents() {
        const selected = new Set(filters.filter(f=>f.checked).map(f=>f.value));
        return events.filter(e=>selected.has(e.category));
    }

    function renderAgenda() {
        const list = selectedEvents();
        const body = byId("agenda-lignes");
        body.replaceChildren();
        for (const event of list) {
            const row = document.createElement("tr");
            for (const value of [event.name,formaterDate(event.date),formaterHeure(event.date),event.info]) {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.append(cell);
            }
            body.append(row);
        }
        byId("agenda-count").textContent = list.length + " événement(s) — année UTC " + calculatedYear;
    }

    function ensureEvents() {
        return calculatedYear === Number(yearInput.value) ? true : calculate();
    }
    byId("agenda-generer").addEventListener("click",calculate);
    filters.forEach(input=>input.addEventListener("change",()=>{ if (ensureEvents()) renderAgenda(); }));
    document.querySelector('[data-page="agenda"]').addEventListener("click",()=>{
        if (ensureEvents()) renderAgenda();
        previewJournal();
    });

    function icsTime(date) {
        return date.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}Z$/,"Z");
    }
    function icsText(text) {
        return String(text).replace(/\\/g,"\\\\").replace(/\r?\n/g,"\\n").replace(/;/g,"\\;").replace(/,/g,"\\,");
    }
    function fold(line) {
        const encoder = new TextEncoder();
        let result="", count=0;
        for (const ch of line) {
            const bytes = encoder.encode(ch).length;
            if (count+bytes>75) { result+="\r\n "; count=1; }
            result+=ch; count+=bytes;
        }
        return result;
    }
    byId("agenda-ics").addEventListener("click",()=>{
        if(!ensureEvents()) return;
        const stamp=icsTime(new Date());
        const lines=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//SELENORY//Agenda astronomique//FR","CALSCALE:GREGORIAN","X-WR-CALNAME:SÉLÉNORY "+calculatedYear];
        for (const e of selectedEvents()) {
            const start=icsTime(e.date);
            lines.push("BEGIN:VEVENT","UID:"+e.category+"-"+start+"@selenory.github.io","DTSTAMP:"+stamp,"DTSTART:"+start,"SUMMARY:"+icsText(e.name),"DESCRIPTION:"+icsText(e.info+" — Calcul SÉLÉNORY / Astronomy Engine."),"TRANSP:TRANSPARENT","END:VEVENT");
        }
        lines.push("END:VCALENDAR");
        download("SELENORY_AGENDA_"+calculatedYear+".ics",lines.map(fold).join("\r\n")+"\r\n","text/calendar;charset=utf-8");
    });
    byId("agenda-csv").addEventListener("click",()=>{
        if(!ensureEvents()) return;
        download("SELENORY_EVENEMENTS_"+calculatedYear+".csv",csv([
            ["Événement","Date UTC ISO","Date affichée","Heure affichée","Information"],
            ...selectedEvents().map(e=>[e.name,e.date.toISOString(),formaterDate(e.date),formaterHeure(e.date),e.info])
        ]),"text/csv;charset=utf-8");
    });

    /* Journal : stockage local, aucune transmission. */
    const storageKey="selenory-journal-v1";
    const dateField=byId("journal-date");
    const notesField=byId("journal-notes");
    const skyField=byId("journal-ciel");
    const status=byId("journal-status");
    const skyOptions=[...skyField.options].map(o=>o.value);
    let entries=[];
    let editing=null;
    const validEntry=e=>e && typeof e.id==="string" && e.id.length<=100 &&
        typeof e.date==="string" && Number.isFinite(new Date(e.date).getTime()) &&
        typeof e.notes==="string" && e.notes.length<=4000 && e.notes.trim() &&
        skyOptions.includes(e.sky);
    try {
        const saved=JSON.parse(localStorage.getItem(storageKey)||"[]");
        if(Array.isArray(saved)) entries=saved.filter(validEntry);
    } catch { status.textContent="Le stockage local n’est pas accessible."; }
    dateField.min="1900-01-01T00:00";
    dateField.max="2100-12-31T23:59";
    dateField.value=valeurDateHeure(new Date());

    function astronomyAt(date) {
        if(!moteurDisponible()) return "Phase non calculée";
        try {
            const moon=calculerPhaseSimple(date);
            return moon.phase+" · "+arrondir(moon.illumination,1)+" %";
        } catch { return "Phase non calculée"; }
    }
    function previewJournal() {
        const date=new Date(dateField.value);
        byId("journal-phase").textContent=Number.isFinite(date.getTime()) ? astronomyAt(date) : "Choisissez une date.";
    }
    function persist() {
        try {
            localStorage.setItem(storageKey,JSON.stringify(entries));
            return true;
        } catch {
            status.textContent="Sauvegarde locale impossible : exportez vos observations avant de fermer l’application.";
            return false;
        }
    }
    function resetForm() {
        editing=null;
        dateField.value=valeurDateHeure(new Date());
        notesField.value="";
        skyField.selectedIndex=0;
        byId("journal-save").textContent="Enregistrer l’observation";
        byId("journal-cancel").hidden=true;
        previewJournal();
    }
    function renderJournal() {
        const list=byId("journal-liste");
        list.replaceChildren();
        if(!entries.length) {
            list.textContent="Aucune observation enregistrée.";
            return;
        }
        for(const entry of [...entries].sort((a,b)=>new Date(b.date)-new Date(a.date))) {
            const card=document.createElement("article");
            card.className="journal-entry";
            const heading=document.createElement("h4");
            heading.textContent=new Date(entry.date).toLocaleString("fr-FR");
            const info=document.createElement("p");
            info.textContent=entry.sky+" · "+astronomyAt(new Date(entry.date));
            const note=document.createElement("p");
            note.className="journal-note";
            note.textContent=entry.notes;
            const edit=document.createElement("button");
            edit.type="button"; edit.textContent="Modifier";
            edit.addEventListener("click",()=>{
                editing=entry.id;
                dateField.value=valeurDateHeure(new Date(entry.date));
                notesField.value=entry.notes; skyField.value=entry.sky;
                byId("journal-save").textContent="Enregistrer la modification";
                byId("journal-cancel").hidden=false;
                previewJournal(); byId("journal-form").scrollIntoView({block:"start"}); notesField.focus();
            });
            const del=document.createElement("button");
            del.type="button"; del.textContent="Supprimer";
            del.addEventListener("click",()=>{
                if(!confirm("Supprimer cette observation du journal local ?")) return;
                entries=entries.filter(e=>e.id!==entry.id);
                if(editing===entry.id) resetForm();
                if(persist()) status.textContent="Observation supprimée.";
                renderJournal();
            });
            card.append(heading,info,note,edit,del);
            list.append(card);
        }
    }
    byId("journal-form").addEventListener("submit",event=>{
        event.preventDefault();
        const date=new Date(dateField.value);
        const notes=notesField.value.trim();
        if(!Number.isFinite(date.getTime()) || !notes || notes.length>4000) {
            status.textContent="Indiquez une date valide et une observation.";
            return;
        }
        const entry={id:editing || (crypto.randomUUID ? crypto.randomUUID() : Date.now()+"-"+Math.random()),date:date.toISOString(),sky:skyField.value,notes};
        entries=entries.filter(e=>e.id!==entry.id);
        entries.push(entry);
        if(persist()) status.textContent="Observation enregistrée sur cet appareil.";
        resetForm(); renderJournal();
    });
    dateField.addEventListener("change",previewJournal);
    byId("journal-cancel").addEventListener("click",resetForm);
    byId("journal-export").addEventListener("click",()=>download("SELENORY_JOURNAL.json",JSON.stringify({version:1,entries},null,2),"application/json;charset=utf-8"));
    byId("journal-csv").addEventListener("click",()=>download("SELENORY_JOURNAL.csv",csv([
        ["Date ISO UTC","Conditions","Phase indicative","Notes"],
        ...entries.map(e=>[e.date,e.sky,astronomyAt(new Date(e.date)),e.notes])
    ]),"text/csv;charset=utf-8"));
    byId("journal-import-button").addEventListener("click",()=>byId("journal-import").click());
    byId("journal-import").addEventListener("change",async event=>{
        const file=event.target.files?.[0];
        if(!file) return;
        try {
            if(file.size>5000000) throw new Error("Fichier trop volumineux");
            const parsed=JSON.parse(await file.text());
            if(parsed.version!==1 || !Array.isArray(parsed.entries) || parsed.entries.length>2000 || !parsed.entries.every(validEntry)) throw new Error("Format invalide");
            if(!confirm("Fusionner cette sauvegarde avec votre journal ? Les entrées existantes seront conservées.")) return;
            const map=new Map(entries.map(e=>[e.id,e]));
            for(const e of parsed.entries) if(!map.has(e.id)) map.set(e.id,e);
            entries=[...map.values()];
            if(persist()) status.textContent="Sauvegarde restaurée.";
            renderJournal();
        } catch { status.textContent="Fichier de sauvegarde invalide ou trop volumineux."; }
        finally { event.target.value=""; }
    });
    renderJournal();
    previewJournal();
})();
