const { Op } = require("sequelize");

const { User } = require("../models");

async function listUsers({ search, excludeUserId } = {}) {
  const where = {};

  if (search) {
    const term = `%${String(search).trim()}%`;
    where[Op.or] = [
      { username: { [Op.like]: term } },
      { name: { [Op.like]: term } },
      { email: { [Op.like]: term } }
    ];
  }

  if (excludeUserId) {
    where.id = { [Op.ne]: excludeUserId };
  }

  return User.findAll({
    where,
    attributes: ["id", "username", "name", "email"],
    order: [["name", "ASC"]],
    limit: 50
  });
}

module.exports = {
  listUsers
};
