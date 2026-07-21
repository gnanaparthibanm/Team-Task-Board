import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

class Assignee extends Model {}

Assignee.init(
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
    name: {
      type:      DataTypes.STRING(255),
      allowNull: false,
    },
    email: {
      type:      DataTypes.STRING(255),
      allowNull: false,
      validate:  { isEmail: { msg: 'Must be a valid email.' } },
    },
    avatarColor: {
      type:         DataTypes.STRING(7),
      allowNull:    false,
      defaultValue: '#6366f1',
      field:        'avatar_color',
    },
  },
  {
    sequelize,
    modelName:  'Assignee',
    tableName:  'assignees',
    timestamps: true,
    createdAt:  'created_at',
    updatedAt:  false,
    indexes: [
      { unique: true, fields: ['workspace_id', 'email'] },
    ],
  }
);

export default Assignee;
