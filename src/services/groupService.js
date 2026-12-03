const { Op } = require("sequelize");

const AppError = require("../errors/AppError");
const { FriendGroup, GroupMember, User, sequelize } = require("../models");

const groupIncludes = [
  {
    model: User,
    as: "creator",
    attributes: ["id", "username", "name"]
  },
  {
    model: User,
    as: "members",
    attributes: ["id", "username", "name", "email"],
    through: { attributes: ["role", "joinedAt"] },
    required: false
  }
];

function validateGroupData(data, requireName = false) {
  if (
    (requireName || Object.prototype.hasOwnProperty.call(data, "name")) &&
    !String(data.name || "").trim()
  ) {
    throw new AppError("Der Gruppenname ist erforderlich.", 400);
  }

  if (data.name !== undefined && String(data.name).trim().length > 100) {
    throw new AppError("Der Gruppenname darf höchstens 100 Zeichen enthalten.", 400);
  }
}

async function getMembership(groupId, userId) {
  return GroupMember.findOne({ where: { groupId, userId } });
}

async function requireAdmin(groupId, userId) {
  const membership = await getMembership(groupId, userId);

  if (!membership || membership.role !== "admin") {
    throw new AppError("Nur Gruppenadministratoren dürfen diese Aktion ausführen.", 403);
  }

  return membership;
}

async function listGroups(userId) {
  const memberships = await GroupMember.findAll({
    where: { userId },
    attributes: ["groupId"],
    raw: true
  });
  const groupIds = memberships.map((membership) => membership.groupId);

  if (!groupIds.length) {
    return [];
  }

  return FriendGroup.findAll({
    where: { id: { [Op.in]: groupIds } },
    include: groupIncludes,
    order: [["name", "ASC"]],
    distinct: true
  });
}

async function getGroupById(id, userId) {
  const membership = await getMembership(id, userId);

  if (!membership) {
    throw new AppError("Gruppe wurde nicht gefunden.", 404);
  }

  const group = await FriendGroup.findByPk(id, { include: groupIncludes });

  if (!group) {
    throw new AppError("Gruppe wurde nicht gefunden.", 404);
  }

  return group;
}

async function createGroup(data, userId) {
  validateGroupData(data, true);

  return sequelize.transaction(async (transaction) => {
    const group = await FriendGroup.create(
      {
        name: String(data.name).trim(),
        description: data.description ? String(data.description).trim() : null,
        createdBy: userId
      },
      { transaction }
    );

    await GroupMember.create(
      {
        userId,
        groupId: group.id,
        role: "admin",
        joinedAt: new Date()
      },
      { transaction }
    );

    return group;
  });
}

async function updateGroup(id, data, userId) {
  await requireAdmin(id, userId);
  validateGroupData(data);

  const group = await FriendGroup.findByPk(id);

  if (!group) {
    throw new AppError("Gruppe wurde nicht gefunden.", 404);
  }

  const updates = {};
  if (data.name !== undefined) updates.name = String(data.name).trim();
  if (data.description !== undefined) {
    updates.description = data.description ? String(data.description).trim() : null;
  }

  await group.update(updates);
  return getGroupById(id, userId);
}

async function deleteGroup(id, userId) {
  await requireAdmin(id, userId);

  const group = await FriendGroup.findByPk(id);

  if (!group) {
    throw new AppError("Gruppe wurde nicht gefunden.", 404);
  }

  await group.destroy();
}

async function addMember(groupId, memberUserId, userId) {
  await requireAdmin(groupId, userId);

  const member = await User.findByPk(memberUserId, {
    attributes: ["id", "username", "name", "email"]
  });

  if (!member) {
    throw new AppError("Benutzer wurde nicht gefunden.", 404);
  }

  const [membership, created] = await GroupMember.findOrCreate({
    where: { groupId, userId: memberUserId },
    defaults: {
      role: "member",
      joinedAt: new Date()
    }
  });

  if (!created) {
    throw new AppError("Der Benutzer ist bereits Mitglied dieser Gruppe.", 409);
  }

  return { membership, member };
}

async function removeMember(groupId, memberUserId, userId) {
  await requireAdmin(groupId, userId);

  const group = await FriendGroup.findByPk(groupId);

  if (!group) {
    throw new AppError("Gruppe wurde nicht gefunden.", 404);
  }

  if (Number(group.createdBy) === Number(memberUserId)) {
    throw new AppError("Der Ersteller kann nicht aus der Gruppe entfernt werden.", 409);
  }

  const deleted = await GroupMember.destroy({
    where: { groupId, userId: memberUserId }
  });

  if (!deleted) {
    throw new AppError("Gruppenmitglied wurde nicht gefunden.", 404);
  }
}

module.exports = {
  addMember,
  createGroup,
  deleteGroup,
  getGroupById,
  listGroups,
  removeMember,
  updateGroup
};
