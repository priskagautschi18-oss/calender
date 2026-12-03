module.exports = (sequelize, DataTypes) => {
  const FriendGroup = sequelize.define(
    "FriendGroup",
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true
      },
      name: {
        type: DataTypes.STRING(100),
        allowNull: false
      },
      description: {
        type: DataTypes.STRING(500),
        allowNull: true
      },
      createdBy: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        field: "created_by"
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        field: "created_at"
      }
    },
    {
      tableName: "friend_groups",
      timestamps: true,
      updatedAt: false
    }
  );

  FriendGroup.associate = (models) => {
    FriendGroup.belongsTo(models.User, {
      as: "creator",
      foreignKey: "createdBy"
    });
    FriendGroup.hasMany(models.Event, {
      as: "events",
      foreignKey: "groupId"
    });
    FriendGroup.belongsToMany(models.User, {
      as: "members",
      through: models.GroupMember,
      foreignKey: "groupId",
      otherKey: "userId"
    });
    FriendGroup.hasMany(models.GroupMember, {
      as: "memberships",
      foreignKey: "groupId"
    });
  };

  return FriendGroup;
};
