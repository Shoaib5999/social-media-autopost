import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface PostAttributes {
  id: number;
  userId: number;
  socialAccountId: number;
  content: string;
  imageUrl?: string;
  platform: 'facebook' | 'instagram';
  status: 'pending' | 'published' | 'failed';
  scheduledAt?: Date;
  publishedAt?: Date;
  platformPostId?: string;
  errorMessage?: string;
  retryCount: number;
  metadata?: object;
  createdAt?: Date;
  updatedAt?: Date;
}

interface PostCreationAttributes extends Optional<PostAttributes, 'id' | 'status' | 'retryCount'> {}

class Post extends Model<PostAttributes, PostCreationAttributes> implements PostAttributes {
  public id!: number;
  public userId!: number;
  public socialAccountId!: number;
  public content!: string;
  public imageUrl?: string;
  public platform!: 'facebook' | 'instagram';
  public status!: 'pending' | 'published' | 'failed';
  public scheduledAt?: Date;
  public publishedAt?: Date;
  public platformPostId?: string;
  public errorMessage?: string;
  public retryCount!: number;
  public metadata?: object;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Post.init(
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
    socialAccountId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'social_accounts',
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    imageUrl: {
      type: DataTypes.STRING,
      allowNull: true
    },
    platform: {
      type: DataTypes.ENUM('facebook', 'instagram'),
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('pending', 'published', 'failed'),
      defaultValue: 'pending'
    },
    scheduledAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    publishedAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    platformPostId: {
      type: DataTypes.STRING,
      allowNull: true
    },
    errorMessage: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    retryCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    metadata: {
      type: DataTypes.JSONB,
      allowNull: true
    }
  },
  {
    sequelize,
    tableName: 'posts',
    indexes: [
      {
        fields: ['userId']
      },
      {
        fields: ['status']
      },
      {
        fields: ['scheduledAt']
      }
    ]
  }
);

export default Post;
