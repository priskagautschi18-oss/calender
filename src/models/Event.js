module.exports = (sequelize, DataTypes) => {
  const Event = sequelize.define(
    "Event",
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true
      },
      title: {
        type: DataTypes.STRING(150),
        allowNull: false
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      location: {
        type: DataTypes.STRING(255),
        allowNull: true
      },
      startTime: {
        type: DataTypes.DATE,
        allowNull: false,
        field: "start_time"
      },
      endTime: {
        type: DataTypes.DATE,
        allowNull: false,
        field: "end_time"
      },
      eventType: {
        type: DataTypes.ENUM("appointment", "availability"),
        allowNull: false,
        defaultValue: "appointment",
        field: "event_type"
      },
      visibility: {
        type: DataTypes.ENUM("private", "group", "shared"),
        allowNull: false,
        defaultValue: "private"
      },
      creatorId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        field: "creator_id"
      },
      groupId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
        field: "group_id"
      },
      allowPlusOne: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
        field: "allow_plus_one"
      },
      maxParticipants: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
        field: "max_participants",
        validate: {
          min: 1
        }
      },
      registrationDeadline: {
        type: DataTypes.DATE,
        allowNull: true,
        field: "registration_deadline"
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        field: "created_at"
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        field: "updated_at"
      }
    },
    {
      tableName: "events",
      timestamps: true
    }
  );

  Event.associate = (models) => {
    Event.belongsTo(models.User, {
      as: "creator",
      foreignKey: "creatorId"
    });
    Event.belongsTo(models.FriendGroup, {
      as: "group",
      foreignKey: "groupId"
    });
    Event.belongsToMany(models.User, {
      as: "participants",
      through: models.EventParticipant,
      foreignKey: "eventId",
      otherKey: "userId"
    });
    Event.hasMany(models.EventParticipant, {
      as: "participations",
      foreignKey: "eventId"
    });
  };

  return Event;
};
