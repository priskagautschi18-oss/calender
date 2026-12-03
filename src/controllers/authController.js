const authService = require("../services/authService");

async function login(req, res) {
  const result = await authService.login(req.body.identifier, req.body.password);

  res.status(200).json({ data: result });
}

async function me(req, res) {
  res.status(200).json({ data: req.user });
}

module.exports = {
  login,
  me
};
