import { Worker, Job } from 'bullmq';
import Redis from 'ioredis';
import dotenv from 'dotenv';
import { Sequelize } from 'sequelize';
import { initModels, Post, SocialAccount } from './models';
import { SocialMediaService } from './services/social.service';

dotenv.config({ path: '../.env' });

const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  maxRetriesPerRequest: null
});

const sequelize = new Sequelize(process.env.DATABASE_URL!, {
  dialect: 'postgres',
  logging: false
});

initModels(sequelize);

interface PostJobData {
  postId: number;
}

const processPost = async (job: Job<PostJobData>) => {
  const { postId } = job.data;
  
  console.log(`[${new Date().toISOString()}] Processing post ${postId}`);

  try {
    const post = await Post.findByPk(postId, {
      include: [{
        model: SocialAccount,
        as: 'socialAccount'
      }]
    });

    if (!post) {
      throw new Error(`Post ${postId} not found`);
    }

    if (post.status !== 'pending') {
      console.log(`Post ${postId} is not pending (status: ${post.status}). Skipping.`);
      return;
    }

    const socialAccount = post.socialAccount;
    if (!socialAccount) {
      throw new Error('Social account not found');
    }

    let result;

    if (socialAccount.platform === 'facebook') {
      result = await SocialMediaService.publishToFacebook(
        socialAccount.accountId,
        socialAccount.accessToken,
        post.content,
        post.imageUrl
      );
    } else if (socialAccount.platform === 'instagram') {
      if (!post.imageUrl) {
        throw new Error('Instagram posts require an image');
      }
      result = await SocialMediaService.publishToInstagram(
        socialAccount.accountId,
        socialAccount.accessToken,
        post.content,
        post.imageUrl
      );
    } else {
      throw new Error(`Unsupported platform: ${socialAccount.platform}`);
    }

    await post.update({
      status: 'published',
      publishedAt: new Date(),
      platformPostId: result.id || result.post_id,
      errorMessage: null
    });

    console.log(`✓ Post ${postId} published successfully to ${socialAccount.platform}`);

    return { success: true, platformPostId: result.id };

  } catch (error: any) {
    console.error(`✗ Failed to publish post ${postId}:`, error.message);

    const post = await Post.findByPk(postId);
    if (post) {
      await post.update({
        status: 'failed',
        errorMessage: error.message,
        retryCount: post.retryCount + 1
      });
    }

    throw error;
  }
};

const worker = new Worker<PostJobData>('post-publishing', processPost, {
  connection: redis,
  concurrency: 5,
  limiter: {
    max: 10,
    duration: 60000
  }
});

worker.on('completed', (job) => {
  console.log(`Job ${job.id} completed successfully`);
});

worker.on('failed', (job, err) => {
  console.error(`Job ${job?.id} failed:`, err.message);
});

worker.on('error', (err) => {
  console.error('Worker error:', err);
});

const startWorker = async () => {
  try {
    await sequelize.authenticate();
    console.log('✓ Worker connected to database');
    console.log('✓ Worker started and listening for jobs...');
  } catch (error) {
    console.error('Failed to start worker:', error);
    process.exit(1);
  }
};

startWorker();

process.on('SIGTERM', async () => {
  console.log('SIGTERM received, closing worker...');
  await worker.close();
  process.exit(0);
});
