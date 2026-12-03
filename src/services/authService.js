const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { Op } = require("sequelize");

const AppError = require("../errors/AppError");
const { User } = require("../models");

function publicUser(user) {
  return {
    id: user.id,
    username: user.username,
    name: user.name,
    email: user.email
  };
}

function createToken(user) {
  if (!process.env.JWT_SECRET) {
    throw new AppError("JWT_SECRET ist nicht konfiguriert.", 500);
  }

  return jwt.sign(
    {
      sub: String(user.id),
      username: user.username
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "8h" }
  );
}

async function login(identifier, password) {
  const normalizedIdentifier = String(identifier || "").trim().toLowerCase();

  if (!normalizedIdentifier || !password) {
    throw new AppError("Benutzername/E-Mail und Passwort sind erforderlich.", 400);
  }

  const user = await User.findOne({
    where: {
      [Op.or]: [
        { username: normalizedIdentifier },
        { email: normalizedIdentifier }
      ]
    }
  });

  const passwordMatches = user
    ? await bcrypt.compare(String(password), user.passwordHash)
    : false;

  if (!user || !passwordMatches) {
    throw new AppError("Benutzername/E-Mail oder Passwort ist falsch.", 401);
  }

  return {
    token: createToken(user),
    user: publicUser(user)
  };
}

module.exports = {
  login,
  publicUser
};
