const express = require("express");

const authController = require("../controllers/authController");
const asyncHandler = require("../middleware/asyncHandler");
const authenticate = require("../middleware/authenticate");

const router = express.Router();

router.post("/login", asyncHandler(authController.login));
router.get("/me", authenticate, asyncHandler(authController.me));

module.exports = router;
