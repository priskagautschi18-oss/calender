const express = require("express");

const userController = require("../controllers/userController");
const asyncHandler = require("../middleware/asyncHandler");
const authenticate = require("../middleware/authenticate");

const router = express.Router();

router.use(authenticate);
router.get("/", asyncHandler(userController.list));

module.exports = router;
