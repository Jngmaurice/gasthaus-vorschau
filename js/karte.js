/* Zeichnet Speisekarte und Tagesgericht beim Öffnen aus inhalte.js – Änderungen dort wirken sofort.
   (tools/seiten.py schreibt denselben Stand zusätzlich ins HTML für Suchmaschinen und Besucher ohne JavaScript.) */
import { INHALTE } from "./inhalte.js";

const ziel = document.querySelector("[data-karte]");
const el = (tag, attrs = {}, text) => { const n = document.createElement(tag); Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v)); if (text != null) n.textContent = text; return n; };

if (ziel) {
  const sk = INHALTE.speisekarte;
  ziel.textContent = "";
  sk.kategorien.forEach((k) => {
    const s = el("section", { class: "karte__rubrik", id: k.id, "aria-labelledby": k.id + "-t" });
    s.append(el("h2", { id: k.id + "-t" }, k.titel));
    if (!k.gerichte.length) {
      s.append(el("p", { class: "karte__leer", "data-platzhalter": "Gerichte und Preise nicht belegt" }, "Die Gerichte dieser Rubrik folgen mit Preisen und Allergenen."));
    } else {
      const ul = el("ul", { class: "gerichte" });
      k.gerichte.forEach((g) => {
        const li = el("li", { class: "gericht" });
        const z = el("div", { class: "gericht__zeile" });
        z.append(el("span", { class: "gericht__name" }, g.name), el("span", { class: "gericht__punkte", "aria-hidden": "true" }), el("span", { class: "gericht__preis" }, `${g.preis} €`));
        li.append(z);
        if (g.beschreibung) li.append(el("p", { class: "gericht__text" }, g.beschreibung));
        const a = el("span", { class: "gericht__allergene" });
        if (g.allergene === null) { a.textContent = "Allergene folgen"; a.dataset.platzhalter = "Allergene nicht angegeben"; }
        else g.allergene.forEach((x) => a.append(el("abbr", { title: INHALTE.allergene[x] }, x), " "));
        li.append(a); ul.append(li);
      });
      s.append(ul);
    }
    ziel.append(s);
  });
  const t = INHALTE.wochenkarte.eintraege;
  const box = document.querySelector(".karte__tages");
  if (box && t.length) {
    box.removeAttribute("data-platzhalter");
    box.querySelector("p").textContent = t.map((x) => `${x.name} – ${x.preis} €`).join(" · ");
  }
  if (sk.stand) { const st = document.querySelector("[data-karte-stand]"); st.removeAttribute("data-platzhalter"); st.textContent = `Stand ${sk.stand}. Alle Preise sind Endpreise inkl. MwSt. und Bedienung.`; }
}
