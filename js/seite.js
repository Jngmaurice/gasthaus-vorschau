/* Gemeinsames Verhalten aller Seiten: Daten befüllen, Menü, Kopf-CTA, Aktionsleiste, Öffnungs- und Küchenstatus
   (Europe/Berlin, über Mitternacht, Sonderzeiten), Platzhalter-Schalter.
   Test-Parameter: ?zeit=2026-12-24T18:30 simuliert eine Uhrzeit, ?demo=1 zeigt markierte Beispielzeiten,
   ?quick schaltet Intro und Smooth-Scroll ab, ?to=<id> springt zu einem Abschnitt. */
import { DATEN, tel, mail } from "./daten.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const params = new URLSearchParams(location.search);
export const ruhig = params.has("quick") || matchMedia("(prefers-reduced-motion: reduce)").matches;
document.documentElement.classList.add("js");
if (params.has("quick")) document.documentElement.classList.add("quick");
const DEMO = params.get("demo") === "1";

/* ---------- Daten ---------- */
function befuellen() {
  $$('[data-feld="telefonAnzeige"]').forEach((el) => (el.textContent = DATEN.telefonAnzeige));
}

/* ---------- Menü (unter 60rem als Vollbild-Ebene) ---------- */
function menue() {
  const knopf = $(".menue-knopf"), nav = $("#nav");
  if (!knopf || !nav) return;
  const mq = matchMedia("(min-width: 60rem)");
  const text = $(".menue-knopf__text", knopf);
  const fokusierbar = () => $$("a[href], button:not([disabled])", nav);
  const setze = (offen) => {
    knopf.setAttribute("aria-expanded", String(offen));
    knopf.setAttribute("aria-label", offen ? "Menü schließen" : "Menü öffnen");
    if (text) text.textContent = offen ? "Schließen" : "Menü";
    nav.classList.toggle("ist-offen", offen);
    nav.inert = !offen && !mq.matches;
    document.body.classList.toggle("menue-offen", offen);
    $$("main, .fuss").forEach((el) => (el.inert = offen));
    document.dispatchEvent(new Event("leiste-neu"));
  };
  setze(false);
  mq.addEventListener("change", () => setze(false));
  knopf.addEventListener("click", () => {
    const offen = knopf.getAttribute("aria-expanded") !== "true";
    setze(offen);
    if (offen) fokusierbar()[0]?.focus();
  });
  document.addEventListener("keydown", (e) => {
    if (knopf.getAttribute("aria-expanded") !== "true") return;
    if (e.key === "Escape") { setze(false); knopf.focus(); return; }
    if (e.key === "Tab") {
      const f = [knopf, ...fokusierbar()], i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });
  $$("a", nav).forEach((a) => a.addEventListener("click", () => setze(false)));
}

/* ---------- Kopf-CTA und Aktionsleiste ---------- */
function sichtbarkeit() {
  const hero = $("[data-hero-cta]"), kopfCta = $("[data-kopf-cta]"), leiste = $("[data-aktionsleiste]");
  const z = { hero: !!hero, kontakt: 0, fokus: false };
  const setzen = () => {
    if (!leiste) return;
    const weg = z.hero || z.kontakt > 0 || z.fokus || document.body.classList.contains("menue-offen");
    leiste.classList.toggle("ist-weg", weg);
    leiste.inert = weg;
  };
  if (hero) {
    new IntersectionObserver(([e]) => {
      z.hero = e.isIntersecting;
      kopfCta?.classList.toggle("ist-primaer", !e.isIntersecting);
      setzen();
    }, { rootMargin: "-90px 0px 0px 0px" }).observe(hero);
  } else kopfCta?.classList.add("ist-primaer");
  const ziele = $$("[data-fuss], [data-formular]");
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => (e.target._sicht = e.isIntersecting));
    z.kontakt = ziele.filter((x) => x._sicht).length;
    setzen();
  });
  ziele.forEach((x) => io.observe(x));
  document.addEventListener("focusin", (e) => { if (e.target.matches("input, textarea, select")) { z.fokus = true; setzen(); } });
  document.addEventListener("focusout", () => { z.fokus = false; setzen(); });
  document.addEventListener("leiste-neu", setzen);
  setzen();
}

/* ---------- Zeit (Europe/Berlin) ---------- */
export function jetztBerlin() {
  const s = params.get("zeit");
  if (s && /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(s)) {
    const [d, t] = s.split("T"), [J, M, T] = d.split("-").map(Number), [h, mi] = t.split(":").map(Number);
    return { J, M, T, min: h * 60 + mi };
  }
  const p = Object.fromEntries(new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { J: +p.year, M: +p.month, T: +p.day, min: +p.hour * 60 + +p.minute };
}
const TAG = 864e5;
const zuMin = (s) => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
const TAGE = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
const KURZ = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const uhr = (m) => { m = ((m % 1440) + 1440) % 1440; const h = Math.floor(m / 60), mi = m % 60; return mi ? `${h}.${String(mi).padStart(2, "0")}` : `${h}`; };

export function plan(art = "zeiten") {
  if (DATEN[art]) return { zeiten: DATEN[art], demo: false };
  if (DEMO) return { zeiten: art === "zeiten" ? DATEN.demoZeiten : DATEN.demoKueche, demo: true };
  return null;
}
function intervalle(zeiten, ms) {
  const iso = new Date(ms).toISOString().slice(0, 10);
  const liste = DATEN.sonderzeiten && iso in DATEN.sonderzeiten ? DATEN.sonderzeiten[iso] : zeiten[new Date(ms).getUTCDay()] || [];
  return liste.map(([a, b]) => { const s = zuMin(a); let e = zuMin(b); if (e <= s) e += 1440; return [s, e]; });
}
export function status(zeiten, jetzt = jetztBerlin()) {
  const heute = Date.UTC(jetzt.J, jetzt.M - 1, jetzt.T);
  for (const [s, e] of intervalle(zeiten, heute)) if (jetzt.min >= s && jetzt.min < e) return { offen: true, bis: e };
  for (const [, e] of intervalle(zeiten, heute - TAG)) if (e > 1440 && jetzt.min < e - 1440) return { offen: true, bis: e - 1440 };
  for (let d = 0; d < 14; d++) {
    const tag = heute + d * TAG;
    for (const [s] of intervalle(zeiten, tag)) if (d > 0 || s > jetzt.min) return { offen: false, ab: s, tag: d, wochentag: TAGE[new Date(tag).getUTCDay()] };
  }
  return { offen: false };
}
const wann = (st) => (st.tag === 0 ? "heute" : st.tag === 1 ? "morgen" : `am ${st.wochentag}`);

function statusAnzeigen() {
  const p = plan("zeiten"), k = plan("kuechenzeiten");
  const tl = $$("[data-status-text]"), kurz = $$("[data-status-kurz]"), punkt = $$("[data-status] .status-punkt");
  const kueche = $$("[data-kueche-text]");
  if (!p) {
    tl.forEach((el) => { el.textContent = "Öffnungszeiten folgen"; el.dataset.platzhalter = "Öffnungszeiten nicht belegt"; });
    kurz.forEach((el) => { el.textContent = "Öffnungszeiten folgen"; el.dataset.platzhalter = "Öffnungszeiten nicht belegt"; });
    return;
  }
  const st = status(p.zeiten), demo = p.demo ? "Beispielzeiten: " : "";
  let lang, kz;
  if (st.offen) { lang = `${demo}Jetzt geöffnet bis ${uhr(st.bis)} Uhr`; kz = `Geöffnet bis ${uhr(st.bis)} Uhr`; }
  else if (st.ab !== undefined) { lang = `${demo}Geschlossen, öffnet ${wann(st)} um ${uhr(st.ab)} Uhr`; kz = `Öffnet ${wann(st)} ${uhr(st.ab)} Uhr`; }
  else { lang = `${demo}Zurzeit geschlossen`; kz = "Zurzeit geschlossen"; }
  tl.forEach((el) => { el.textContent = lang; if (p.demo) el.dataset.platzhalter = "Beispielzeiten (?demo=1)"; else delete el.dataset.platzhalter; });
  kurz.forEach((el) => { el.textContent = kz; if (!p.demo) delete el.dataset.platzhalter; });
  punkt.forEach((el) => el.classList.toggle("ist-offen", !!st.offen));
  if (k) {
    const ks = status(k.zeiten);
    const t = ks.offen ? `Küche bis ${uhr(ks.bis)} Uhr` : st.offen && ks.tag === 0 && ks.ab < st.bis ? `Küche ab ${uhr(ks.ab)} Uhr` : st.offen ? "Küche geschlossen" : "";
    kueche.forEach((el) => (el.textContent = t));
  }
  // Wochenliste mit Heute-Markierung
  const heute = new Date(Date.UTC(jetztBerlin().J, jetztBerlin().M - 1, jetztBerlin().T)).getUTCDay();
  $$("[data-zeiten-liste]").forEach((ul) => {
    ul.textContent = "";
    [1, 2, 3, 4, 5, 6, 0].forEach((d) => {
      const li = document.createElement("li");
      const z = p.zeiten[d] || [];
      li.innerHTML = `<span>${KURZ[d]}</span><span>${z.length ? z.map(([a, b]) => `${uhr(zuMin(a))}–${uhr(zuMin(b))} Uhr`).join(", ") : "Ruhetag"}</span>`;
      if (d === heute) { li.classList.add("ist-heute"); li.setAttribute("aria-current", "date"); }
      ul.append(li);
    });
    if (p.demo) { ul.dataset.platzhalter = "Beispielzeiten (?demo=1) – nicht belegt"; const h = document.createElement("li"); h.className = "zeiten__hinweis"; h.textContent = "Beispielzeiten, nicht bestätigt"; ul.append(h); }
    else delete ul.dataset.platzhalter;
  });
  // Außerhalb der Öffnungszeit: Anruf in der Leiste wird zur E-Mail
  const leisteAnruf = $("[data-leiste-anruf]");
  const tz = DATEN.telefonZeiten ? status(DATEN.telefonZeiten) : st;
  if (leisteAnruf && !tz.offen) {
    leisteAnruf.href = mail("Anfrage an die Waldesruhe");
    leisteAnruf.dataset.cta = "leiste-mail";
    leisteAnruf.innerHTML = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3.5 5.5h17v13h-17z"/><path d="m4 6.5 8 6.5 8-6.5"/></svg><span>E-Mail</span>';
  }
}

/* ---------- Platzhalter-Schalter ---------- */
function platzhalter() {
  $$("[data-platzhalter-schalter]").forEach((b) => b.addEventListener("click", () => {
    const an = document.body.classList.toggle("zeige-platzhalter");
    b.setAttribute("aria-pressed", String(an));
    b.textContent = an ? `Platzhalter ausblenden (${$$("[data-platzhalter]").length})` : "Platzhalter zeigen";
  }));
}

/* ---------- ?to=<abschnitt> ---------- */
function springe() {
  const id = params.get("to"); if (!id) return;
  const ziel = document.getElementById(id); if (!ziel) return;
  requestAnimationFrame(() => ziel.scrollIntoView({ behavior: "instant", block: "start" }));
}

befuellen(); menue(); sichtbarkeit(); statusAnzeigen(); platzhalter(); springe();
export { tel, mail };
