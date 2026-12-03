const express = require("express");

const groupController = require("../controllers/groupController");
const asyncHandler = require("../middleware/asyncHandler");
const authenticate = require("../middleware/authenticate");

const router = express.Router();

router.use(authenticate);
router.get("/", asyncHandler(groupController.list));
router.get("/:id", asyncHandler(groupController.getOne));
router.post("/", asyncHandler(groupController.create));
router.put("/:id", asyncHandler(groupController.update));
router.delete("/:id", asyncHandler(groupController.remove));
router.post("/:id/members", asyncHandler(groupController.addMember));
router.delete("/:id/members/:userId", asyncHandler(groupController.removeMember));

module.exports = router;
