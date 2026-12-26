/* Wechselnde Inhalte: Speisekarte, Tagesgericht, Galerie, Ausflugsziele, Stationen der Startseite.
   Reines JSON im Objekt (doppelte Anführungszeichen), weil auch tools/seiten.py es liest.
   Speisekarte ändern: Gericht in "gerichte" der Kategorie eintragen –
     { "name": "…", "beschreibung": "…", "preis": "8,50", "allergene": ["a","c","g"], "zusatzstoffe": [] , "quelle": "…" }
   "preis" immer als Endpreis inkl. MwSt. Allergen-Kürzel siehe "allergene" unten (14 Hauptallergene, LMIV).
   "allergene": null heißt: noch nicht vom Betrieb angegeben → wird als Platzhalter markiert.
   Die Speisekarte wird beim Öffnen der Seite aus dieser Datei gezeichnet; danach `python3 tools/seiten.py` für die HTML-Fassung. */
export const INHALTE = {
  "speisekarte": {
    "stand": null,
    "hinweis": "Pfälzer Spezialitäten und ein wechselndes Tagesgericht",
    "kategorien": [
      { "id": "suppen", "titel": "Suppen", "gerichte": [
        { "name": "Pfälzer Leberknödelsuppe", "beschreibung": null, "preis": "3,80", "allergene": null, "zusatzstoffe": null, "quelle": "speisekarte.de, Stand 26.09.2024 – bitte bestätigen" }
      ] },
      { "id": "pfaelzer", "titel": "Pfälzer Spezialitäten", "gerichte": [] },
      { "id": "vesper", "titel": "Vesper und Kleinigkeiten", "gerichte": [] },
      { "id": "getraenke", "titel": "Getränke", "gerichte": [] }
    ]
  },
  "wochenkarte": {
    "titel": "Tagesgericht",
    "eintraege": []
  },
  "allergene": {
    "a": "Glutenhaltiges Getreide", "b": "Krebstiere", "c": "Eier", "d": "Fisch", "e": "Erdnüsse", "f": "Soja",
    "g": "Milch und Laktose", "h": "Schalenfrüchte (Nüsse)", "i": "Sellerie", "j": "Senf", "k": "Sesam",
    "l": "Schwefeldioxid und Sulfite", "m": "Lupinen", "n": "Weichtiere"
  },
  "zusatzstoffe": {},
  "galerie": [
    { "bild": "haus", "titel": "Die Waldesruhe in Schwarzbach", "format": "breit" },
    { "bild": "stube", "titel": "Das Jägerstübchen mit Kachelofen", "format": "breit" },
    { "bild": "terrasse", "titel": "Die Freiterrasse", "format": "breit" },
    { "bild": "keiler", "titel": "Der Keiler im Garten", "format": "breit" },
    { "bild": "haus-alt", "titel": "Das Haus, früher: Gasthof-Pension Schwarz", "format": "breit" },
    { "bild": "zimmer-dz", "titel": "Doppelzimmer", "format": "hoch" },
    { "bild": "zimmer-ez", "titel": "Einzelzimmer mit bemaltem Schrank", "format": "hoch" },
    { "bild": "grillhuette", "titel": "In der Grillhütte", "format": "normal" },
    { "bild": "grillplatz", "titel": "Grillplatz am Waldrand", "format": "normal" },
    { "bild": "stellplatz", "titel": "Die Wiese am Bach, hinten das Haus", "format": "normal" },
    { "bild": "stellweg", "titel": "Zufahrt zu den Stellplätzen", "format": "normal" },
    { "bild": "grillwiese", "titel": "Wiese an der Sandsteinmauer", "format": "normal" },
    { "bild": "bachwiese", "titel": "Unter den Weiden", "format": "normal" }
  ],
  "ausflug": [
    { "titel": "Mountainbikepark Pfälzerwald", "text": "Touren mit über 300 Kilometern Gesamtlänge in unterschiedlichen Schwierigkeitsgraden.", "url": "http://www.mountainbikepark-pfaelzerwald.de" },
    { "titel": "Pfälzer Jakobsweg, Route Nord", "text": "Auf historischen Wegen durch die Pfalz.", "url": "http://www.jakobsweg-pfalz.de/verlauf.html" },
    { "titel": "Pfälzerwald-Verein", "text": "4.900 Kilometer markiertes Wegenetz und das Hüttenverzeichnis.", "url": "https://www.pwv.de/" },
    { "titel": "Kuckucksbähnel", "text": "Museumsbahn von Neustadt über Lambrecht nach Elmstein.", "url": "https://www.eisenbahnmuseum-neustadt.de/" },
    { "titel": "Gemeinde Elmstein", "text": "Im Biosphärenreservat Naturpark Pfälzerwald.", "url": "http://www.elmstein.de" },
    { "titel": "Burg Berwartstein", "text": "Ritterburg im Wasgau, ein Ziel für die Motorradtour.", "url": "http://www.burgberwartstein.de" }
  ],
  "touren": ["Deutsche Weinstraße", "Wasgau", "Elsass", "Vogesen"]
};
