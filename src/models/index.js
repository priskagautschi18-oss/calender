const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const models = {
  User: require("./User")(sequelize, DataTypes),
  FriendGroup: require("./FriendGroup")(sequelize, DataTypes),
  Event: require("./Event")(sequelize, DataTypes),
  GroupMember: require("./GroupMember")(sequelize, DataTypes),
  EventParticipant: require("./EventParticipant")(sequelize, DataTypes)
};

Object.values(models).forEach((model) => {
  if (typeof model.associate === "function") {
    model.associate(models);
  }
});

module.exports = {
  sequelize,
  ...models
};
