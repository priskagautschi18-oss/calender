const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");

process.env.NODE_ENV = "test";

const app = require("../src/app");

let server;
let baseUrl;

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", () => {
      baseUrl = `http://127.0.0.1:${server.address().port}`;
      resolve();
    });
  });
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

test("Health-Endpoint antwortet mit 200", async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  const payload = await response.json();

  assert.equal(response.status, 200);
  assert.deepEqual(payload, { status: "ok" });
});

test("Loginseite wird ausgeliefert", async () => {
  const response = await fetch(`${baseUrl}/`);
  const html = await response.text();

  assert.equal(response.status, 200);
  assert.match(html, /FriendCal/);
  assert.match(html, /login-form/);
});

test("Kalender und Frontend-Assets werden ausgeliefert", async () => {
  const [calendarResponse, cssResponse, scriptResponse] = await Promise.all([
    fetch(`${baseUrl}/calendar.html`),
    fetch(`${baseUrl}/style.css`),
    fetch(`${baseUrl}/calendar.js`)
  ]);

  assert.equal(calendarResponse.status, 200);
  assert.equal(cssResponse.status, 200);
  assert.equal(scriptResponse.status, 200);
  assert.match(await calendarResponse.text(), /calendar-grid/);
  assert.match(await cssResponse.text(), /\.calendar-grid/);
  assert.match(await scriptResponse.text(), /openEventForm/);
});

test("Geschützte Event-Route verlangt Anmeldung", async () => {
  const response = await fetch(`${baseUrl}/api/events`);
  const payload = await response.json();

  assert.equal(response.status, 401);
  assert.equal(payload.error.message, "Anmeldung erforderlich.");
});

test("Login validiert fehlende Eingaben", async () => {
  const response = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({})
  });
  const payload = await response.json();

  assert.equal(response.status, 400);
  assert.match(payload.error.message, /erforderlich/);
});
