const { Op } = require("sequelize");

const AppError = require("../errors/AppError");
const {
  Event,
  EventParticipant,
  FriendGroup,
  GroupMember,
  User,
  sequelize
} = require("../models");

const eventIncludes = [
  {
    model: User,
    as: "creator",
    attributes: ["id", "username", "name"]
  },
  {
    model: FriendGroup,
    as: "group",
    attributes: ["id", "name"],
    required: false
  },
  {
    model: User,
    as: "participants",
    attributes: ["id", "username", "name"],
    through: {
      attributes: ["status", "respondedAt", "plusOneName"]
    },
    required: false
  }
];

function parseDate(value, fieldName) {
  const date = new Date(value);

  if (!value || Number.isNaN(date.getTime())) {
    throw new AppError(`${fieldName} muss ein gültiges Datum sein.`, 400);
  }

  return date;
}

function valueFrom(data, existingEvent, property, fallback = undefined) {
  if (Object.prototype.hasOwnProperty.call(data, property)) {
    return data[property];
  }

  return existingEvent?.[property] ?? fallback;
}

function validateEventData(data, existingEvent = null) {
  const title = valueFrom(data, existingEvent, "title", "");
  const startTime = parseDate(
    valueFrom(data, existingEvent, "startTime"),
    "startTime"
  );
  const endTime = parseDate(
    valueFrom(data, existingEvent, "endTime"),
    "endTime"
  );
  const visibility = valueFrom(data, existingEvent, "visibility", "private");
  const groupId = valueFrom(data, existingEvent, "groupId", null);
  const registrationDeadline = valueFrom(
    data,
    existingEvent,
    "registrationDeadline",
    null
  );
  const maxParticipants = valueFrom(
    data,
    existingEvent,
    "maxParticipants",
    null
  );

  if (!String(title || "").trim()) {
    throw new AppError("Der Titel ist erforderlich.", 400);
  }

  if (endTime <= startTime) {
    throw new AppError("endTime muss nach startTime liegen.", 400);
  }

  if (!["private", "group", "shared"].includes(visibility)) {
    throw new AppError("Ungültige Sichtbarkeit.", 400);
  }

  if (visibility === "group" && !groupId) {
    throw new AppError(
      "Für einen Gruppentermin muss groupId angegeben werden.",
      400
    );
  }

  if (maxParticipants !== null && maxParticipants !== "") {
    const parsedMaximum = Number(maxParticipants);

    if (!Number.isInteger(parsedMaximum) || parsedMaximum < 1) {
      throw new AppError(
        "maxParticipants muss eine positive ganze Zahl sein.",
        400
      );
    }
  }

  if (registrationDeadline) {
    const deadline = parseDate(registrationDeadline, "registrationDeadline");

    if (deadline >= startTime) {
      throw new AppError(
        "Die Anmeldefrist muss vor dem Terminbeginn liegen.",
        400
      );
    }
  }
}

function eventValues(data, existingEvent = null) {
  const fields = [
    "title",
    "description",
    "location",
    "startTime",
    "endTime",
    "eventType",
    "visibility",
    "groupId",
    "allowPlusOne",
    "maxParticipants",
    "registrationDeadline"
  ];
  const values = {};

  fields.forEach((field) => {
    if (Object.prototype.hasOwnProperty.call(data, field)) {
      values[field] = data[field];
    } else if (!existingEvent && field === "visibility") {
      values.visibility = "private";
    } else if (!existingEvent && field === "eventType") {
      values.eventType = "appointment";
    }
  });

  if (values.title !== undefined) values.title = String(values.title).trim();
  if (values.description !== undefined) {
    values.description = values.description
      ? String(values.description).trim()
      : null;
  }
  if (values.location !== undefined) {
    values.location = values.location ? String(values.location).trim() : null;
  }
  if (values.groupId !== undefined) {
    values.groupId = values.groupId ? Number(values.groupId) : null;
  }
  if (values.maxParticipants !== undefined) {
    values.maxParticipants =
      values.maxParticipants === "" || values.maxParticipants === null
        ? null
        : Number(values.maxParticipants);
  }
  if (values.registrationDeadline !== undefined) {
    values.registrationDeadline = values.registrationDeadline || null;
  }
  if (values.allowPlusOne !== undefined) {
    values.allowPlusOne =
      values.allowPlusOne === true ||
      values.allowPlusOne === 1 ||
      values.allowPlusOne === "true";
  }

  const visibility =
    values.visibility ?? existingEvent?.visibility ?? "private";
  if (visibility !== "group") values.groupId = null;

  return values;
}

async function assertGroupMembership(groupId, userId) {
  if (!groupId) return;

  const membership = await GroupMember.findOne({
    where: { groupId, userId }
  });

  if (!membership) {
    throw new AppError("Du bist kein Mitglied dieser Gruppe.", 403);
  }
}

async function buildVisibilityWhere(userId) {
  const [memberships, participations] = await Promise.all([
    GroupMember.findAll({
      where: { userId },
      attributes: ["groupId"],
      raw: true
    }),
    EventParticipant.findAll({
      where: { userId },
      attributes: ["eventId"],
      raw: true
    })
  ]);

  const groupIds = memberships.map((membership) => membership.groupId);
  const invitedEventIds = participations.map((participation) => participation.eventId);

  return {
    [Op.or]: [
      { creatorId: userId },
      {
        visibility: "group",
        groupId: { [Op.in]: groupIds.length ? groupIds : [0] }
      },
      {
        visibility: { [Op.ne]: "private" },
        id: { [Op.in]: invitedEventIds.length ? invitedEventIds : [0] }
      }
    ]
  };
}

async function listEvents(filters = {}) {
  const visibilityWhere = await buildVisibilityWhere(filters.userId);
  const conditions = [visibilityWhere];

  if (filters.groupId) {
    conditions.push({ groupId: filters.groupId });
  }

  if (filters.eventType) {
    conditions.push({ eventType: filters.eventType });
  }

  if (filters.visibility) {
    conditions.push({ visibility: filters.visibility });
  }

  if (filters.onlyMine) {
    conditions.push({ creatorId: filters.userId });
  }

  if (filters.from) {
    conditions.push({ endTime: { [Op.gte]: parseDate(filters.from, "from") } });
  }

  if (filters.to) {
    conditions.push({ startTime: { [Op.lte]: parseDate(filters.to, "to") } });
  }

  return Event.findAll({
    where: { [Op.and]: conditions },
    include: eventIncludes,
    order: [["startTime", "ASC"]],
    distinct: true
  });
}

async function getEventById(id, userId, options = {}) {
  const visibilityWhere = await buildVisibilityWhere(userId);
  const event = await Event.findOne({
    where: {
      [Op.and]: [{ id }, visibilityWhere]
    },
    include: options.include === false ? undefined : eventIncludes
  });

  if (!event) {
    throw new AppError("Termin wurde nicht gefunden.", 404);
  }

  return event;
}

async function requireCreator(id, userId) {
  const event = await Event.findByPk(id);

  if (!event) {
    throw new AppError("Termin wurde nicht gefunden.", 404);
  }

  if (Number(event.creatorId) !== Number(userId)) {
    throw new AppError("Nur der Ersteller darf diesen Termin ändern.", 403);
  }

  return event;
}

async function createEvent(data, userId) {
  const values = eventValues(data);
  validateEventData(values);
  await assertGroupMembership(values.groupId, userId);

  if (
    values.visibility === "private" &&
    Array.isArray(data.participantIds) &&
    data.participantIds.length
  ) {
    throw new AppError("Private Termine können nicht geteilt werden.", 400);
  }

  return sequelize.transaction(async (transaction) => {
    const event = await Event.create(
      {
        ...values,
        creatorId: userId
      },
      { transaction }
    );

    const participantIds = Array.isArray(data.participantIds)
      ? [...new Set(data.participantIds.map(Number))]
          .filter((id) => Number.isInteger(id) && id > 0 && id !== userId)
      : [];

    if (participantIds.length) {
      const users = await User.findAll({
        where: { id: { [Op.in]: participantIds } },
        attributes: ["id"],
        transaction
      });

      await EventParticipant.bulkCreate(
        users.map((user) => ({
          userId: user.id,
          eventId: event.id,
          status: "invited",
          invitedByUserId: userId
        })),
        { transaction }
      );
    }

    return event;
  }).then((event) => getEventById(event.id, userId));
}

async function updateEvent(id, data, userId) {
  const event = await requireCreator(id, userId);
  const values = eventValues(data, event);

  validateEventData(values, event);
  await assertGroupMembership(
    values.groupId !== undefined ? values.groupId : event.groupId,
    userId
  );

  await event.update(values);

  if (event.visibility === "private") {
    await EventParticipant.destroy({ where: { eventId: event.id } });
  }

  return getEventById(id, userId);
}

async function deleteEvent(id, userId) {
  const event = await requireCreator(id, userId);
  await event.destroy();
}

async function getParticipants(eventId, userId) {
  const visibleEvent = await getEventById(eventId, userId, { include: false });
  const event = {
    id: visibleEvent.id,
    title: visibleEvent.title,
    allowPlusOne: visibleEvent.allowPlusOne,
    maxParticipants: visibleEvent.maxParticipants,
    registrationDeadline: visibleEvent.registrationDeadline,
    creatorId: visibleEvent.creatorId
  };

  const participants = await EventParticipant.findAll({
    where: { eventId },
    include: [
      {
        model: User,
        as: "user",
        attributes: ["id", "username", "name"]
      },
      {
        model: User,
        as: "invitedBy",
        attributes: ["id", "username", "name"],
        required: false
      }
    ],
    order: [["status", "ASC"]]
  });

  return { event, participants };
}

async function inviteParticipant(eventId, participantUserId, userId) {
  const event = await requireCreator(eventId, userId);

  if (event.visibility === "private") {
    throw new AppError("Private Termine können nicht geteilt werden.", 409);
  }

  const participant = await User.findByPk(participantUserId, {
    attributes: ["id", "username", "name", "email"]
  });

  if (!participant) {
    throw new AppError("Benutzer wurde nicht gefunden.", 404);
  }

  if (Number(participant.id) === Number(event.creatorId)) {
    throw new AppError("Der Ersteller ist bereits Teil des Termins.", 409);
  }

  const [participation, created] = await EventParticipant.findOrCreate({
    where: { eventId, userId: participant.id },
    defaults: {
      status: "invited",
      invitedByUserId: userId
    }
  });

  if (!created) {
    throw new AppError("Der Benutzer wurde bereits eingeladen.", 409);
  }

  return { participation, participant };
}

async function occupiedPlaces(eventId, excludedUserId = null) {
  const where = {
    eventId,
    status: "accepted"
  };

  if (excludedUserId) {
    where.userId = { [Op.ne]: excludedUserId };
  }

  const accepted = await EventParticipant.findAll({
    where,
    attributes: ["plusOneName"],
    raw: true
  });

  return (
    1 +
    accepted.reduce(
      (total, participation) => total + 1 + (participation.plusOneName ? 1 : 0),
      0
    )
  );
}

async function respondToInvitation(eventId, data, userId) {
  const event = await getEventById(eventId, userId, { include: false });
  const participation = await EventParticipant.findOne({
    where: { eventId, userId }
  });

  if (!participation) {
    throw new AppError("Für diesen Termin liegt keine Einladung vor.", 404);
  }

  const status = data.status || participation.status;
  const plusOneName =
    data.plusOneName === undefined
      ? participation.plusOneName
      : String(data.plusOneName || "").trim() || null;

  if (!["interested", "accepted", "declined"].includes(status)) {
    throw new AppError("Ungültiger Teilnehmerstatus.", 400);
  }

  if (plusOneName && !event.allowPlusOne) {
    throw new AppError("Für diesen Termin ist keine Begleitperson erlaubt.", 409);
  }

  if (
    status === "accepted" &&
    event.registrationDeadline &&
    new Date() > new Date(event.registrationDeadline)
  ) {
    throw new AppError("Die Anmeldefrist ist bereits abgelaufen.", 409);
  }

  if (status === "accepted" && event.maxParticipants) {
    const occupied = await occupiedPlaces(eventId, userId);
    const requestedPlaces = 1 + (plusOneName ? 1 : 0);

    if (occupied + requestedPlaces > event.maxParticipants) {
      throw new AppError("Für diesen Termin sind nicht genügend Plätze frei.", 409);
    }
  }

  await participation.update({
    status,
    plusOneName: status === "declined" ? null : plusOneName,
    respondedAt: new Date()
  });

  return participation;
}

async function removeParticipant(eventId, participantUserId, userId) {
  const event = await Event.findByPk(eventId);

  if (!event) {
    throw new AppError("Termin wurde nicht gefunden.", 404);
  }

  const canRemove =
    Number(event.creatorId) === Number(userId) ||
    Number(participantUserId) === Number(userId);

  if (!canRemove) {
    throw new AppError("Du darfst diese Teilnahme nicht entfernen.", 403);
  }

  const deleted = await EventParticipant.destroy({
    where: { eventId, userId: participantUserId }
  });

  if (!deleted) {
    throw new AppError("Teilnahme wurde nicht gefunden.", 404);
  }
}

function intersectIntervalSets(intervalSets) {
  if (!intervalSets.length) {
    return [];
  }

  return intervalSets.slice(1).reduce((currentOverlaps, nextIntervals) => {
    const intersections = [];

    currentOverlaps.forEach((current) => {
      nextIntervals.forEach((next) => {
        const start = new Date(Math.max(current.start.getTime(), next.start.getTime()));
        const end = new Date(Math.min(current.end.getTime(), next.end.getTime()));

        if (start < end) {
          intersections.push({ start, end });
        }
      });
    });

    return intersections;
  }, intervalSets[0]);
}

async function findCommonAvailability({ userIds, from, to }) {
  if (!Array.isArray(userIds) || userIds.length < 2) {
    throw new AppError("Mindestens zwei userIds sind erforderlich.", 400);
  }

  const normalizedUserIds = [...new Set(userIds.map(Number))].filter(
    (id) => Number.isInteger(id) && id > 0
  );

  if (normalizedUserIds.length < 2) {
    throw new AppError("Mindestens zwei gültige userIds sind erforderlich.", 400);
  }

  const rangeStart = parseDate(from, "from");
  const rangeEnd = parseDate(to, "to");

  if (rangeEnd <= rangeStart) {
    throw new AppError("to muss nach from liegen.", 400);
  }

  const availabilityEvents = await Event.findAll({
    where: {
      creatorId: { [Op.in]: normalizedUserIds },
      eventType: "availability",
      startTime: { [Op.lt]: rangeEnd },
      endTime: { [Op.gt]: rangeStart }
    },
    attributes: ["creatorId", "startTime", "endTime"],
    order: [["startTime", "ASC"]],
    raw: true
  });

  const intervalSets = normalizedUserIds.map((userId) =>
    availabilityEvents
      .filter((event) => Number(event.creatorId) === Number(userId))
      .map((event) => ({
        start: new Date(Math.max(new Date(event.startTime), rangeStart)),
        end: new Date(Math.min(new Date(event.endTime), rangeEnd))
      }))
  );

  if (intervalSets.some((intervals) => intervals.length === 0)) {
    return [];
  }

  return intersectIntervalSets(intervalSets).map((interval) => ({
    startTime: interval.start.toISOString(),
    endTime: interval.end.toISOString()
  }));
}

module.exports = {
  createEvent,
  deleteEvent,
  findCommonAvailability,
  getEventById,
  getParticipants,
  inviteParticipant,
  listEvents,
  removeParticipant,
  respondToInvitation,
  updateEvent
};
