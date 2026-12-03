const groupService = require("../services/groupService");

async function list(req, res) {
  const groups = await groupService.listGroups(req.user.id);
  res.status(200).json({ data: groups });
}

async function getOne(req, res) {
  const group = await groupService.getGroupById(Number(req.params.id), req.user.id);
  res.status(200).json({ data: group });
}

async function create(req, res) {
  const group = await groupService.createGroup(req.body, req.user.id);
  res.status(201).json({ data: group });
}

async function update(req, res) {
  const group = await groupService.updateGroup(
    Number(req.params.id),
    req.body,
    req.user.id
  );
  res.status(200).json({ data: group });
}

async function remove(req, res) {
  await groupService.deleteGroup(Number(req.params.id), req.user.id);
  res.status(204).send();
}

async function addMember(req, res) {
  const result = await groupService.addMember(
    Number(req.params.id),
    Number(req.body.userId),
    req.user.id
  );
  res.status(201).json({ data: result });
}

async function removeMember(req, res) {
  await groupService.removeMember(
    Number(req.params.id),
    Number(req.params.userId),
    req.user.id
  );
  res.status(204).send();
}

module.exports = {
  addMember,
  create,
  getOne,
  list,
  remove,
  removeMember,
  update
};
