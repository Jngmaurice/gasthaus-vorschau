/* Anfrage in fünf Schritten mit mitwachsender Zusammenfassung („Ihre Anfrage“).
   Vorbelegung per URL: ?art=zimmer|stellplatz|tisch|gruppe&personen=2&naechte=3&mit=motorrad&extra=garage
   Testmodus: localhost, 127.0.0.1, *-vorschau.* und *.github.io (geschützte Vorschau) senden nichts und zeigen die Danke-Ansicht.
   Ohne JavaScript: normaler POST an /api/anfrage (Worker bzw. PHP), Antwort 303 auf danke.html. */
import { DATEN, mail } from "./daten.js";
import { richtwert } from "./rechner.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const f = $("[data-formular]");
const TESTMODUS = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || /-vorschau\./.test(location.hostname) || /\.github\.io$/.test(location.hostname);
const ART = { zimmer: "Zimmer", stellplatz: "Wohnmobil-Stellplatz", tisch: "Tisch im Jägerstübchen", gruppe: "Gruppe oder Feier" };
const MIT = { motorrad: "Motorrad", fahrrad: "Fahrrad", fuss: "zu Fuß", auto: "Auto", wohnmobil: "Wohnmobil" };
const EXTRA = { garage: "Platz in der Garage", trockenraum: "Trockenraum", halbpension: "Halbpension", shuttle: "Shuttle" };
const eur = (n) => n.toLocaleString("de-DE", { minimumFractionDigits: 2 }) + " €";
const datumDe = (iso) => (iso ? new Date(iso + "T12:00:00").toLocaleDateString("de-DE", { weekday: "short", day: "numeric", month: "long", year: "numeric" }) : "");
const heuteIso = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };

if (f) {
  const schritte = $$("[data-schritt]", f), navi = $("[data-navi]", f), fortschritt = $("[data-fortschritt]", f);
  const zurueck = $("[data-zurueck]", f), weiter = $("[data-weiter]", f);
  let aktuell = 0;
  $("[data-start]", f).value = String(Date.now());
  ["anreise", "datum"].forEach((n) => (f.elements[n].min = heuteIso()));

  /* Vorbelegung */
  const p = new URLSearchParams(location.search);
  if (ART[p.get("art")]) f.elements.art.value = p.get("art");
  if (p.get("personen")) f.elements.personen.value = Math.max(1, Math.min(60, parseInt(p.get("personen"), 10) || 2));
  if (p.get("naechte")) f.elements.naechte.value = Math.max(1, Math.min(21, parseInt(p.get("naechte"), 10) || 1));
  if (MIT[p.get("mit")]) f.elements.mit.value = p.get("mit");
  p.getAll("extra").forEach((x) => { const c = $(`input[name="extra"][value="${CSS.escape(x)}"]`, f); if (c) c.checked = true; });

  const werte = () => ({
    art: f.elements.art.value, anreise: f.elements.anreise.value, naechte: +f.elements.naechte.value || 1,
    datum: f.elements.datum.value, uhrzeit: f.elements.uhrzeit.value, personen: +f.elements.personen.value || 1,
    mit: f.elements.mit.value, extras: $$('input[name="extra"]:checked', f).map((c) => c.value),
    name: f.elements.name.value.trim(), telefon: f.elements.telefon.value.trim(), email: f.elements.email.value.trim(), nachricht: f.elements.nachricht.value.trim(),
  });

  /* Felder je Art ein- und ausblenden */
  const artFelder = () => {
    const a = f.elements.art.value;
    $$("[data-nur]", f).forEach((el) => { const an = el.dataset.nur.split(" ").includes(a); el.hidden = !an; $$("input", el).forEach((i) => (i.disabled = !an)); });
  };

  /* Zusammenfassung */
  const text = (w) => {
    const wann = w.art === "tisch" ? (w.datum ? datumDe(w.datum) + (w.uhrzeit ? `, ${w.uhrzeit} Uhr` : "") : "noch offen")
      : (w.anreise ? `ab ${datumDe(w.anreise)}, ${w.naechte} ${w.naechte === 1 ? "Nacht" : "Nächte"}` : `${w.naechte} ${w.naechte === 1 ? "Nacht" : "Nächte"}, Anreise noch offen`);
    const wer = `${w.personen} ${w.personen === 1 ? "Person" : "Personen"}${w.mit ? ", mit " + MIT[w.mit] : ""}`;
    let preis = "nach Rücksprache";
    if (w.art === "zimmer" || w.art === "stellplatz") {
      const r = richtwert(w.art === "stellplatz" ? "wohnmobil" : "zimmer", w.personen, w.naechte);
      preis = `ca. ${eur(r.betrag)}`;
    }
    return { art: ART[w.art], wann, wer, extras: w.extras.map((x) => EXTRA[x]).join(", ") || "keine", preis };
  };
  const zeigen = () => {
    const w = werte(), t = text(w);
    Object.entries(t).forEach(([k, v]) => { const dd = $(`[data-z="${k}"]`); if (dd) dd.textContent = v; });
    const body = [`Guten Tag Familie Schwarz,`, ``, `ich möchte anfragen:`, `Worum: ${t.art}`, `Wann: ${t.wann}`, `Wer: ${t.wer}`, `Extras: ${t.extras}`,
      w.nachricht ? `\nNachricht: ${w.nachricht}` : null, ``, `Name: ${w.name || ""}`, w.telefon ? `Telefon: ${w.telefon}` : null, w.email ? `E-Mail: ${w.email}` : null, ``, `Viele Grüße`].filter((x) => x !== null).join("\n");
    $$("[data-mail-zusammenfassung]").forEach((a) => (a.href = mail(`Anfrage: ${t.art}`, body)));
  };

  /* Prüfen */
  const fehler = (feld, msg) => {
    const p = document.getElementById(feld.id + "-fehler");
    feld.setAttribute("aria-invalid", msg ? "true" : "false");
    if (p) { p.hidden = !msg; p.textContent = msg || ""; }
    return !msg;
  };
  const pruefe = (feld) => {
    if (!feld || feld.disabled) return true;
    const v = feld.value.trim(), w = werte();
    switch (feld.name) {
      case "anreise": case "datum":
        if (!v) return fehler(feld, feld.name === "anreise" ? "Bitte das Anreisedatum wählen." : "Bitte ein Datum wählen.");
        if (v < heuteIso()) return fehler(feld, "Das Datum liegt in der Vergangenheit.");
        return fehler(feld, "");
      case "naechte": return fehler(feld, +v >= 1 && +v <= 21 ? "" : "Bitte zwischen 1 und 21 Nächten angeben.");
      case "personen": return fehler(feld, +v >= 1 && +v <= 60 ? "" : "Bitte zwischen 1 und 60 Personen angeben.");
      case "name": return fehler(feld, v.length >= 2 ? "" : "Bitte Ihren Namen eintragen.");
      case "telefon":
        if (!v && !w.email) return fehler(feld, "Bitte Telefon oder E-Mail angeben.");
        return fehler(feld, !v || v.replace(/\D/g, "").length >= 6 ? "" : "Die Telefonnummer scheint zu kurz.");
      case "email":
        if (!v && !w.telefon) return fehler(feld, "Bitte E-Mail oder Telefon angeben.");
        return fehler(feld, !v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Bitte eine gültige E-Mail-Adresse eintragen, z. B. name@beispiel.de.");
    }
    return true;
  };
  const pruefeSchritt = (el) => {
    const felder = $$("input[aria-describedby]", el).filter((i) => !i.disabled);
    const ok = felder.map(pruefe);
    const erstes = felder[ok.indexOf(false)];
    if (erstes) erstes.focus();
    return !erstes;
  };
  f.addEventListener("focusout", (e) => { if (e.target.matches("input[aria-describedby]") && e.target.value !== "") pruefe(e.target); });
  f.addEventListener("input", (e) => {
    if (e.target.getAttribute("aria-invalid") === "true") pruefe(e.target);
    if (e.target.name === "telefon" || e.target.name === "email") ["telefon", "email"].forEach((n) => f.elements[n].getAttribute("aria-invalid") === "true" && pruefe(f.elements[n]));
    if (e.target.name === "art") artFelder();
    zeigen();
  });
  f.addEventListener("change", zeigen);

  /* Schritte */
  const gehe = (i, fokus = true) => {
    aktuell = i;
    schritte.forEach((s, k) => s.classList.toggle("ist-aktiv", k === i));
    zurueck.hidden = i === 0;
    weiter.hidden = i === schritte.length - 1;
    fortschritt.textContent = `Schritt ${i + 1} von ${schritte.length}`;
    if (fokus) $("legend", schritte[i]).closest("fieldset").querySelector("input, textarea")?.focus({ preventScroll: true });
    if (fokus) f.scrollIntoView({ block: "start" });
  };
  navi.hidden = false;
  weiter.addEventListener("click", () => { if (pruefeSchritt(schritte[aktuell])) gehe(aktuell + 1); });
  zurueck.addEventListener("click", () => gehe(aktuell - 1));
  f.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.matches("input:not([type=checkbox]):not([type=radio])") && aktuell < schritte.length - 1) { e.preventDefault(); weiter.click(); }
  });

  /* Absenden */
  const knopf = $(".formular__senden", f), sendeFehler = $("[data-sende-fehler]", f);
  f.addEventListener("submit", async (e) => {
    e.preventDefault();
    for (let i = 0; i < schritte.length; i++) {
      if (!pruefeSchritt(schritte[i])) { if (i !== aktuell) { gehe(i, false); pruefeSchritt(schritte[i]); } return; }
    }
    knopf.disabled = true; const alt = knopf.textContent; knopf.textContent = "Wird gesendet …"; sendeFehler.hidden = true;
    try {
      if (!TESTMODUS) {
        const r = await fetch(f.action, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ ...werte(), website: f.elements.website.value, start: f.elements.start.value }) });
        if (!r.ok) throw new Error("Status " + r.status);
      } else await new Promise((r) => setTimeout(r, 500));
      f.hidden = true; $(".fahrtenbuch").hidden = true;
      const d = $("[data-danke]"); d.hidden = false; d.focus();
    } catch {
      sendeFehler.hidden = false;
      sendeFehler.innerHTML = "";
      sendeFehler.append("Die Anfrage ist nicht angekommen. Ihre Eingaben sind noch da. Bitte erneut versuchen, ");
      const a = document.createElement("a"); a.href = $("[data-mail-zusammenfassung]").href; a.textContent = "per E-Mail senden"; sendeFehler.append(a);
      sendeFehler.append(` oder anrufen: ${DATEN.telefonAnzeige}.`);
    } finally { knopf.disabled = false; knopf.textContent = alt; }
  });

  artFelder(); zeigen(); gehe(0, false);
}
