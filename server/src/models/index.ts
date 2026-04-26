import User from './User';
import SocialAccount from './SocialAccount';
import Post from './Post';

// Define associations
User.hasMany(SocialAccount, { foreignKey: 'userId', as: 'socialAccounts' });
SocialAccount.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasMany(Post, { foreignKey: 'userId', as: 'posts' });
Post.belongsTo(User, { foreignKey: 'userId', as: 'user' });

SocialAccount.hasMany(Post, { foreignKey: 'socialAccountId', as: 'posts' });
Post.belongsTo(SocialAccount, { foreignKey: 'socialAccountId', as: 'socialAccount' });

export { User, SocialAccount, Post };

export const syncDatabase = async (force = false) => {
  try {
    await User.sync({ force });
    await SocialAccount.sync({ force });
    await Post.sync({ force });
    console.log('✓ Database synced successfully');
  } catch (error) {
    console.error('Database sync error:', error);
    throw error;
  }
};
