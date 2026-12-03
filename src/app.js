const express = require("express");
const path = require("path");

const apiRoutes = require("./routes");
const { errorHandler, notFoundHandler } = require("./middleware/errorHandler");

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use("/api", apiRoutes);

const projectRoot = path.resolve(__dirname, "..");

app.get("/", (req, res) => {
  res.sendFile(path.join(projectRoot, "index.html"));
});
app.get("/index.html", (req, res) => {
  res.sendFile(path.join(projectRoot, "index.html"));
});
app.get("/calendar.html", (req, res) => {
  res.sendFile(path.join(projectRoot, "calendar.html"));
});
app.get("/style.css", (req, res) => {
  res.sendFile(path.join(projectRoot, "style.css"));
});
app.get("/login.js", (req, res) => {
  res.sendFile(path.join(projectRoot, "login.js"));
});
app.get("/calendar.js", (req, res) => {
  res.sendFile(path.join(projectRoot, "calendar.js"));
});

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
