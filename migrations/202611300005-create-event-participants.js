"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("event_participants", {
      user_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        primaryKey: true,
        references: {
          model: "users",
          key: "id"
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE"
      },
      event_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        primaryKey: true,
        references: {
          model: "events",
          key: "id"
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE"
      },
      status: {
        type: Sequelize.ENUM("invited", "interested", "accepted", "declined"),
        allowNull: false,
        defaultValue: "invited"
      },
      responded_at: {
        type: Sequelize.DATE,
        allowNull: true
      },
      invited_by_user_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: {
          model: "users",
          key: "id"
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL"
      },
      plus_one_name: {
        type: Sequelize.STRING(100),
        allowNull: true
      }
    });

    await queryInterface.addIndex("event_participants", ["event_id"]);
    await queryInterface.addIndex("event_participants", ["invited_by_user_id"]);
  },

  async down(queryInterface) {
    await queryInterface.dropTable("event_participants");
  }
};
