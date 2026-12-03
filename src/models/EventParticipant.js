module.exports = (sequelize, DataTypes) => {
  const EventParticipant = sequelize.define(
    "EventParticipant",
    {
      userId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        primaryKey: true,
        field: "user_id"
      },
      eventId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        primaryKey: true,
        field: "event_id"
      },
      status: {
        type: DataTypes.ENUM("invited", "interested", "accepted", "declined"),
        allowNull: false,
        defaultValue: "invited"
      },
      respondedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: "responded_at"
      },
      invitedByUserId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
        field: "invited_by_user_id"
      },
      plusOneName: {
        type: DataTypes.STRING(100),
        allowNull: true,
        field: "plus_one_name"
      }
    },
    {
      tableName: "event_participants",
      timestamps: false
    }
  );

  EventParticipant.associate = (models) => {
    EventParticipant.belongsTo(models.User, {
      as: "user",
      foreignKey: "userId"
    });
    EventParticipant.belongsTo(models.Event, {
      as: "event",
      foreignKey: "eventId"
    });
    EventParticipant.belongsTo(models.User, {
      as: "invitedBy",
      foreignKey: "invitedByUserId"
    });
  };

  return EventParticipant;
};
