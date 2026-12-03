const assert = require("node:assert/strict");
const { test } = require("node:test");

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-secret-for-friendcal";

const { User } = require("../src/models");
const authService = require("../src/services/authService");

test("Login akzeptiert Benutzername und korrektes Passwort", async () => {
  const originalFindOne = User.findOne;
  const passwordHash = await bcrypt.hash("Demo123!", 4);

  User.findOne = async () => ({
    id: 1,
    username: "priska",
    name: "Priska Gautschi",
    email: "priska@example.com",
    passwordHash
  });

  try {
    const result = await authService.login("Priska", "Demo123!");
    const payload = jwt.verify(result.token, process.env.JWT_SECRET);

    assert.equal(result.user.username, "priska");
    assert.equal(payload.sub, "1");
  } finally {
    User.findOne = originalFindOne;
  }
});
