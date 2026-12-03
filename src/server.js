require("dotenv").config({ quiet: true });

const app = require("./app");
const { sequelize } = require("./models");

const port = Number(process.env.PORT || 3000);
const host = process.env.IP || process.env.HOST || "127.0.0.1";

async function startServer() {
  try {
    await sequelize.authenticate();

    app.listen(port, host, () => {
      console.log(`FriendCal API läuft auf http://${host}:${port}`);
    });
  } catch (error) {
    console.error("Datenbankverbindung konnte nicht hergestellt werden:", error);
    process.exitCode = 1;
  }
}

startServer();
