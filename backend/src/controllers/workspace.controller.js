import * as WorkspaceService from '../services/workspace.service.js';

export async function getWorkspace(req, res, next) {
  try {
    const ws = await WorkspaceService.getWorkspace(req.user.workspaceId);
    res.json(ws);
  } catch (err) {
    next(err);
  }
}

export async function getMembers(req, res, next) {
  try {
    const members = await WorkspaceService.getMembers(req.user.workspaceId);
    res.json(members);
  } catch (err) {
    next(err);
  }
}
