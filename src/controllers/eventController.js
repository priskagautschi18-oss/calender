const eventService = require("../services/eventService");

async function list(req, res) {
  const events = await eventService.listEvents({
    userId: req.user.id,
    groupId: req.query.groupId ? Number(req.query.groupId) : undefined,
    eventType: req.query.eventType,
    visibility: req.query.visibility,
    onlyMine: req.query.onlyMine === "true",
    from: req.query.from,
    to: req.query.to
  });

  res.status(200).json({ data: events });
}

async function getOne(req, res) {
  const event = await eventService.getEventById(
    Number(req.params.id),
    req.user.id
  );

  res.status(200).json({ data: event });
}

async function create(req, res) {
  const event = await eventService.createEvent(req.body, req.user.id);

  res.status(201).json({ data: event });
}

async function update(req, res) {
  const event = await eventService.updateEvent(
    Number(req.params.id),
    req.body,
    req.user.id
  );

  res.status(200).json({ data: event });
}

async function remove(req, res) {
  await eventService.deleteEvent(Number(req.params.id), req.user.id);

  res.status(204).send();
}

async function participants(req, res) {
  const result = await eventService.getParticipants(
    Number(req.params.id),
    req.user.id
  );

  res.status(200).json({ data: result });
}

async function inviteParticipant(req, res) {
  const result = await eventService.inviteParticipant(
    Number(req.params.id),
    Number(req.body.userId),
    req.user.id
  );

  res.status(201).json({ data: result });
}

async function respondToInvitation(req, res) {
  const participation = await eventService.respondToInvitation(
    Number(req.params.id),
    req.body,
    req.user.id
  );

  res.status(200).json({ data: participation });
}

async function removeParticipant(req, res) {
  await eventService.removeParticipant(
    Number(req.params.id),
    Number(req.params.userId),
    req.user.id
  );

  res.status(204).send();
}

async function commonAvailability(req, res) {
  const userIds = String(req.query.userIds || "")
    .split(",")
    .map((value) => Number(value.trim()))
    .filter(Number.isInteger);

  const availability = await eventService.findCommonAvailability({
    userIds,
    from: req.query.from,
    to: req.query.to
  });

  res.status(200).json({ data: availability });
}

module.exports = {
  commonAvailability,
  create,
  getOne,
  inviteParticipant,
  list,
  participants,
  remove,
  removeParticipant,
  respondToInvitation,
  update
};
