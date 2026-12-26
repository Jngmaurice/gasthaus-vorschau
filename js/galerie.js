/* Galerie-Großansicht im <dialog>: Esc, Pfeiltasten, Wischen, Fokus bleibt im Dialog (native Modalität). */
const knoepfe = [...document.querySelectorAll(".galerie__knopf")];
const dlg = document.querySelector("[data-leuchtkasten]");
if (dlg && knoepfe.length) {
  const bild = dlg.querySelector("[data-lk-bild]"), titel = dlg.querySelector("[data-lk-titel]");
  let i = 0, ausloeser = null, x0 = null;
  const zeige = (k) => {
    i = (k + knoepfe.length) % knoepfe.length;
    const b = knoepfe[i].dataset;
    bild.src = b.gross; bild.width = +b.breite; bild.height = +b.hoehe; bild.alt = b.alt;
    titel.textContent = `${b.titel} (${i + 1} von ${knoepfe.length}). Foto: Familie Schwarz`;
  };
  knoepfe.forEach((k, n) => k.addEventListener("click", () => { ausloeser = k; zeige(n); dlg.showModal(); dlg.querySelector("[data-lk-zu]").focus(); }));
  dlg.querySelector("[data-lk-zu]").addEventListener("click", () => dlg.close());
  dlg.querySelector("[data-lk-weiter]").addEventListener("click", () => zeige(i + 1));
  dlg.querySelector("[data-lk-zurueck]").addEventListener("click", () => zeige(i - 1));
  dlg.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") zeige(i + 1); if (e.key === "ArrowLeft") zeige(i - 1); });
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("close", () => ausloeser?.focus());
  dlg.addEventListener("pointerdown", (e) => (x0 = e.clientX));
  dlg.addEventListener("pointerup", (e) => { if (x0 !== null && Math.abs(e.clientX - x0) > 50) zeige(i + (e.clientX < x0 ? 1 : -1)); x0 = null; });
}
