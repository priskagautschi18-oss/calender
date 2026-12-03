module.exports = (sequelize, DataTypes) => {
  const GroupMember = sequelize.define(
    "GroupMember",
    {
      userId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        primaryKey: true,
        field: "user_id"
      },
      groupId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        primaryKey: true,
        field: "group_id"
      },
      role: {
        type: DataTypes.ENUM("admin", "member"),
        allowNull: false,
        defaultValue: "member"
      },
      joinedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        field: "joined_at"
      }
    },
    {
      tableName: "group_members",
      timestamps: false
    }
  );

  GroupMember.associate = (models) => {
    GroupMember.belongsTo(models.User, {
      as: "user",
      foreignKey: "userId"
    });
    GroupMember.belongsTo(models.FriendGroup, {
      as: "group",
      foreignKey: "groupId"
    });
  };

  return GroupMember;
};
