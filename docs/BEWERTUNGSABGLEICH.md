# Bewertungsabgleich FriendCal

Stand: 2. Dezember 2026

## Zwischenabgabe

| Vorgabe | Status | Nachweis |
|---|---|---|
| Projekt nach MVC-Pattern strukturiert | Erfüllt | `src/models`, `src/controllers`, `src/routes` |
| Model Layer implementiert | Erfüllt | fünf Sequelize-Models |
| Controller Layer implementiert | Erfüllt | Auth-, Event-, Group- und User-Controller |
| Routes Layer implementiert | Erfüllt | Auth-, Event-, Group- und User-Router |
| ORM integriert | Erfüllt | Sequelize und mysql2 |
| Mindestens zwei Models mit Beziehung | Erfüllt | fünf Models, acht 1:N- und zwei N:M-Beziehungen |
| Migrations und Seeders erstellt | Erfüllt | fünf Migrationen und zwei Seeders |
| Service Layer für komplexe Logik | Erfüllt | Sichtbarkeit, Validierung, JOIN-Laden und gemeinsame Verfügbarkeit |
| Dokumentation der Architektur | Erfüllt | `docs/ARCHITEKTUR.md` |

## Abgleich mit der gesamten Bewertungsvorlage

### 1. Datenbankdesign - 15 Punkte

| Kriterium | Aktueller Stand |
|---|---|
| ER-Diagramm vollständig | Vorhanden; die DBML-Quelldatei wurde um Benutzername, Begleitperson, Teilnehmerlimit und Anmeldefrist ergänzt. Das bestehende PNG sollte vor der Endabgabe neu exportiert werden. |
| Normalisierung | Die N:M-Beziehungen sind mit `group_members` und `event_participants` aufgelöst; das Schema ist bis 3NF aufgebaut. |
| Beziehungen korrekt | Primär- und Fremdschlüssel sind in Models, Migrationen, SQL und DBML definiert. |
| Datentypen passend | Datentypen, `NOT NULL`, `UNIQUE`, `CHECK` und Fremdschlüssel sind umgesetzt. |

### 2. Datenbank-Implementation - 10 Punkte

| Kriterium | Aktueller Stand |
|---|---|
| SQL-Script funktionsfähig | CREATE-TABLE-Script und fünf Sequelize-Migrationen vorhanden; Ausführung gegen eine echte MariaDB ist noch offen. |
| Testdaten vorhanden | Seeders erzeugen 5 Benutzer, 5 Gruppen, 5 Termine, 8 Mitgliedschaften und 5 Teilnahmen. |
| Constraints umgesetzt | Primary Keys, zusammengesetzte Primary Keys, Foreign Keys, eindeutige Werte und CHECK-Constraints sind definiert. |
| SQL-Dump | `database/FriendCal.sql` enthält Schema, Constraints und Testdaten. Der Live-Import ist noch offen. |

### 3. REST API Backend - 30 Punkte

| Kriterium | Aktueller Stand |
|---|---|
| CRUD vollständig | Für `events` sind GET all, GET by ID, POST, PUT und DELETE implementiert. |
| JOIN-Operationen | GET all und GET by ID laden Ersteller, Gruppe und Teilnehmer; ein zusätzlicher Endpunkt lädt Teilnehmer und Einladende. |
| Prepared Statements | Sequelize erzeugt parametrisierte SQL-Abfragen. Die wenigen Seeder-Abfragen verwenden benannte `replacements`. |
| API-Dokumentation | Endpunkte, Bodies und Fehlercodes stehen in README und `docs/API.md`. |
| Fehlerbehandlung | Einheitliche JSON-Fehler mit Status 400, 401, 403, 404, 409 und 500. |

### 4. Frontend-Anbindung - 25 Punkte

Das responsive Frontend lädt Termine dynamisch und unterstützt GET, POST, PUT und DELETE über `fetch`. Login, Gruppen, Einladungen und gemeinsame Verfügbarkeit sind ebenfalls angebunden. Smartphone-Ansichten wurden visuell geprüft; der End-to-End-Test mit einer echten MariaDB ist noch offen.

### 5. Präsentation - 20 Punkte

Der Ablauf für eine 5–7-minütige Live-Demo, alle CRUD-Operationen, JOIN-Abfragen und mögliche Fachfragen ist in `docs/PRAESENTATION.md` vorbereitet. Die Live-Demo benötigt noch die echte MariaDB-Verbindung.

## Neu besprochene Funktionen

| Funktion | Aktueller Stand |
|---|---|
| Anmeldung mit Benutzername | Passwortprüfung mit bcrypt, Anmeldung per Benutzername/E-Mail und geschützte Token-Routen sind umgesetzt. |
| Private Termine | Im Datenmodell und in der Sichtbarkeitslogik berücksichtigt. |
| Gruppentermine | Im Datenmodell, in Beziehungen und in der Sichtbarkeitslogik berücksichtigt. |
| Geteilte Termine | Über Sichtbarkeit und Teilnehmer-Zwischentabelle berücksichtigt. |
| Spontane freie Zeitfenster | Als Event-Typ `availability` umgesetzt. |
| Gemeinsame freie Zeit finden | Im Service und als API-Endpunkt umgesetzt. |
| Einladungen und Antworten | Einladen, Antworten, Begleitperson und Entfernen sind als Endpunkte und im Frontend umgesetzt. |
| Zusätzliche Begleitperson | `allow_plus_one` und `plus_one_name` sind modelliert und in Testdaten enthalten. |
| Teilnehmerlimit | `max_participants` samt Constraint ist vorhanden. |
| Anmeldefrist | `registration_deadline` samt Service-Validierung ist vorhanden. |

## Noch vor der Endabgabe

1. MariaDB-/Alwaysdata-Zugang in `.env` eintragen und den Live-Import testen.
2. Aktualisiertes ER-Diagramm aus der DBML-Datei exportieren.
3. Live-Demo und 5- bis 7-minütige Präsentation vorbereiten.

