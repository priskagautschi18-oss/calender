const express = require("express");

const authRoutes = require("./authRoutes");
const eventRoutes = require("./eventRoutes");
const groupRoutes = require("./groupRoutes");
const userRoutes = require("./userRoutes");

const router = express.Router();

router.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

router.use("/auth", authRoutes);
router.use("/events", eventRoutes);
router.use("/groups", groupRoutes);
router.use("/users", userRoutes);

module.exports = router;
