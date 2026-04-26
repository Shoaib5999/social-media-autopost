import { Sequelize, DataTypes, Model } from 'sequelize';

export class Post extends Model {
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
  public socialAccount?: SocialAccount;
}

export class SocialAccount extends Model {
  public id!: number;
  public userId!: number;
  public platform!: 'facebook' | 'instagram';
  public accountId!: string;
  public accountName!: string;
  public accessToken!: string;
}

export const initModels = (sequelize: Sequelize) => {
  Post.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      socialAccountId: {
        type: DataTypes.INTEGER,
        allowNull: false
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
      tableName: 'posts'
    }
  );

  SocialAccount.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false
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
      }
    },
    {
      sequelize,
      tableName: 'social_accounts'
    }
  );

  Post.belongsTo(SocialAccount, { foreignKey: 'socialAccountId', as: 'socialAccount' });
};
