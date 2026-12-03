const { Sequelize } = require("sequelize");
const configs = require("./config");

const environment = process.env.NODE_ENV || "development";
const databaseConfig = configs[environment] || configs.development;

const sequelize = new Sequelize(databaseConfig);

module.exports = sequelize;
