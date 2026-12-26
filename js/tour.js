/* Signature: „Vom Seitenständer bis zum Frühstück“. Die L499 zeichnet sich beim Scrollen, der Scheinwerfer fährt mit.
   Desktop (ab 60rem): Sticky-Bühne mit Straße und wechselndem Bild. Handy: Linie links füllt sich.
   GSAP nur in gsap.matchMedia(), Lenis an den GSAP-Ticker gekoppelt. Reduzierte Bewegung / ?quick: alles statisch sichtbar. */
import { ruhig } from "./seite.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const tour = $(".tour");
const stationen = $$(".station");
const medien = $$(".buehne__medium");
const pfad = $(".strasse__gefahren"), punkte = $(".strasse__punkte");
const licht = $(".strasse__licht"), lampe = $(".strasse__scheinwerfer");
const ol = $(".stationen");

// Haltepunkte auf der Serpentine
const L = pfad ? pfad.getTotalLength() : 0;
const anteil = (i) => 0.06 + (i / (stationen.length - 1)) * 0.86;
const SVGNS = "http://www.w3.org/2000/svg";
const marken = stationen.map((_, i) => {
  const p = pfad.getPointAtLength(L * anteil(i));
  const c = document.createElementNS(SVGNS, "circle");
  c.setAttribute("cx", p.x); c.setAttribute("cy", p.y); c.setAttribute("r", 11); c.setAttribute("class", "strasse__punkt");
  const t = document.createElementNS(SVGNS, "text");
  t.setAttribute("x", p.x); t.setAttribute("y", p.y + 5); t.setAttribute("text-anchor", "middle"); t.setAttribute("class", "strasse__punkt-text");
  t.textContent = i + 1;
  punkte.append(c, t);
  return c;
});

function aktiv(i) {
  stationen.forEach((s, k) => s.classList.toggle("ist-aktiv", k === i));
  medien.forEach((m, k) => m.classList.toggle("ist-aktiv", k === i));
  marken.forEach((m, k) => m.classList.toggle("ist-erreicht", k <= i));
}
function fahre(f) {
  pfad.style.strokeDasharray = L;
  pfad.style.strokeDashoffset = L * (1 - f);
  const p = pfad.getPointAtLength(L * f);
  [licht, lampe].forEach((c) => { c.setAttribute("cx", p.x); c.setAttribute("cy", p.y); });
}

function statisch() {
  tour.classList.add("ruhig");
  fahre(1); aktiv(stationen.length - 1);
  ol.style.setProperty("--fortschritt", 1);
  // Desktop ohne Bewegung: aktives Bild folgt trotzdem der gelesenen Station
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { const i = +e.target.dataset.station; medien.forEach((m, k) => m.classList.toggle("ist-aktiv", k === i)); } }), { rootMargin: "-45% 0px -45% 0px" });
  stationen.forEach((s) => io.observe(s));
}

function start() {
  const { gsap, ScrollTrigger, Lenis } = window;
  if (ruhig || !gsap || !ScrollTrigger) { statisch(); return; }
  gsap.registerPlugin(ScrollTrigger);
  if (Lenis) {
    const lenis = new Lenis({ anchors: { offset: -100 }, autoRaf: false });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    window.lenis = lenis;
  }
  aktiv(0); fahre(anteil(0));
  const mm = gsap.matchMedia();
  mm.add("(min-width: 60rem)", () => {
    const st = ScrollTrigger.create({
      trigger: ol, start: "top center", end: "bottom center", scrub: 0.6,
      onUpdate: (self) => {
        const f = anteil(0) + self.progress * (anteil(stationen.length - 1) - anteil(0));
        fahre(f);
        aktiv(Math.min(stationen.length - 1, Math.round(self.progress * (stationen.length - 1))));
      },
    });
    return () => st.kill();
  });
  mm.add("(max-width: 59.99rem)", () => {
    ol.style.setProperty("--fortschritt", 0);
    const st = ScrollTrigger.create({ trigger: ol, start: "top 70%", end: "bottom 70%", scrub: true, onUpdate: (s) => ol.style.setProperty("--fortschritt", s.progress.toFixed(3)) });
    return () => { st.kill(); ol.style.setProperty("--fortschritt", 1); };
  });
  // Einblendungen erst nach dem ersten Layout (Schriften geladen)
  document.fonts.ready.then(() => ScrollTrigger.refresh());
}

if (tour) {
  if (document.readyState === "complete") start();
  else addEventListener("load", start, { once: true });
}
