require("dotenv").config({ quiet: true });

function createConfig() {
  return {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    dialect: "mysql",
    logging: process.env.DB_LOGGING === "true" ? console.log : false,
    define: {
      underscored: true,
      freezeTableName: true
    }
  };
}

module.exports = {
  development: createConfig(),
  test: createConfig(),
  production: createConfig()
};
