import { Op } from 'sequelize';
import { Task, Assignee } from '../models/index.js';
import AppError from '../utils/AppError.js';
import logger from '../utils/logger.js';

// Assignee eager-load config
const getTaskInclude = () => [
  {
    model:      Assignee,
    as:         'assignee',
    attributes: ['id', 'name', 'email', 'avatar_color'],
    required:   false,
  },
];

// Allowed sort columns (JS property names mapped to DB cols via Sequelize)
const SORT_MAP = {
  created_at: 'created_at',
  updated_at: 'updated_at',
  due_date:   'dueDate',
  title:      'title',
};

// ── List tasks ────────────────────────────────────────────────────────────────
export async function listTasks({
  workspaceId,
  page = 1, limit = 15,
  status, assigneeId,
  sortBy = 'created_at', sortOrder = 'DESC',
  parentId,
}) {
  const offset = (page - 1) * limit;

  // Use camelCase JS property names for Sequelize where clauses
  const where = { workspaceId };

  if (parentId !== undefined) {
    where.parentId = parentId;
  } else {
    where.parentId = null;
  }
  if (status)     where.status     = status;
  if (assigneeId) where.assigneeId = assigneeId;

  const orderField = SORT_MAP[sortBy] ?? 'created_at';
  const orderDir   = sortOrder?.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

  const { count, rows } = await Task.findAndCountAll({
    where,
    include: getTaskInclude(),
    order:   [[orderField, orderDir]],
    limit,
    offset,
  });

  // Subtask counts — still use camelCase in where
  const taskIds = rows.map(t => t.id);
  const subtaskRows = taskIds.length
    ? await Task.findAll({
        where:      { parentId: { [Op.in]: taskIds } },
        attributes: ['parentId', 'status'],
        raw:        true,
      })
    : [];

  const countMap = {};
  const openMap  = {};
  for (const sub of subtaskRows) {
    const pid = sub.parentId ?? sub.parent_id; // raw:true returns DB col name
    countMap[pid] = (countMap[pid] || 0) + 1;
    if (sub.status !== 'Done') openMap[pid] = (openMap[pid] || 0) + 1;
  }

  const data = rows.map(t => ({
    ...t.toJSON(),
    due_date:           t.dueDate,
    assignee_name:      t.assignee?.name        ?? null,
    assignee_color:     t.assignee?.avatar_color ?? null,
    subtask_count:      countMap[t.id] || 0,
    open_subtask_count: openMap[t.id]  || 0,
  }));

  logger.debug(`[TaskService] listTasks workspace=${workspaceId} total=${count} page=${page}`);
  return {
    data,
    pagination: { page, limit, total: count, totalPages: Math.ceil(count / limit) },
  };
}

// ── Get single task with subtasks ─────────────────────────────────────────────
export async function getTask(taskId, workspaceId) {
  const task = await Task.findOne({
    where:   { id: taskId, workspaceId },
    include: [
      ...getTaskInclude(),
      {
        model:   Task,
        as:      'subtasks',
        include: getTaskInclude(),
      },
    ],
    order: [[{ model: Task, as: 'subtasks' }, 'created_at', 'ASC']],
  });
  if (!task) throw new AppError('Task not found.', 404, 'NOT_FOUND');

  const plain = task.toJSON();
  plain.due_date = plain.dueDate;
  plain.assignee_name  = plain.assignee?.name        ?? null;
  plain.assignee_color = plain.assignee?.avatar_color ?? null;
  plain.subtasks = (plain.subtasks || []).map(s => ({
    ...s,
    due_date:       s.dueDate,
    assignee_name:  s.assignee?.name        ?? null,
    assignee_color: s.assignee?.avatar_color ?? null,
  }));
  return plain;
}

// ── Create task ───────────────────────────────────────────────────────────────
export async function createTask({
  workspaceId, title, description,
  status = 'Todo', assigneeId, assignee_id, dueDate, due_date, parentId, parent_id,
}) {
  const finalParentId = parentId ?? parent_id;
  const finalAssigneeId = assigneeId ?? assignee_id;
  const finalDueDate = dueDate ?? due_date;

  // Verify parent belongs to workspace
  if (finalParentId) {
    const parent = await Task.findOne({ where: { id: finalParentId, workspaceId } });
    if (!parent) throw new AppError('Parent task not found.', 404, 'NOT_FOUND');
  }

  // Verify assignee belongs to workspace
  if (finalAssigneeId) {
    const a = await Assignee.findOne({ where: { id: finalAssigneeId, workspaceId } });
    if (!a) throw new AppError('Assignee not found in this workspace.', 400, 'INVALID_ASSIGNEE');
  }

  // Use camelCase JS property names — Sequelize maps them to DB columns via `field:`
  const task = await Task.create({
    workspaceId,
    parentId:   finalParentId   || null,
    title,
    description: description || null,
    status,
    assigneeId: finalAssigneeId || null,
    dueDate:    finalDueDate    || null,
  });

  logger.info(`[TaskService] Created task ${task.id} in workspace ${workspaceId}`);
  const plain = task.toJSON();
  plain.due_date = plain.dueDate;
  return plain;
}

// ── Update task ───────────────────────────────────────────────────────────────
export async function updateTask(taskId, workspaceId, updates) {
  const task = await Task.findOne({ where: { id: taskId, workspaceId } });
  if (!task) throw new AppError('Task not found.', 404, 'NOT_FOUND');

  const { title, description, status } = updates;
  const finalAssigneeId = updates.assigneeId ?? updates.assignee_id;
  const finalDueDate = updates.dueDate ?? updates.due_date;

  // Business rule: cannot mark Done with open subtasks
  if (status === 'Done' && task.status !== 'Done') {
    const openSubs = await Task.count({
      where: { parentId: taskId, status: { [Op.ne]: 'Done' } },
    });
    if (openSubs > 0) {
      throw new AppError('Cannot mark task as Done while it has open sub-tasks.', 409, 'OPEN_SUBTASKS');
    }
  }

  // Verify assignee
  if (finalAssigneeId !== undefined && finalAssigneeId !== null) {
    const a = await Assignee.findOne({ where: { id: finalAssigneeId, workspaceId } });
    if (!a) throw new AppError('Assignee not found in this workspace.', 400, 'INVALID_ASSIGNEE');
  }

  // Build patch using camelCase JS property names
  const patch = {};
  if (title       !== undefined) patch.title       = title;
  if (description !== undefined) patch.description = description;
  if (status      !== undefined) patch.status      = status;
  
  if (updates.dueDate !== undefined || updates.due_date !== undefined) {
    patch.dueDate = finalDueDate || null;
  }
  
  if (updates.assigneeId !== undefined || updates.assignee_id !== undefined || 'assigneeId' in updates || 'assignee_id' in updates) {
    patch.assigneeId = finalAssigneeId || null;
  }

  if (!Object.keys(patch).length) throw new AppError('No fields to update.', 400, 'EMPTY_UPDATE');

  await task.update(patch);
  logger.info(`[TaskService] Updated task ${taskId}`);
  const plain = task.toJSON();
  plain.due_date = plain.dueDate;
  return plain;
}

// ── Delete task ───────────────────────────────────────────────────────────────
export async function deleteTask(taskId, workspaceId) {
  const task = await Task.findOne({ where: { id: taskId, workspaceId } });
  if (!task) throw new AppError('Task not found.', 404, 'NOT_FOUND');
  await task.destroy();
  logger.info(`[TaskService] Deleted task ${taskId}`);
}

// ── List subtasks ─────────────────────────────────────────────────────────────
export async function listSubtasks(taskId, workspaceId) {
  const parent = await Task.findOne({ where: { id: taskId, workspaceId } });
  if (!parent) throw new AppError('Task not found.', 404, 'NOT_FOUND');

  const subs = await Task.findAll({
    where:   { parentId: taskId },
    include: getTaskInclude(),
    order:   [['created_at', 'ASC']],
  });
  return subs.map(s => ({
    ...s.toJSON(),
    due_date:       s.dueDate,
    assignee_name:  s.assignee?.name        ?? null,
    assignee_color: s.assignee?.avatar_color ?? null,
  }));
}
