import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface SocialAccountAttributes {
  id: number;
  userId: number;
  platform: 'facebook' | 'instagram';
  accountId: string;
  accountName: string;
  accessToken: string;
  refreshToken?: string;
  tokenExpiresAt?: Date;
  isActive: boolean;
  metadata?: object;
  createdAt?: Date;
  updatedAt?: Date;
}

interface SocialAccountCreationAttributes extends Optional<SocialAccountAttributes, 'id' | 'isActive'> {}

class SocialAccount extends Model<SocialAccountAttributes, SocialAccountCreationAttributes> implements SocialAccountAttributes {
  public id!: number;
  public userId!: number;
  public platform!: 'facebook' | 'instagram';
  public accountId!: string;
  public accountName!: string;
  public accessToken!: string;
  public refreshToken?: string;
  public tokenExpiresAt?: Date;
  public isActive!: boolean;
  public metadata?: object;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

SocialAccount.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    platform: {
      type: DataTypes.ENUM('facebook', 'instagram'),
      allowNull: false
    },
    accountId: {
      type: DataTypes.STRING,
      allowNull: false
    },
    accountName: {
      type: DataTypes.STRING,
      allowNull: false
    },
    accessToken: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    refreshToken: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    tokenExpiresAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    metadata: {
      type: DataTypes.JSONB,
      allowNull: true
    }
  },
  {
    sequelize,
    tableName: 'social_accounts',
    indexes: [
      {
        unique: true,
        fields: ['userId', 'platform', 'accountId']
      }
    ]
  }
);

export default SocialAccount;
