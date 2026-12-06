# FriendCal

FriendCal ist eine responsive, datenbankgestützte Kalender-Webanwendung für Freundesgruppen. Benutzer verwalten private Termine, Gruppentermine, Einladungen und spontane freie Zeitfenster in einer gemeinsamen Oberfläche.

## Funktionen

- echte Anmeldung mit Benutzername oder E-Mail und gehashtem Passwort
- geschützte REST API mit signierten Tokens
- vollständiges Termin-CRUD: anzeigen, erstellen, bearbeiten und löschen
- private, gruppenweite und direkt geteilte Termine
- spontane freie Zeitfenster und Berechnung gemeinsamer Verfügbarkeit
- Gruppen erstellen, bearbeiten, löschen und Mitglieder verwalten
- Personen einladen und Einladungen beantworten
- optionale Begleitperson, Teilnehmerlimit und Anmeldefrist
- responsive Darstellung für Laptop, Tablet und Smartphone
- zentrale Fehlerbehandlung mit passenden HTTP-Statuscodes

## Technologien

- HTML, CSS und JavaScript
- Node.js und Express
- Sequelize ORM und mysql2
- MariaDB oder MySQL
- JSON Web Tokens und bcrypt
- Node Test Runner

## Voraussetzungen

- Node.js 22 oder neuer
- npm
- MariaDB oder MySQL

## Installation

```bash
npm install
```

Die öffentliche Vorlage `.env.example` enthält alle benötigten Variablen ohne
echte Passwörter. Zuerst eine lokale `.env` daraus erstellen:

```powershell
# Windows PowerShell
Copy-Item .env.example .env
```

```bash
# macOS oder Linux
cp .env.example .env
```

Anschliessend die Werte in `.env` an die eigene Datenbank anpassen:

```env
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_NAME=friendcal
DB_USER=friendcal_user
DB_PASSWORD=change_me

DB_LOGGING=false

JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=8h
```

Für `JWT_SECRET` muss in einer echten Umgebung ein langer, zufälliger Wert verwendet werden.
Die lokale `.env` wird durch `.gitignore` ausgeschlossen und darf nicht committed werden.

## Datenbank einrichten

### Variante A: Migrationen und Seeders

Nach dem Erstellen einer leeren Datenbank:

```bash
npm run db:migrate
npm run db:seed
```

### Variante B: SQL-Import

`database/FriendCal.sql` kann direkt in eine ausgewählte MariaDB-/MySQL-Datenbank importiert werden. Der Dump erstellt alle Tabellen und fügt mindestens fünf Testdatensätze pro Tabelle ein.

Beim erneuten Import werden die fünf FriendCal-Tabellen in der ausgewählten Datenbank neu erstellt.

## Datenbankmodell

Das ER-Diagramm zeigt die fünf Tabellen, ihre Schlüssel und Beziehungen. Die
beiden N:M-Beziehungen werden durch `group_members` und `event_participants`
aufgelöst. Das Datenbankmodell ist bis zur dritten Normalform normalisiert.

![ER-Diagramm von FriendCal](docs/ER_DIAGRAMM.svg)

[ER-Diagramm in Originalgrösse öffnen](docs/ER_DIAGRAMM.svg)

## Anwendung starten

```bash
npm run dev
```

Danach im Browser öffnen:

```text
http://127.0.0.1:3000
```

Demo-Zugang:

```text
Benutzername: priska
Passwort: Demo123!
```

Die weiteren Demo-Benutzernamen lauten `joel`, `mia`, `noah` und `lea`. Alle verwenden dasselbe Demo-Passwort.

## Tests und Prüfungen

```bash
npm run check
npm test
```

`npm run check` kontrolliert alle JavaScript-Dateien. `npm test` prüft unter anderem den Health-Endpoint, geschützte Routen, Eingabevalidierung und die Berechnung gemeinsamer Verfügbarkeit.

## API-Überblick

Bis auf Login und Health-Check benötigen alle Endpunkte diesen Header:

```text
Authorization: Bearer <token>
```

| Methode | Endpunkt | Beschreibung |
|---|---|---|
| POST | `/api/auth/login` | anmelden |
| GET | `/api/auth/me` | angemeldeten Benutzer laden |
| GET | `/api/events` | sichtbare Termine mit JOIN-Daten laden |
| GET | `/api/events/:id` | einzelnen sichtbaren Termin laden |
| POST | `/api/events` | Termin erstellen |
| PUT | `/api/events/:id` | eigenen Termin bearbeiten |
| DELETE | `/api/events/:id` | eigenen Termin löschen |
| GET | `/api/events/:id/participants` | Teilnehmer und Einladende laden |
| POST | `/api/events/:id/participants` | Person einladen |
| PUT | `/api/events/:id/participants/me` | Einladung beantworten |
| GET | `/api/events/common-availability` | gemeinsame freie Zeit ermitteln |
| GET/POST | `/api/groups` | Gruppen laden oder erstellen |
| GET/PUT/DELETE | `/api/groups/:id` | Gruppe laden, bearbeiten oder löschen |
| POST/DELETE | `/api/groups/:id/members` | Gruppenmitglieder verwalten |
| GET | `/api/users` | Benutzer für Einladungen laden |
| GET | `/api/health` | Erreichbarkeit prüfen |

Ausführliche Beispiele stehen in `docs/API.md`.

## Projektstruktur

```text
src/
|-- config/          Datenbankkonfiguration
|-- controllers/     HTTP-Ein- und Ausgaben
|-- errors/          eigene Fehlerklasse
|-- middleware/      Authentifizierung und Fehlerbehandlung
|-- models/          Sequelize-Models und Beziehungen
|-- routes/          REST-Endpunkte
|-- services/        Geschäftslogik
|-- app.js           Express-Anwendung
`-- server.js        Datenbankverbindung und Serverstart
```

Migrationen liegen in `migrations/`, Testdaten in `seeders/` und die Dokumentation samt aktuellem ER-Diagramm und Präsentationsleitfaden in `docs/`.
