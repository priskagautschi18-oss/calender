# FriendCal Präsentation (5–7 Minuten)

## Vorbereitung

Vor der Präsentation:

1. MariaDB starten und Datenbank importieren oder Migrationen/Seeders ausführen.
2. `npm start` ausführen.
3. `http://127.0.0.1:3000` öffnen.
4. Einen zweiten Browser oder ein privates Fenster für den Benutzer `joel` bereithalten.
5. ER-Diagramm und Architektur-Dokument geöffnet bereithalten.

Demo-Zugang:

- Benutzer: `priska`
- Passwort: `Demo123!`

## Ablauf

### 0:00–0:40 – Idee und Problem

„FriendCal ist ein Kalender für Freundesgruppen. Neben privaten und gemeinsamen Terminen können Benutzer spontane freie Zeitfenster eintragen. Dadurch sehen Freunde, wann jemand kurzfristig verfügbar ist.“

Kurz die drei Terminarten nennen:

- privat
- Gruppe
- direkt mit eingeladenen Personen geteilt

### 0:40–1:30 – Architektur

Architektur zeigen:

```text
Frontend -> Route -> Middleware -> Controller -> Service -> Sequelize -> MariaDB
```

Erklären:

- Express stellt REST-Endpunkte bereit.
- Controller behandeln HTTP.
- Services enthalten Geschäftslogik.
- Sequelize schützt Abfragen und bildet Beziehungen ab.
- JWT schützt angemeldete Routen.

### 1:30–2:20 – Datenbankdesign

ER-Diagramm zeigen und die fünf Entitäten nennen:

- users
- friend_groups
- events
- group_members
- event_participants

Die beiden N:M-Beziehungen erklären:

- Benutzer und Gruppen über `group_members`
- Benutzer und Termine über `event_participants`

3NF kurz erklären: Wiederholungen wurden in eigene Tabellen ausgelagert; jedes Nicht-Schlüsselattribut hängt vom jeweiligen Primärschlüssel ab.

### 2:20–5:20 – Live-Demo

#### Login und GET

1. Mit `priska` anmelden.
2. Kalender öffnen.
3. Einen Termin anklicken.
4. Ersteller, Gruppe und Teilnehmer zeigen.

Hinweis: Diese Ansicht demonstriert JOIN-Abfragen.

#### POST

1. „Neuer Eintrag“ öffnen.
2. Titel und Zeitraum eingeben.
3. Sichtbarkeit wählen.
4. Termin speichern.
5. Neuen Eintrag im Kalender zeigen.

#### PUT

1. Den neu erstellten Termin öffnen.
2. „Bearbeiten“ auswählen.
3. Titel oder Ort ändern.
4. Speichern und Änderung zeigen.

#### DELETE

1. Termin nochmals bearbeiten.
2. „Löschen“ auswählen.
3. Bestätigung zeigen.
4. Verschwundenen Eintrag im Kalender zeigen.

#### Zusatzfunktion

Eine der folgenden Funktionen demonstrieren:

- freie Zeit von zwei Personen vergleichen
- Gruppentermin mit Begleitperson
- Einladung als zweiter Benutzer annehmen
- Gruppe und Mitglied verwalten

### 5:20–6:10 – Fehlerbehandlung und Sicherheit

Kurz nennen:

- ungültige Daten liefern `400`
- fehlende Anmeldung liefert `401`
- fehlende Berechtigung liefert `403`
- unbekannte Datensätze liefern `404`
- Konflikte liefern `409`
- Passwörter werden mit bcrypt gehasht
- Sequelize verwendet parametrisierte Abfragen

### 6:10–6:40 – Abschluss

„Damit erfüllt FriendCal vollständiges CRUD, mehrere JOIN-Endpunkte, eine responsive Frontend-Anbindung und ein normalisiertes relationales Datenmodell.“

## Mögliche Fachfragen

### Weshalb gibt es Zwischentabellen?

Weil zwischen Benutzern und Gruppen sowie zwischen Benutzern und Terminen jeweils N:M-Beziehungen bestehen. Die Zwischentabellen speichern zusätzlich Rolle beziehungsweise Teilnehmerstatus.

### Was ist der Unterschied zwischen Controller und Service?

Der Controller verarbeitet HTTP-Daten. Der Service enthält Fachregeln und kann unabhängig vom HTTP-Endpunkt wiederverwendet und getestet werden.

### Wie wird SQL-Injection verhindert?

Sequelize erstellt parametrisierte Abfragen. Benutzereingaben werden nicht direkt in SQL-Strings eingesetzt.

### Weshalb werden Passwörter nicht direkt gespeichert?

bcrypt speichert nur einen gesalzenen Hash. Das ursprüngliche Passwort kann nicht aus der Datenbank gelesen werden.

### Wie funktioniert die Sichtbarkeit?

Der Event-Service kombiniert Ersteller, Gruppenmitgliedschaften und Einladungen. Private Termine sieht nur der Ersteller; Gruppentermine sehen Gruppenmitglieder und ausdrücklich eingeladene Gäste.

### Was bedeutet dritte Normalform?

Jedes Nicht-Schlüsselattribut hängt nur vom Primärschlüssel seiner Tabelle ab. Gruppenmitglieder und Terminteilnehmer sind deshalb eigene Tabellen.

### Wo werden Fehler behandelt?

Alle Fehler laufen über eine zentrale Express-Middleware. Sie erzeugt ein einheitliches JSON-Format mit passendem HTTP-Statuscode.
