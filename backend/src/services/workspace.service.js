import { Workspace, Assignee } from '../models/index.js';
import AppError from '../utils/AppError.js';

export async function getWorkspace(workspaceId) {
  const ws = await Workspace.findByPk(workspaceId, {
    attributes: ['id', 'name', 'created_at'],
  });
  if (!ws) throw new AppError('Workspace not found.', 404, 'NOT_FOUND');
  return ws;
}

export async function getMembers(workspaceId) {
  return Assignee.findAll({
    where:      { workspaceId },          // camelCase
    attributes: ['id', 'name', 'email', 'avatar_color'],
    order:      [['name', 'ASC']],
  });
}
