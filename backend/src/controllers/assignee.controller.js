import * as AssigneeService from '../services/assignee.service.js';

export async function listAssignees(req, res, next) {
  try {
    const list = await AssigneeService.listAssignees(req.user.workspaceId);
    res.json(list);
  } catch (err) {
    next(err);
  }
}

export async function createAssignee(req, res, next) {
  try {
    const a = await AssigneeService.createAssignee({ workspaceId: req.user.workspaceId, ...req.body });
    res.status(201).json(a);
  } catch (err) {
    next(err);
  }
}

export async function updateAssignee(req, res, next) {
  try {
    const a = await AssigneeService.updateAssignee(req.params.id, req.user.workspaceId, req.body);
    res.json(a);
  } catch (err) {
    next(err);
  }
}

export async function deleteAssignee(req, res, next) {
  try {
    await AssigneeService.deleteAssignee(req.params.id, req.user.workspaceId);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
