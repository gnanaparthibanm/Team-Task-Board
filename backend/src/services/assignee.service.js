import { Assignee } from '../models/index.js';
import AppError from '../utils/AppError.js';
import logger from '../utils/logger.js';

const COLORS = [
  '#6366f1','#8b5cf6','#ec4899','#f59e0b','#10b981',
  '#3b82f6','#ef4444','#14b8a6','#f97316','#84cc16',
];

export async function listAssignees(workspaceId) {
  const rows = await Assignee.findAll({
    where:      { workspaceId },          // camelCase JS property
    attributes: ['id', 'name', 'email', 'avatar_color', 'created_at'],
    order:      [['name', 'ASC']],
  });
  return rows;
}

export async function createAssignee({ workspaceId, name, email, avatarColor }) {
  const count = await Assignee.count({ where: { workspaceId } });
  const color = avatarColor || COLORS[count % COLORS.length];

  try {
    const a = await Assignee.create({
      workspaceId,            // camelCase → Sequelize maps to workspace_id
      name,
      email,
      avatarColor: color,     // camelCase → maps to avatar_color
    });
    logger.info(`[AssigneeService] Created assignee ${a.id} in workspace ${workspaceId}`);
    return a;
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      throw new AppError('An assignee with this email already exists.', 409, 'EMAIL_TAKEN');
    }
    throw err;
  }
}

export async function updateAssignee(id, workspaceId, { name, email, avatarColor }) {
  const a = await Assignee.findOne({ where: { id, workspaceId } });
  if (!a) throw new AppError('Assignee not found.', 404, 'NOT_FOUND');

  const patch = {};
  if (name        !== undefined) patch.name        = name;
  if (email       !== undefined) patch.email       = email;
  if (avatarColor !== undefined) patch.avatarColor = avatarColor; // camelCase

  if (!Object.keys(patch).length) throw new AppError('Nothing to update.', 400, 'EMPTY_UPDATE');

  try {
    await a.update(patch);
    logger.info(`[AssigneeService] Updated assignee ${id}`);
    return a;
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      throw new AppError('Email already in use.', 409, 'EMAIL_TAKEN');
    }
    throw err;
  }
}

export async function deleteAssignee(id, workspaceId) {
  const a = await Assignee.findOne({ where: { id, workspaceId } });
  if (!a) throw new AppError('Assignee not found.', 404, 'NOT_FOUND');
  await a.destroy();
  logger.info(`[AssigneeService] Deleted assignee ${id}`);
}
