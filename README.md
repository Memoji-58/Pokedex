# Pokédex

Eine Pokémon-Webseite für Einsteiger. Das Projekt verwendet nur HTML, CSS und JavaScript. Die Pokémon-Daten kommen über das Internet von der öffentlichen PokéAPI.

## Dateien im Projekt

- `index.html` enthält den sichtbaren Seitenaufbau.
- `css/style.css` enthält Farben, Layout und Darstellung für verschiedene Bildschirmgrößen.
- `js/main.js` verbindet Suche, Pokémon-Liste und Detailfenster.
- `js/api.js` lädt Pokémon-Daten von der PokéAPI und merkt sich bereits geladene Daten in einfachen Listen.
- `js/dom.js` sammelt die verwendeten DOM-Elemente.
- `js/template.js` erstellt HTML-Vorlagen für Karten, Typen und Details.
- `js/ui.js` erstellt und aktualisiert die Pokémon-Karten.
- `js/modal.js` steuert das Detailfenster und seine Navigation.
- `assets/icons/` enthält das Pokéball-Logo und das Suchsymbol.
- `assets/images/` enthält ein Bild für fehlende Pokémon-Bilder und ein dezentes Hintergrundmuster.

## Funktionen

- Lädt beim Start 30 Pokémon und ermöglicht das Nachladen weiterer Pokémon.
- Zeigt ab drei Buchstaben alle Pokémon an, deren Namen diese Buchstaben enthalten.
- Sucht nach Bestätigung per Search-Button oder Enter anhand von Namensbestandteilen oder Pokédex-ID.
- Zeigt Pokémon-Typen und Details in einem Dialogfenster.
- Unterstützt Tastaturbedienung und verschiedene Bildschirmgrößen.
- Lädt Evolutionsketten erst bei Bedarf.
