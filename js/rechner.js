/* Tourenstopp-Rechner: Richtwert aus den Preisen in daten.js, Ergebnis führt vorausgefüllt in die Anfrage. */
import { DATEN } from "./daten.js";

const f = document.querySelector("[data-rechner]");
const eur = (n) => n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
const begrenze = (el) => { const n = Math.round(Number(el.value)); el.value = Math.min(+el.max, Math.max(+el.min, Number.isFinite(n) ? n : +el.min)); return +el.value; };

const EXTRA = {
  motorrad: "Für die Maschine: Waschplatz mit Hochdruckreiniger und Trockenraum für die Kombi.",
  fahrrad: "Fürs Rad: geschlossene Garage, Waschplatz und Trockenraum für nasse Kleidung.",
  fuss: "Für Wanderer: Trockenraum für nasse Sachen und das markierte Wegenetz direkt am Haus.",
  wohnmobil: "Stellplatz auf der Wiese am Bach, direkt am Gasthaus. Frühstück und Küche im Haus auf Anfrage.",
};

export function richtwert(mit, personen, naechte) {
  const p = DATEN.preise;
  if (mit === "wohnmobil") return { betrag: naechte * p.stellplatzTag, text: `${naechte} ${naechte === 1 ? "Tag" : "Tage"} auf einem Stellplatz, je ${p.stellplatzTag} €.`, art: "stellplatz" };
  const je = naechte >= 2 ? p.abZweiNaechten : p.eineNacht;
  const dz = Math.floor(personen / 2), ez = personen % 2;
  const zimmer = [dz ? `${dz} Doppelzimmer` : "", ez ? `${ez} Einzelzimmer` : ""].filter(Boolean).join(" und ");
  return { betrag: personen * naechte * je, text: `${personen} ${personen === 1 ? "Person" : "Personen"}, ${naechte} ${naechte === 1 ? "Nacht" : "Nächte"}, je ${je} € mit Frühstück, zum Beispiel ${zimmer}.`, art: "zimmer" };
}

if (f) {
  const pers = f.elements.personen, n = f.elements.naechte;
  const rechne = () => {
    const mit = f.elements.mit.value;
    const r = richtwert(mit, begrenze(pers), begrenze(n));
    f.querySelector("[data-betrag]").textContent = eur(r.betrag);
    f.querySelector("[data-erklaerung]").textContent = r.text;
    f.querySelector("[data-extra]").textContent = EXTRA[mit];
    f.querySelector("[data-rechner-art]").value = r.art;
  };
  f.querySelectorAll("[data-zaehler]").forEach((z) => {
    const inp = z.querySelector("input");
    z.querySelector("[data-minus]").addEventListener("click", () => { inp.value = +inp.value - 1; rechne(); });
    z.querySelector("[data-plus]").addEventListener("click", () => { inp.value = +inp.value + 1; rechne(); });
  });
  f.addEventListener("input", rechne);
  f.addEventListener("change", rechne);
  rechne();
}
