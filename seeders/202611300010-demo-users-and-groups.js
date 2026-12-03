"use strict";

const bcrypt = require("bcryptjs");
const { Op, QueryTypes } = require("sequelize");

const seedUsernames = ["priska", "joel", "mia", "noah", "lea"];
const seedGroupNames = [
  "Freizeitcrew",
  "Wanderfreunde",
  "Lernteam",
  "Spieleabend",
  "Familie"
];

module.exports = {
  async up(queryInterface) {
    const passwordHash = await bcrypt.hash("Demo123!", 10);
    const now = new Date();

    await queryInterface.bulkInsert("users", [
      {
        username: "priska",
        name: "Priska Gautschi",
        email: "priska@example.com",
        password_hash: passwordHash,
        created_at: now
      },
      {
        username: "joel",
        name: "Joel Muster",
        email: "joel@example.com",
        password_hash: passwordHash,
        created_at: now
      },
      {
        username: "mia",
        name: "Mia Beispiel",
        email: "mia@example.com",
        password_hash: passwordHash,
        created_at: now
      },
      {
        username: "noah",
        name: "Noah Beispiel",
        email: "noah@example.com",
        password_hash: passwordHash,
        created_at: now
      },
      {
        username: "lea",
        name: "Lea Beispiel",
        email: "lea@example.com",
        password_hash: passwordHash,
        created_at: now
      }
    ]);

    const users = await queryInterface.sequelize.query(
      "SELECT id, username FROM users WHERE username IN (:usernames)",
      {
        replacements: { usernames: seedUsernames },
        type: QueryTypes.SELECT
      }
    );
    const userId = Object.fromEntries(users.map((user) => [user.username, user.id]));

    await queryInterface.bulkInsert("friend_groups", [
      {
        name: "Freizeitcrew",
        description: "Spontane Treffen und gemeinsame Freizeit.",
        created_by: userId.priska,
        created_at: now
      },
      {
        name: "Wanderfreunde",
        description: "Planung von Wanderungen und Ausflügen.",
        created_by: userId.joel,
        created_at: now
      },
      {
        name: "Lernteam",
        description: "Gemeinsame Lerntermine für die Schule.",
        created_by: userId.mia,
        created_at: now
      },
      {
        name: "Spieleabend",
        description: "Gruppe für Brett- und Kartenspiele.",
        created_by: userId.noah,
        created_at: now
      },
      {
        name: "Familie",
        description: "Private Termine innerhalb der Familie.",
        created_by: userId.lea,
        created_at: now
      }
    ]);

    const groups = await queryInterface.sequelize.query(
      "SELECT id, name FROM friend_groups WHERE name IN (:names)",
      {
        replacements: { names: seedGroupNames },
        type: QueryTypes.SELECT
      }
    );
    const groupId = Object.fromEntries(groups.map((group) => [group.name, group.id]));

    await queryInterface.bulkInsert("group_members", [
      {
        user_id: userId.priska,
        group_id: groupId.Freizeitcrew,
        role: "admin",
        joined_at: now
      },
      {
        user_id: userId.joel,
        group_id: groupId.Freizeitcrew,
        role: "member",
        joined_at: now
      },
      {
        user_id: userId.mia,
        group_id: groupId.Freizeitcrew,
        role: "member",
        joined_at: now
      },
      {
        user_id: userId.joel,
        group_id: groupId.Wanderfreunde,
        role: "admin",
        joined_at: now
      },
      {
        user_id: userId.lea,
        group_id: groupId.Wanderfreunde,
        role: "member",
        joined_at: now
      },
      {
        user_id: userId.mia,
        group_id: groupId.Lernteam,
        role: "admin",
        joined_at: now
      },
      {
        user_id: userId.noah,
        group_id: groupId.Spieleabend,
        role: "admin",
        joined_at: now
      },
      {
        user_id: userId.lea,
        group_id: groupId.Familie,
        role: "admin",
        joined_at: now
      }
    ]);
  },

  async down(queryInterface) {
    const groups = await queryInterface.sequelize.query(
      "SELECT id FROM friend_groups WHERE name IN (:names)",
      {
        replacements: { names: seedGroupNames },
        type: QueryTypes.SELECT
      }
    );
    const groupIds = groups.map((group) => group.id);

    if (groupIds.length) {
      await queryInterface.bulkDelete("group_members", {
        group_id: { [Op.in]: groupIds }
      });
      await queryInterface.bulkDelete("friend_groups", {
        id: { [Op.in]: groupIds }
      });
    }

    await queryInterface.bulkDelete("users", {
      username: { [Op.in]: seedUsernames }
    });
  }
};
