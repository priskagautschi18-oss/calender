const express = require("express");

const eventController = require("../controllers/eventController");
const asyncHandler = require("../middleware/asyncHandler");
const authenticate = require("../middleware/authenticate");

const router = express.Router();

router.use(authenticate);
router.get(
  "/common-availability",
  asyncHandler(eventController.commonAvailability)
);
router.get("/", asyncHandler(eventController.list));
router.get("/:id/participants", asyncHandler(eventController.participants));
router.post(
  "/:id/participants",
  asyncHandler(eventController.inviteParticipant)
);
router.put(
  "/:id/participants/me",
  asyncHandler(eventController.respondToInvitation)
);
router.delete(
  "/:id/participants/:userId",
  asyncHandler(eventController.removeParticipant)
);
router.get("/:id", asyncHandler(eventController.getOne));
router.post("/", asyncHandler(eventController.create));
router.put("/:id", asyncHandler(eventController.update));
router.delete("/:id", asyncHandler(eventController.remove));

module.exports = router;
