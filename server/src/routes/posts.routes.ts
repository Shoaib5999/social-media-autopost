import express from 'express';
import { body } from 'express-validator';
import multer from 'multer';
import path from 'path';
import { Post, SocialAccount } from '../models';
import { authenticateToken } from '../middleware/auth';
import { addPostToQueue } from '../services/queue.service';

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, process.env.UPLOAD_DIR || './uploads');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'post-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760')
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Only image files are allowed'));
  }
});

// Create post
router.post(
  '/',
  authenticateToken,
  upload.single('image'),
  [
    body('content').notEmpty().trim(),
    body('socialAccountId').isInt(),
    body('publishNow').optional().isBoolean(),
    body('scheduledAt').optional().isISO8601()
  ],
  async (req, res, next) => {
    try {
      const { content, socialAccountId, publishNow, scheduledAt } = req.body;
      const imageUrl = req.file ? `/uploads/${req.file.filename}` : undefined;

      const socialAccount = await SocialAccount.findOne({
        where: { id: socialAccountId, userId: req.userId }
      });

      if (!socialAccount) {
        return res.status(404).json({ error: 'Social account not found' });
      }

      if (!publishNow && !scheduledAt) {
        return res.status(400).json({ error: 'Must provide either publishNow or scheduledAt' });
      }

      const post = await Post.create({
        userId: req.userId!,
        socialAccountId: parseInt(socialAccountId),
        content,
        imageUrl,
        platform: socialAccount.platform,
        status: 'pending',
        scheduledAt: publishNow ? new Date() : new Date(scheduledAt)
      });

      // Add to queue
      const delay = publishNow ? 0 : new Date(scheduledAt).getTime() - Date.now();
      await addPostToQueue(post.id, delay);

      res.status(201).json({
        message: 'Post created successfully',
        post
      });
    } catch (error) {
      next(error);
    }
  }
);

// Get all posts
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    const { status, platform } = req.query;
    
    const where: any = { userId: req.userId };
    if (status) where.status = status;
    if (platform) where.platform = platform;

    const posts = await Post.findAll({
      where,
      include: [{
        model: SocialAccount,
        as: 'socialAccount',
        attributes: ['id', 'platform', 'accountName']
      }],
      order: [['createdAt', 'DESC']]
    });

    res.json({ posts });
  } catch (error) {
    next(error);
  }
});

// Get single post
router.get('/:id', authenticateToken, async (req, res, next) => {
  try {
    const post = await Post.findOne({
      where: { id: req.params.id, userId: req.userId },
      include: [{
        model: SocialAccount,
        as: 'socialAccount',
        attributes: ['id', 'platform', 'accountName']
      }]
    });

    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    res.json({ post });
  } catch (error) {
    next(error);
  }
});

// Update post (only pending posts)
router.put(
  '/:id',
  authenticateToken,
  upload.single('image'),
  async (req, res, next) => {
    try {
      const post = await Post.findOne({
        where: { id: req.params.id, userId: req.userId, status: 'pending' }
      });

      if (!post) {
        return res.status(404).json({ error: 'Post not found or cannot be edited' });
      }

      const { content, scheduledAt } = req.body;
      const imageUrl = req.file ? `/uploads/${req.file.filename}` : undefined;

      await post.update({
        ...(content && { content }),
        ...(imageUrl && { imageUrl }),
        ...(scheduledAt && { scheduledAt: new Date(scheduledAt) })
      });

      res.json({ message: 'Post updated successfully', post });
    } catch (error) {
      next(error);
    }
  }
);

// Delete post (only pending posts)
router.delete('/:id', authenticateToken, async (req, res, next) => {
  try {
    const post = await Post.findOne({
      where: { id: req.params.id, userId: req.userId, status: 'pending' }
    });

    if (!post) {
      return res.status(404).json({ error: 'Post not found or cannot be deleted' });
    }

    await post.destroy();

    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// Retry failed post
router.post('/:id/retry', authenticateToken, async (req, res, next) => {
  try {
    const post = await Post.findOne({
      where: { id: req.params.id, userId: req.userId, status: 'failed' }
    });

    if (!post) {
      return res.status(404).json({ error: 'Post not found or not in failed state' });
    }

    await post.update({
      status: 'pending',
      errorMessage: null,
      retryCount: post.retryCount + 1
    });

    await addPostToQueue(post.id, 0);

    res.json({ message: 'Post retry scheduled', post });
  } catch (error) {
    next(error);
  }
});

export default router;
