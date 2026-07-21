import sequelize from '../config/database.js';
import Workspace from './Workspace.js';
import User      from './User.js';
import Assignee  from './Assignee.js';
import Task      from './Task.js';

// ── Associations ──────────────────────────────────────────────────────────────

// Workspace → Users
Workspace.hasMany(User,     { foreignKey: 'workspace_id', onDelete: 'CASCADE' });
User.belongsTo(Workspace,   { foreignKey: 'workspace_id' });

// Workspace → Assignees
Workspace.hasMany(Assignee, { foreignKey: 'workspace_id', onDelete: 'CASCADE' });
Assignee.belongsTo(Workspace, { foreignKey: 'workspace_id' });

// Workspace → Tasks
Workspace.hasMany(Task,     { foreignKey: 'workspace_id', onDelete: 'CASCADE' });
Task.belongsTo(Workspace,   { foreignKey: 'workspace_id' });

// Task self-referential (parent / children)
Task.hasMany(Task,  { as: 'subtasks',  foreignKey: 'parent_id', onDelete: 'CASCADE' });
Task.belongsTo(Task, { as: 'parent',   foreignKey: 'parent_id' });

// Task → Assignee
Assignee.hasMany(Task,    { foreignKey: 'assignee_id', onDelete: 'SET NULL' });
Task.belongsTo(Assignee,  { as: 'assignee', foreignKey: 'assignee_id' });

export { sequelize, Workspace, User, Assignee, Task };
