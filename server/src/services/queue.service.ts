import { Queue } from 'bullmq';
import redis from '../config/redis';

export const postQueue = new Queue('post-publishing', {
  connection: redis
});

export const addPostToQueue = async (postId: number, delay: number = 0) => {
  await postQueue.add(
    'publish-post',
    { postId },
    {
      delay: Math.max(0, delay),
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 60000
      },
      removeOnComplete: {
        age: 86400
      },
      removeOnFail: {
        age: 172800
      }
    }
  );
};
