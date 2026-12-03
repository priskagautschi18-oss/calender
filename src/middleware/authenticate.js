const jwt = require("jsonwebtoken");

const AppError = require("../errors/AppError");
const { User } = require("../models");
const { publicUser } = require("../services/authService");

async function authenticate(req, res, next) {
  try {
    const authorization = req.get("authorization") || "";
    const [scheme, token] = authorization.split(" ");

    if (scheme !== "Bearer" || !token) {
      throw new AppError("Anmeldung erforderlich.", 401);
    }

    if (!process.env.JWT_SECRET) {
      throw new AppError("JWT_SECRET ist nicht konfiguriert.", 500);
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(Number(payload.sub));

    if (!user) {
      throw new AppError("Das Benutzerkonto existiert nicht mehr.", 401);
    }

    req.user = publicUser(user);
    next();
  } catch (error) {
    if (error instanceof AppError) {
      return next(error);
    }

    if (error.name === "TokenExpiredError") {
      return next(new AppError("Die Anmeldung ist abgelaufen.", 401));
    }

    return next(new AppError("Ungültige Anmeldung.", 401));
  }
}

module.exports = authenticate;
