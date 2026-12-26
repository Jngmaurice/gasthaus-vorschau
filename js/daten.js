/* Betriebsdaten – die einzige Stelle für Name, Kontakt, Zeiten und Adresse.
   Quelle: bisherige Website pfaelzerwald-waldesruhe.de (abgerufen 24.12.2026), siehe _unterlagen/FAKTEN.md.
   Das Objekt ist reines JSON (doppelte Anführungszeichen, keine Kommentare darin), weil auch tools/seiten.py es liest.
   Nach einer Änderung einmal `python3 tools/seiten.py` ausführen (Text für Suchmaschinen und Besucher ohne JavaScript).
   zeiten: 0 = Sonntag … 6 = Samstag, je Tag eine Liste von [von, bis]; "bis" kleiner als "von" = über Mitternacht.
   zeiten = null heißt: nicht belegt → überall „Öffnungszeiten folgen“. demoZeiten gelten NUR mit ?demo=1 und sind
   sichtbar als Beispielzeiten markiert (vor dem Livegang entfernen, siehe README).
   sonderzeiten: { "JJJJ-MM-TT": [] } = geschlossen, oder eine Liste von Zeiten für diesen Tag (Betriebsferien, Feiertage).
   antwortzeit: null = nicht bestätigt, dann wird keine Antwortzeit versprochen. */
export const DATEN = {
  "name": "Gasthaus-Pension Waldesruhe",
  "kurzname": "Waldesruhe",
  "slogan": "Die Bikerpension im Elmsteiner Tal",
  "inhaber": "Familie Schwarz",
  "ansprechpartnerin": "Ina Schwarz",
  "telefonAnzeige": "06306 338",
  "telefon": "+496306338",
  "email": "schwarz55@aol.com",
  "strasse": "Schwarzbach 36",
  "plz": "67471",
  "ort": "Elmstein",
  "ortsteil": "Schwarzbach",
  "region": "Rheinland-Pfalz",
  "breite": 49.340367,
  "laenge": 7.833967,
  "gpsAnzeige": "49°20′25″ N, 7°50′02″ O",
  "routeUrl": "https://www.google.com/maps/dir/?api=1&destination=49.340367%2C7.833967",
  "appleRouteUrl": "https://maps.apple.com/?daddr=49.340367,7.833967&q=Gasthaus-Pension%20Waldesruhe",
  "zeiten": null,
  "kuechenzeiten": null,
  "demoZeiten": {
    "0": [["11:00", "21:00"]], "1": [], "2": [["11:00", "21:00"]], "3": [["11:00", "21:00"]],
    "4": [["11:00", "21:00"]], "5": [["11:00", "22:00"]], "6": [["11:00", "22:00"]]
  },
  "demoKueche": {
    "0": [["11:30", "20:00"]], "1": [], "2": [["11:30", "20:00"]], "3": [["11:30", "20:00"]],
    "4": [["11:30", "20:00"]], "5": [["11:30", "21:00"]], "6": [["11:30", "21:00"]]
  },
  "sonderzeiten": {},
  "telefonZeiten": null,
  "antwortzeit": null,
  "zimmer": { "doppel": 6, "einzel": 4 },
  "preise": { "eineNacht": 45, "abZweiNaechten": 40, "stellplatzTag": 10, "stand": "laut bisheriger Website (zuletzt geändert 2024)" },
  "stellplaetze": 10,
  "bewertung": { "schnitt": "4,25", "von": 5, "quelle": "motorradundreisen.de", "url": "https://www.motorradundreisen.de/motorradhotel/hunsrueck-rheinland-pfalz/60387_gasthaus-pension-waldesruhe.html", "stand": "24.12.2026", "lage": "4,57", "freundlichkeit": "4,38", "anzahl": null },
  "weitereBewertungen": [
    { "quelle": "promobil.de (Stellplatz)", "url": "https://www.promobil.de/stellplatz/wohnmobilstellplatz-gasthaus-pension-waldesruhe-58ef51fe92bb9d6c43b5dcf0.html", "schnitt": "2,34", "von": 5, "anzahl": 4 },
    { "quelle": "campercontact.com (Stellplatz)", "url": "https://www.campercontact.com/en/germany/rhineland-palatinate/elmstein/18647/gasthaus-pension-waldesruhe", "schnitt": "2,83", "von": 5, "anzahl": 6 }
  ]
};

export const tel = () => "tel:" + DATEN.telefon;
export const mail = (betreff, text) =>
  "mailto:" + DATEN.email + "?subject=" + encodeURIComponent(betreff) + (text ? "&body=" + encodeURIComponent(text) : "");
