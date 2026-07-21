import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

class Task extends Model {}

Task.init(
  {
    id: {
      type:         DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey:   true,
    },
    workspaceId: {
      type:      DataTypes.UUID,
      allowNull: false,
      field:     'workspace_id',
    },
    parentId: {
      type:  DataTypes.UUID,
      field: 'parent_id',
    },
    title: {
      type:      DataTypes.STRING(255),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
    },
    status: {
      type:         DataTypes.ENUM('Todo', 'In Progress', 'Done'),
      allowNull:    false,
      defaultValue: 'Todo',
    },
    assigneeId: {
      type:  DataTypes.UUID,
      field: 'assignee_id',
    },
    dueDate: {
      type:  DataTypes.DATEONLY,
      field: 'due_date',
    },
  },
  {
    sequelize,
    modelName:  'Task',
    tableName:  'tasks',
    timestamps: true,
    createdAt:  'created_at',
    updatedAt:  'updated_at',
  }
);

export default Task;
