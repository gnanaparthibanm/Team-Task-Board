import bcrypt from 'bcryptjs';
import { sequelize, Workspace, User } from '../models/index.js';
import { signToken } from '../utils/jwt.js';
import AppError from '../utils/AppError.js';
import logger from '../utils/logger.js';

/**
 * Register a new workspace + owner account atomically.
 */
export async function register({ workspaceName, name, email, password }) {
  logger.info(`[AuthService] Registering new workspace: "${workspaceName}" for ${email}`);

  const transaction = await sequelize.transaction();
  try {
    const workspace = await Workspace.create({ name: workspaceName }, { transaction });

    const hashed = await bcrypt.hash(password, 12);
    const user   = await User.create(
      { workspaceId: workspace.id, name, email, password: hashed },
      { transaction }
    );

    await transaction.commit();
    logger.info(`[AuthService] Workspace ${workspace.id} created, user ${user.id} registered.`);

    const token = signToken({ userId: user.id, workspaceId: workspace.id, email: user.email });
    return {
      token,
      user: {
        id: user.id, email: user.email, name: user.name,
        workspaceId: workspace.id, workspaceName: workspace.name,
      },
    };
  } catch (err) {
    await transaction.rollback();
    if (err.name === 'SequelizeUniqueConstraintError') {
      throw new AppError('Email already registered in this workspace.', 409, 'EMAIL_TAKEN');
    }
    throw err;
  }
}

/**
 * Validate credentials and issue a token.
 */
export async function login({ email, password, workspaceName }) {
  logger.info(`[AuthService] Login attempt for ${email}${workspaceName ? ` in workspace "${workspaceName}"` : ''}`);

  const whereClause = { email };
  const workspaceWhere = workspaceName?.trim()
    ? { name: sequelize.literal(`LOWER(name) = LOWER(${sequelize.escape(workspaceName.trim())})`) }
    : {};

  const user = await User.findOne({
    where: whereClause,
    include: [{
      model:    Workspace,
      where:    Object.keys(workspaceWhere).length ? workspaceWhere : undefined,
      required: true,
    }],
  });

  if (!user) {
    logger.warn(`[AuthService] Login failed — no match for ${email}`);
    throw new AppError('Invalid credentials.', 401, 'INVALID_CREDENTIALS');
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    logger.warn(`[AuthService] Login failed — wrong password for ${email}`);
    throw new AppError('Invalid credentials.', 401, 'INVALID_CREDENTIALS');
  }

  logger.info(`[AuthService] User ${user.id} logged in successfully.`);
  const token = signToken({ userId: user.id, workspaceId: user.Workspace.id, email: user.email });
  return {
    token,
    user: {
      id:            user.id,
      email:         user.email,
      name:          user.name,
      workspaceId:   user.Workspace.id,
      workspaceName: user.Workspace.name,
    },
  };
}

/**
 * Fetch authenticated user profile.
 */
export async function getMe(userId) {
  const user = await User.findByPk(userId, {
    attributes: ['id', 'email', 'name', 'created_at'],
    include: [{ model: Workspace, attributes: ['id', 'name'] }],
  });
  if (!user) throw new AppError('User not found.', 404, 'NOT_FOUND');
  return {
    id:            user.id,
    email:         user.email,
    name:          user.name,
    workspaceId:   user.Workspace.id,
    workspaceName: user.Workspace.name,
    createdAt:     user.created_at,
  };
}
