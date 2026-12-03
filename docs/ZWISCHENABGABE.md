# Dateien für die Zwischenabgabe

Für die Zwischenabgabe werden nur das Backend, die ORM-Konfiguration, Migrationen, Seeders und die Architekturdokumentation benötigt.

## Minimale Abgabe

```text
calender/
|-- docs/
|   `-- ARCHITEKTUR.md
|-- migrations/
|-- seeders/
|-- src/
|   |-- config/
|   |-- controllers/
|   |-- errors/
|   |-- middleware/
|   |-- models/
|   |-- routes/
|   |-- services/
|   |-- app.js
|   `-- server.js
|-- .env
|-- .sequelizerc
|-- package.json
|-- package-lock.json
`-- README.md
```

`database/FriendCal.sql`, die Frontend-Dateien und weitere Dokumente werden für diese Zwischenabgabe nicht benötigt. Sie bleiben im eigentlichen Projekt erhalten.

## Umgang mit `.env`

Die `.env` in der Abgabe darf nur Platzhalter oder lokale Demo-Zugangsdaten enthalten, keine echten Passwörter. Da `.env` von Git ignoriert wird, eignet sich für diese Variante eine ZIP-Abgabe.

## Nicht abgeben

- `node_modules/`
- `.git/`
- echte Datenbankpasswörter
- temporäre Dateien oder Editor-Caches

Nach dem Entpacken kann das Projekt mit `npm install` wiederhergestellt werden.
