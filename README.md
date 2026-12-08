# Whitewelpe.de

Persönliche Website mit Projekten, Informationen über Pascal und der Erinnerung an Lili. Statische HTML-, CSS- und JavaScript-Dateien; für die Website selbst sind weder Framework noch Build-Schritt erforderlich.

## Lokal ansehen

Mit Node.js 18 oder neuer im Repository ausführen:

```sh
node scripts/preview.mjs
```

Danach http://127.0.0.1:4174 öffnen. Die Vorschau ist ausschließlich lokal erreichbar.

```sh
node scripts/check-site.mjs
node scripts/check-motion.mjs
node scripts/check-season.mjs
```

Der erste Check benötigt die laufende Vorschau und prüft die acht Seiten sowie lokale Verweise. Der zweite prüft die Animationsentscheidung mit simulierten Grafikpfaden und Einstellungen. Der dritte prüft die Datumsgrenzen und Texte der Weihnachtszeit.

## Gestaltung und Bedienung

- Eisblau, Violett und dunkles Nachtblau greifen das aktuelle Whitewelpe-Motiv auf.
- Das aktuelle Logo liegt unter `img/logo.webp`; das unveränderte Original liegt unter `img/whitewelpe-logo.jpg`. Die bisherigen Logo-Varianten und die Favicons wurden ebenfalls aktualisiert.
- `favicon.svg`, `favicon.ico`, PNG-Varianten und `apple-touch-icon.png` verwenden dasselbe Motiv. Versionsparameter in den Seiten vermeiden die Weiterverwendung alter Icons aus dem Browsercache.
- Der Schnellzugriff bietet direkte Seitenlinks per Klick oder Strg+K, Pfeiltasten, Enter und Escape. Eine Suchfunktion ist nicht enthalten.
- JARVIS KI wird auf einer kurzen Projektseite mit Entwicklungsstatus vorgestellt.
- Animationen starten automatisch nur bei erkennbarem Hardware-Grafikpfad, ohne reduzierte Bewegung und im sichtbaren Tab. Der Status in der Werkzeugleiste ist zusätzlich ein barrierefrei bedienbarer Schalter: Eine bewusste manuelle Auswahl überschreibt die Automatik für diese Website und wird im Browser gespeichert.
- Die Grafikprüfung speichert und überträgt keine Rendererinformationen; ihr kleiner WebGL-Testkontext wird sofort freigegeben. Die Effekte verwenden CSS-Transformationen und Deckkraft; der Schneefall der Weihnachtszeit läuft auf einem Canvas.

## Weihnachtszeit

Vom 1. Dezember bis einschließlich 6. Januar schaltet `season.js` automatisch den Winterlook ein und lädt dafür `season-scene.js` nach; danach verschwindet er ohne weiteres Zutun. Farben und Layout bleiben unverändert. Die Szene wird im Browser auf Canvas gezeichnet: Schneefall mit Tiefe, Wind und einzelnen Schneekristallen, eine verschneite Tannengirlande mit Lichtern unter der Werkzeugleiste und Schneehauben auf Logo und Karten. Dazu kommen ein Gruß auf der Startseite und der Countdown bis Heiligabend. Schnee und Lichter bewegen sich nur, wenn Animationen aktiv sind; sonst steht die Szene still. Die Lili-Seite zeigt nur leisen Schnee.

Vorschau außerhalb der Saison: `?saison=weihnachten` an die Adresse anhängen, `?saison=aus` blendet den Look aus. Der Zeitraum und die Texte stehen in `seasonState` in `season.js`.

## Betrieb

Die Website-Dateien liegen im Repository-Stamm und können vom Server per `git pull` direkt übernommen werden. Die Browserskripte verwenden die übliche `.js`-Endung; eine zusätzliche MIME-Konfiguration oder ein Build ist nicht erforderlich. Bilder und Schriften benötigen keine externen Dienste. E-Mail und GitHub sind gewöhnliche Links.

Ein Git-Push aktualisiert den Quellstand in diesem Repository. Die Veröffentlichung auf einem Webserver erfolgt über dessen separat eingerichteten Ablauf.

