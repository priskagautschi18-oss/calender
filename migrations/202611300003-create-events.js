"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("events", {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true
      },
      title: {
        type: Sequelize.STRING(150),
        allowNull: false
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      location: {
        type: Sequelize.STRING(255),
        allowNull: true
      },
      start_time: {
        type: Sequelize.DATE,
        allowNull: false
      },
      end_time: {
        type: Sequelize.DATE,
        allowNull: false
      },
      event_type: {
        type: Sequelize.ENUM("appointment", "availability"),
        allowNull: false,
        defaultValue: "appointment"
      },
      visibility: {
        type: Sequelize.ENUM("private", "group", "shared"),
        allowNull: false,
        defaultValue: "private"
      },
      creator_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: {
          model: "users",
          key: "id"
        },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT"
      },
      group_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: {
          model: "friend_groups",
          key: "id"
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL"
      },
      allow_plus_one: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },
      max_participants: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true
      },
      registration_deadline: {
        type: Sequelize.DATE,
        allowNull: true
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP")
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP")
      }
    });

    await queryInterface.addIndex("events", ["creator_id"]);
    await queryInterface.addIndex("events", ["group_id"]);
    await queryInterface.addIndex("events", ["start_time", "end_time"]);
    await queryInterface.addConstraint("events", {
      fields: ["start_time", "end_time"],
      type: "check",
      name: "events_end_after_start",
      where: {
        end_time: { [Sequelize.Op.gt]: Sequelize.col("start_time") }
      }
    });
    await queryInterface.addConstraint("events", {
      fields: ["max_participants"],
      type: "check",
      name: "events_positive_max_participants",
      where: {
        [Sequelize.Op.or]: [
          { max_participants: null },
          { max_participants: { [Sequelize.Op.gt]: 0 } }
        ]
      }
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("events");
  }
};
