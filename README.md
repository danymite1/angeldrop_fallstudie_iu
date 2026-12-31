# Angel Drop

Webanwendung zur Registrierung von Kleiderspenden im Rahmen der IU-Fallstudie IPWA01-01. Der Code liegt getrennt von den Prüfungsunterlagen.

## Lokal starten

```sh
npm install
npm run dev
```

Produktions-Build: `npm run build`. Validierungstests: `npm test`.

## Stand

Die Startseite führt über Mission, eine kompakte Schrittliste, Projektkarte, drei aufklappbare Projekte und FAQ zur Registrierung. Auf kleinen Bildschirmen bleibt die Karte als Überblick sichtbar; die Projektauswahl erfolgt über die Akkordeons. Die Navigation öffnet sich über einen Menüknopf. Das mehrstufige Formular führt durch Projekt, Kleidung und Übergabeweg. Bei einer Abholung folgen Straße/Hausnummer, Postleitzahl/Ort und Kontakt als eigene Schritte. Die Schrittleiste und die Stiftlinks in der Zusammenfassung führen zu den passenden Eingaben zurück. Die Eingaben werden vor dem Abschluss geprüft.

Nach der Registrierung öffnet sich direkt `bestaetigung.html` mit Spenden-ID, Zusammenfassung und nächstem Schritt. Über „Zurück zum Formular“ lassen sich die gespeicherten Angaben bearbeiten; die Spenden-ID bleibt dabei erhalten. Der Beleg kann als PDF heruntergeladen oder auf unterstützten Geräten über das native Teilen-Menü weitergegeben werden. Beim Paketweg gibt es zusätzlich ein PDF-Etikett mit QR-Code. `impressum.html` und `datenschutz.html` sind im Footer verlinkt. Die Registrierung wird nur in der aktuellen Browsersitzung gespeichert. Es gibt keinen Server, keinen E-Mail-Versand und keine echte Spendenannahme. Die rechtlichen Seiten erläutern diese Grenze.

## Öffentlich bereitstellen

Nur dieses Verzeichnis ist das Git-Repository für die Veröffentlichung. IU-Prüfungsunterlagen, interne Projektnotizen und die schriftliche Arbeit liegen außerhalb und gehören nicht in das öffentliche Repository.

1. Das Repository auf GitHub öffentlich erstellen und dieses lokale Repository dorthin übertragen.
2. Unter **Settings → Pages → Build and deployment** als Source **GitHub Actions** wählen.
3. Der Workflow in `.github/workflows/pages.yml` führt Tests und Produktions-Build aus und veröffentlicht `dist` nach jedem Push auf `main`.
4. Die Website ist anschließend unter `https://danymite1.github.io/angeldrop_fallstudie_iu/` erreichbar. Der Repository-Link gehört auf das Deckblatt der Fallstudie; der Website-Link kann zusätzlich zum Testen angegeben werden.

`vite.config.js` verwendet mit `base: './'` relative Pfade, damit die mehrseitige Website auch unter dem Unterpfad eines GitHub-Pages-Projekts geladen wird. GitHub Pages stellt nur statische Dateien bereit: Registrierungen bleiben auf jedem Gerät in dessen eigener Browsersitzung.

## Auf einem Smartphone testen

Die veröffentlichte HTTPS-Adresse im mobilen Browser öffnen und Navigation, Projektakkordeons, alle Übergabewege, Bestätigungsseite, PDF-Download und Teilen prüfen. Hoch- und Querformat sowie nach Möglichkeit Safari auf iOS und Chrome auf Android testen.

Für einen schnellen Test ohne Veröffentlichung können Computer und Smartphone dasselbe WLAN nutzen: `npm run dev -- --host 0.0.0.0` starten und auf dem Smartphone `http://<LAN-IP-des-Computers>:5173/` öffnen. Dafür muss der Entwicklungsserver laufen und die lokale Firewall den Zugriff zulassen.

## Prüfung

`npm test` prüft die Pflichtvalidierung sowie Inhalte der Belege und des Paketetiketts. Zusätzlich sollten die drei Formularwege im Browser bis zur Bestätigung und auf Smartphonebreite geprüft werden. Der Produktions-Build wird mit `npm run build` erstellt.
