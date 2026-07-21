import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

class Workspace extends Model {}

Workspace.init(
  {
    id: {
      type:         DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey:   true,
    },
    name: {
      type:      DataTypes.STRING(255),
      allowNull: false,
      validate:  { notEmpty: { msg: 'Workspace name cannot be empty.' } },
    },
  },
  {
    sequelize,
    modelName:  'Workspace',
    tableName:  'workspaces',
    timestamps: true,
    createdAt:  'created_at',
    updatedAt:  false,
  }
);

export default Workspace;
