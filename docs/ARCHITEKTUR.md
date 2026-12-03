# Architektur des Freundeskalenders

## 1. Ziel der Anwendung

FriendCal ist eine dynamische Kalender-Webanwendung für Freundesgruppen. Benutzer können private Termine, gemeinsame Gruppentermine und spontane freie Zeitfenster verwalten. Ein Termin kann privat, für eine Gruppe oder nur für eingeladene Personen sichtbar sein.

Die Anwendung besteht aus einem responsiven HTML-/CSS-/JavaScript-Frontend, einer REST API mit Node.js und Express sowie einer MariaDB-/MySQL-Datenbank. Sequelize dient als ORM.

## 2. MVC-Struktur mit Service Layer

```text
Browser
  |
  | HTTP + JSON + Bearer Token
  v
Route -> Middleware -> Controller -> Service -> Sequelize Model -> MariaDB
                              |
                              v
                       Geschäftsregeln
```

Der zusätzliche Service Layer hält komplexe Fachlogik aus den Controllern heraus. Controller übersetzen ausschließlich zwischen HTTP-Anfragen und Service-Aufrufen.

```text
calender/
|-- database/                importierbarer SQL-Dump
|-- docs/                    Architektur- und API-Dokumentation
|-- migrations/              versionierte Datenbankstruktur
|-- scripts/                 lokale Prüfskripte
|-- seeders/                 reproduzierbare Testdaten
|-- tests/                   automatisierte Tests
|-- src/
|   |-- config/              Umgebungs- und Datenbankkonfiguration
|   |-- controllers/         Request- und Response-Verarbeitung
|   |-- errors/              eigene Anwendungsfehler
|   |-- middleware/          Authentifizierung und Fehlerbehandlung
|   |-- models/              Sequelize-Models und Beziehungen
|   |-- routes/              Zuordnung von URLs zu Controllern
|   |-- services/            Fachlogik und komplexe Abfragen
|   |-- app.js               Express-App und Frontend-Auslieferung
|   +-- server.js            Datenbankverbindung und Serverstart
|-- .env                     lokale Umgebungsvariablen
|-- .sequelizerc             Pfade für Sequelize CLI
|-- package.json             Abhängigkeiten und Befehle
+-- README.md                Installation und Projektübersicht
```

## 3. Verantwortlichkeiten

### Model Layer

Die fünf Models bilden Tabellen, Datentypen, Validierungen und Beziehungen ab:

- `User`: Benutzerkonto mit eindeutigem Benutzernamen und E-Mail-Adresse
- `FriendGroup`: Freundesgruppe mit einem Ersteller
- `Event`: fester Termin oder spontanes freies Zeitfenster
- `GroupMember`: N:M-Zwischentabelle zwischen Benutzern und Gruppen
- `EventParticipant`: N:M-Zwischentabelle zwischen Benutzern und Terminen

### Controller Layer

Controller lesen URL-Parameter, Query-Parameter und JSON-Daten. Sie rufen den passenden Service auf und senden JSON mit HTTP-Statuscodes wie `200`, `201` oder `204`.

Implementierte Controller:

- `authController`
- `eventController`
- `groupController`
- `userController`

### Routes Layer

Die Router gruppieren Endpunkte nach Ressourcen:

- `/api/auth`
- `/api/events`
- `/api/groups`
- `/api/users`
- `/api/health`

### Service Layer

- `authService`: Passwortprüfung und Token-Erstellung
- `eventService`: Sichtbarkeit, Terminvalidierung, Einladungen, Teilnehmerlimit, Begleitpersonen und gemeinsame Verfügbarkeit
- `groupService`: Gruppen-CRUD, Administratorrechte und Mitgliederverwaltung
- `userService`: sichere Benutzersuche ohne Passwort-Hash

### Middleware

- `authenticate`: prüft das Bearer Token und lädt den angemeldeten Benutzer
- `asyncHandler`: leitet asynchrone Fehler weiter
- `errorHandler`: vereinheitlicht Fehlerantworten und HTTP-Statuscodes

## 4. Authentifizierung und Berechtigungen

1. Der Benutzer sendet Benutzername/E-Mail und Passwort an `POST /api/auth/login`.
2. bcrypt vergleicht das Passwort mit `password_hash`.
3. Bei Erfolg erstellt das Backend ein zeitlich begrenztes JSON Web Token.
4. Das Frontend sendet dieses Token bei geschützten Anfragen im Authorization-Header.
5. Private Termine sieht nur der Ersteller.
6. Gruppentermine sehen Mitglieder der jeweiligen Gruppe.
7. Geteilte Termine sehen Ersteller und eingeladene Personen.
8. Nur der Ersteller darf einen Termin bearbeiten oder löschen.
9. Nur Gruppenadministratoren dürfen Gruppen und Mitglieder verwalten.

## 5. Datenmodell und Normalisierung

Die N:M-Beziehungen werden durch eigene Zwischentabellen aufgelöst. Nicht-Schlüsselattribute hängen jeweils vollständig vom Primärschlüssel ab; das Schema ist bis zur dritten Normalform aufgebaut.

Das vollständige visuelle Schema ist in [ER_DIAGRAMM.svg](ER_DIAGRAMM.svg) enthalten.

### 1:N-Beziehungen

1. `User -> FriendGroup`: Ein Benutzer erstellt mehrere Gruppen.
2. `User -> Event`: Ein Benutzer erstellt mehrere Termine.
3. `FriendGroup -> Event`: Eine Gruppe besitzt mehrere Termine.
4. `User -> GroupMember`: Ein Benutzer besitzt mehrere Mitgliedschaften.
5. `FriendGroup -> GroupMember`: Eine Gruppe besitzt mehrere Mitgliedschaften.
6. `User -> EventParticipant`: Ein Benutzer besitzt mehrere Teilnahmen.
7. `Event -> EventParticipant`: Ein Termin besitzt mehrere Teilnahmen.
8. `User -> EventParticipant`: Ein Benutzer spricht mehrere Einladungen aus.

### N:M-Beziehungen

1. `User <-> FriendGroup` über `GroupMember`
2. `User <-> Event` über `EventParticipant`

## 6. Komplexe Geschäftslogik

Der Event-Service prüft:

- Beginn liegt vor Ende
- Anmeldefrist liegt vor Terminbeginn
- maximale Teilnehmerzahl ist positiv
- Gruppentermine besitzen eine Gruppe
- Ersteller ist Mitglied der ausgewählten Gruppe
- Begleitperson ist für den Termin erlaubt
- Anmeldefrist und Teilnehmerlimit werden beim Zusagen eingehalten
- private, gruppenweite und geteilte Sichtbarkeit wird serverseitig erzwungen
- gemeinsame freie Zeit wird durch Schnittmengen mehrerer Intervalle berechnet

Der Group-Service stellt sicher, dass nur Administratoren Gruppen verändern und Mitglieder hinzufügen oder entfernen dürfen. Der Gruppenersteller kann nicht versehentlich aus seiner eigenen Gruppe entfernt werden.

## 7. JOIN-Operationen

`GET /api/events` und `GET /api/events/:id` laden mit Sequelize-Ersteller, Gruppe und Teilnehmer. `GET /api/events/:id/participants` verbindet Teilnahme zusätzlich mit Benutzer und einladender Person. Gruppenendpunkte laden Ersteller und Mitglieder.

Damit sind mehr als die geforderten zwei Endpunkte mit verknüpften Tabellen vorhanden.

## 8. Frontend-Anbindung

Das Frontend verwendet `fetch` und erfüllt alle bewerteten Operationen:

- GET: Termine und verknüpfte Daten dynamisch laden
- POST: Termin über Formular erstellen
- PUT: Termin über vorausgefülltes Formular bearbeiten
- DELETE: Termin nach Bestätigung löschen

Zusätzlich werden Login, Einladungsantworten, Gruppenverwaltung und gemeinsame Verfügbarkeit dynamisch angebunden. Das Layout verwendet CSS Grid und responsive Breakpoints für Smartphone, Tablet und Laptop.

## 9. Migrationen und Seeders

Fünf Migrationen erstellen die Tabellen in Abhängigkeitsreihenfolge. Zwei Seeders erzeugen mindestens fünf Datensätze pro Tabelle:

- 5 Benutzer
- 5 Gruppen
- 5 Termine
- 8 Gruppenmitgliedschaften
- 5 Terminteilnahmen

Das lokale Demo-Passwort `Demo123!` wird ausschließlich als bcrypt-Hash gespeichert.

## 10. Fehlerbehandlung und SQL-Injection-Schutz

Die zentrale Fehlerbehandlung liefert ein einheitliches JSON-Format und passende Statuscodes, unter anderem `400`, `401`, `403`, `404`, `409` und `500`.

Sequelize verwendet parametrisierte Abfragen. Die wenigen SQL-Abfragen in den Seeders verwenden benannte `replacements`. Benutzereingaben werden nicht direkt in SQL-Strings eingesetzt.

## 11. Tests

`npm run check` kontrolliert die Syntax aller JavaScript-Dateien. `npm test` prüft öffentliche und geschützte Endpunkte, Eingabevalidierung sowie die Berechnung gemeinsamer Verfügbarkeit.

Ein vollständiger Datenbanktest benötigt eine erreichbare MariaDB-Instanz mit passenden Werten in `.env`.

## 12. Abgleich mit den Anforderungen

| Anforderung | Umsetzung |
|---|---|
| MVC-Pattern | Models, Controller und Routes |
| Model Layer | fünf Sequelize-Models |
| Controller Layer | vier Controller |
| Routes Layer | vier Ressourcen-Router |
| ORM | Sequelize mit mysql2 |
| Modelle mit Beziehung | fünf Models, acht 1:N und zwei N:M |
| Migrationen und Seeders | fünf Migrationen, zwei Seeders |
| Service Layer | vier Services mit Fachlogik |
| Architekturdokumentation | dieses Dokument |
| CRUD für eine Ressource | vollständiges Termin-CRUD |
| mindestens zwei JOIN-Endpunkte | mehrere Event- und Gruppenendpunkte |
| Frontend-Anbindung | GET, POST, PUT und DELETE mit fetch |
