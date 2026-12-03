module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define(
    "User",
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true
      },
      username: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true,
        validate: {
          len: [3, 50]
        }
      },
      name: {
        type: DataTypes.STRING(100),
        allowNull: false
      },
      email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
        validate: {
          isEmail: true
        }
      },
      passwordHash: {
        type: DataTypes.STRING(255),
        allowNull: false,
        field: "password_hash"
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        field: "created_at"
      }
    },
    {
      tableName: "users",
      timestamps: true,
      updatedAt: false
    }
  );

  User.associate = (models) => {
    User.hasMany(models.FriendGroup, {
      as: "createdGroups",
      foreignKey: "createdBy"
    });
    User.hasMany(models.Event, {
      as: "createdEvents",
      foreignKey: "creatorId"
    });
    User.belongsToMany(models.FriendGroup, {
      as: "groups",
      through: models.GroupMember,
      foreignKey: "userId",
      otherKey: "groupId"
    });
    User.belongsToMany(models.Event, {
      as: "events",
      through: models.EventParticipant,
      foreignKey: "userId",
      otherKey: "eventId"
    });
    User.hasMany(models.EventParticipant, {
      as: "eventParticipations",
      foreignKey: "userId"
    });
    User.hasMany(models.EventParticipant, {
      as: "sentInvitations",
      foreignKey: "invitedByUserId"
    });
  };

  return User;
};
