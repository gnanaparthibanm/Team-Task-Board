import * as TaskService from '../services/task.service.js';

export async function listTasks(req, res, next) {
  try {
    const { workspaceId } = req.user;
    const { page, limit, status, assigneeId, sortBy, sortOrder, parentId } = req.query;
    const result = await TaskService.listTasks({
      workspaceId,
      page:       page    ? Number(page)    : 1,
      limit:      limit   ? Number(limit)   : 15,
      status,
      assigneeId,
      sortBy,
      sortOrder,
      parentId,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getTask(req, res, next) {
  try {
    const task = await TaskService.getTask(req.params.id, req.user.workspaceId);
    res.json(task);
  } catch (err) {
    next(err);
  }
}

export async function createTask(req, res, next) {
  try {
    const task = await TaskService.createTask({ workspaceId: req.user.workspaceId, ...req.body });
    res.status(201).json(task);
  } catch (err) {
    next(err);
  }
}

export async function updateTask(req, res, next) {
  try {
    const task = await TaskService.updateTask(req.params.id, req.user.workspaceId, req.body);
    res.json(task);
  } catch (err) {
    next(err);
  }
}

export async function deleteTask(req, res, next) {
  try {
    await TaskService.deleteTask(req.params.id, req.user.workspaceId);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function listSubtasks(req, res, next) {
  try {
    const subs = await TaskService.listSubtasks(req.params.id, req.user.workspaceId);
    res.json(subs);
  } catch (err) {
    next(err);
  }
}
