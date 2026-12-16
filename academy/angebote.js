/* =====================================================================================
   LERNANGEBOTE DER LERNGALAXIE ACADEMY
   Das ist die EINZIGE Datei, die für ein neues Lernangebot geändert werden muss.
   Ein neuer Eintrag in der Liste ANGEBOTE erscheint automatisch:
     – als Planet im Sonnensystem seines Fachs (Escape Rooms als Raumstation),
     – in der Listenansicht, in der Suche, in den Filtern und in der Fortschrittsanzeige.

   So sieht ein Eintrag aus (alles in Anführungszeichen, Komma am Ende nicht vergessen):
   {
     titel:        "Name des Lernangebots",
     fach:         "deutsch" | "daz" | "politik" | "escape",
     auchIn:       ["daz"],                 // optional: erscheint zusätzlich in diesen Fächern
     beschreibung: "Ein bis zwei Sätze, worum es geht.",
     klasse:       ["11", "12", "13"]  oder  ["alle"],
     niveau:       ["A1", "A2"]  oder  ["C1"]  (Sprachniveau; leer lassen [] bei Politik ohne Niveau)
     dauer:        "ca. 45 Minuten",
     format:       "Escape Room im Team" | "Übungsseite" | "Lernwelt" …,
     bild:         "/academy/bilder/datei.svg",  // Titelbild für die Vorschau (leer = automatisches Bild)
     planet:       "eis" | "fels" | "ozean" | "gas" | "wueste" | "lava" | "wald",  // Aussehen des Planeten
     farbe:        "#ffcf6e",              // Leuchtfarbe des Planeten / der Station
     url:          "/ordnername/",        // Adresse des Lernangebots (wird NICHT verändert)
     neu:          true,                   // optional: zeigt „NEU“
     stichworte:   ["Suchbegriff", "…"]    // optional: hilft der Suche
   }
   ===================================================================================== */

window.ACADEMY = {

  /* Die vier Sonnensysteme (Reihenfolge = Reihenfolge in der Schnellnavigation) */
  FAECHER: [
    { id: "deutsch", name: "Deutsch",      kurz: "Deutsch", farbe: "#3d7bff", sonne: "#9cc2ff", art: "sonne",
      text: "Literatur, Sprache und Schreiben – Klasse 13 auf C1-Niveau." },
    { id: "daz",     name: "DaZ",          kurz: "DaZ",     farbe: "#19d3b4", sonne: "#a8fff0", art: "sonne",
      text: "Deutsch lernen – Schritt für Schritt (A1 bis A2)." },
    { id: "politik", name: "Politik",      kurz: "Politik", farbe: "#ff6a2b", sonne: "#ffc08a", art: "sonne",
      text: "Demokratie, Gesellschaft und Medien verstehen." },
    { id: "escape",  name: "Escape Rooms", kurz: "Escape",  farbe: "#a463ff", sonne: "#e0c4ff", art: "station",
      text: "Rätseln im Team: Löst die Aufgaben und knackt den Code." }
  ],

  /* Alle Lernangebote */
  ANGEBOTE: [
    {
      titel: "Die Weihnachtsmarkt-Rallye",
      fach: "escape",
      auchIn: ["daz"],
      beschreibung: "Escape Room auf dem Weihnachtsmarkt: Warum feiern Christen Weihnachten? Sammelt Stempel, löst Rätsel – mit Wörterhilfe in deiner Sprache.",
      klasse: ["alle"],
      niveau: ["A1", "A2"],
      dauer: "ca. 45 Minuten",
      format: "Escape Room im Team",
      bild: "/academy/bilder/weihnachtsmarkt.svg",
      planet: "eis",
      farbe: "#ffcf6e",
      url: "/weihnachten/",
      neu: true,
      stichworte: ["Weihnachten", "Advent", "Wörterhilfe", "Somali", "Arabisch", "Farsi", "Ukrainisch", "Russisch", "Türkisch"]
    }
  ]
};
