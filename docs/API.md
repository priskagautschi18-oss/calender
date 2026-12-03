# FriendCal REST API

Basis-URL lokal: `http://127.0.0.1:3000/api`

## Authentifizierung

### Anmelden

`POST /auth/login`

```json
{
  "identifier": "priska",
  "password": "Demo123!"
}
```

Die Antwort enthält `token` und `user`. Alle geschützten Endpunkte benötigen:

```text
Authorization: Bearer <token>
```

### Eigenes Profil

`GET /auth/me`

## Termine

| Methode | Pfad | Funktion |
|---|---|---|
| GET | `/events` | sichtbare Termine laden |
| GET | `/events/:id` | einen sichtbaren Termin laden |
| POST | `/events` | Termin erstellen |
| PUT | `/events/:id` | eigenen Termin bearbeiten |
| DELETE | `/events/:id` | eigenen Termin löschen |

Optionale GET-Filter: `from`, `to`, `groupId`, `eventType`, `visibility` und `onlyMine=true`.

Beispiel für einen Gruppentermin:

```json
{
  "title": "Spieleabend",
  "description": "Brettspiele und Snacks",
  "location": "Bei Priska",
  "startTime": "2026-12-12T18:00:00.000Z",
  "endTime": "2026-12-12T22:00:00.000Z",
  "eventType": "appointment",
  "visibility": "group",
  "groupId": 1,
  "allowPlusOne": true,
  "maxParticipants": 8,
  "registrationDeadline": "2026-12-11T18:00:00.000Z",
  "participantIds": [2, 3]
}
```

Für freie Zeit wird `eventType: "availability"` verwendet.

## Teilnehmende und Einladungen

| Methode | Pfad | Funktion |
|---|---|---|
| GET | `/events/:id/participants` | Teilnehmer mit Benutzer und Einladendem laden |
| POST | `/events/:id/participants` | Benutzer einladen |
| PUT | `/events/:id/participants/me` | eigene Einladung beantworten |
| DELETE | `/events/:id/participants/:userId` | Teilnahme entfernen |

Einladen:

```json
{
  "userId": 2
}
```

Antwort mit Begleitperson:

```json
{
  "status": "accepted",
  "plusOneName": "Alex"
}
```

Erlaubte Statuswerte: `interested`, `accepted`, `declined`.

## Gemeinsame freie Zeit

`GET /events/common-availability?userIds=1,2&from=2026-12-01T00:00:00Z&to=2026-12-31T23:59:59Z`

Der Service berechnet die Schnittmenge aller als `availability` erfassten Zeitfenster.

## Gruppen

| Methode | Pfad | Funktion |
|---|---|---|
| GET | `/groups` | eigene Gruppen mit Mitgliedern laden |
| GET | `/groups/:id` | eine Gruppe laden |
| POST | `/groups` | Gruppe erstellen |
| PUT | `/groups/:id` | Gruppe als Administrator bearbeiten |
| DELETE | `/groups/:id` | Gruppe als Administrator löschen |
| POST | `/groups/:id/members` | Mitglied hinzufügen |
| DELETE | `/groups/:id/members/:userId` | Mitglied entfernen |

Gruppe erstellen oder bearbeiten:

```json
{
  "name": "Freizeitcrew",
  "description": "Spontane Treffen und Ausflüge"
}
```

Mitglied hinzufügen:

```json
{
  "userId": 3
}
```

## Benutzer

`GET /users?search=pris`

Liefert maximal 50 Benutzer ohne Passwort-Hash. Der angemeldete Benutzer wird ausgeschlossen.

## Health-Check

`GET /health`

Dieser Endpunkt ist öffentlich und antwortet mit:

```json
{
  "status": "ok"
}
```

## Fehlerformat

```json
{
  "error": {
    "message": "Termin wurde nicht gefunden."
  }
}
```

Typische Statuscodes:

- `400 Bad Request`: ungültige Eingabe
- `401 Unauthorized`: Anmeldung fehlt oder ist abgelaufen
- `403 Forbidden`: fehlende Berechtigung
- `404 Not Found`: Ressource nicht gefunden
- `409 Conflict`: Konflikt mit vorhandenen Daten oder Geschäftsregeln
- `500 Internal Server Error`: unerwarteter Server- oder Datenbankfehler
