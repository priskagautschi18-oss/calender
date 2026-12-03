const userService = require("../services/userService");

async function list(req, res) {
  const users = await userService.listUsers({
    search: req.query.search,
    excludeUserId: req.user.id
  });

  res.status(200).json({ data: users });
}

module.exports = {
  list
};
