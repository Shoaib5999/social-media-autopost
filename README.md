# Social Media Scheduler

A full-stack social media scheduling system similar to Buffer, built with React, Node.js, PostgreSQL, and BullMQ.

## Features

- **User Authentication**: Secure JWT-based signup and login
- **Social Media Integration**: Connect Facebook Pages and Instagram Business accounts via OAuth
- **Post Creation**: Create posts with text and images
- **Smart Scheduling**: Schedule posts for later or publish immediately
- **Queue System**: BullMQ-powered job queue with automatic retries
- **Real-time Status**: Track post status (pending, published, failed)
- **Dashboard**: Modern UI to manage accounts and posts
- **Multi-Platform**: Support for Facebook and Instagram

## Tech Stack

### Frontend
- React 18 with TypeScript
- Vite for fast development
- Tailwind CSS for styling
- React Router for navigation
- Axios for API calls
- React Toastify for notifications

### Backend
- Node.js with Express
- TypeScript
- PostgreSQL with Sequelize ORM
- JWT authentication
- Multer for file uploads
- BullMQ with Redis for job queuing

### Worker
- BullMQ worker service
- Automatic retry logic
- Facebook & Instagram Graph API integration

## Prerequisites

Before you begin, ensure you have the following installed:
- Node.js (v18 or higher)
- PostgreSQL (v14 or higher)
- Redis (v6 or higher)
- npm or yarn

## Installation

You can run this project either with Docker (recommended) or manually.

### Option 1: Docker (Recommended)

The easiest way to get started:

```bash
# 1. Update environment variables
cp .env.docker .env
# Edit .env with your Facebook App credentials

# 2. Start all services
docker-compose up

# The application will be available at:
# - Frontend: http://localhost:3000
# - Backend: http://localhost:5000
# - PostgreSQL: localhost:5432
# - Redis: localhost:6379
```

That's it! Docker will handle:
- PostgreSQL database setup
- Redis setup
- All dependencies installation
- Running all services

### Option 2: Manual Installation

### 1. Clone the repository

```bash
cd "facebook autopost"
```

### 2. Create environment file

Copy the example environment file and update with your values:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# Database
DATABASE_URL=postgresql://your_user:your_password@localhost:5432/social_scheduler

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-to-something-secure
JWT_EXPIRES_IN=7d

# Server
PORT=5000
NODE_ENV=development

# Facebook OAuth
FACEBOOK_APP_ID=your-facebook-app-id
FACEBOOK_APP_SECRET=your-facebook-app-secret
FACEBOOK_REDIRECT_URI=http://localhost:5000/api/oauth/facebook/callback

# Instagram (uses same Facebook app)
INSTAGRAM_APP_ID=your-facebook-app-id
INSTAGRAM_APP_SECRET=your-facebook-app-secret

# File Upload
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760

# Frontend URL
CLIENT_URL=http://localhost:3000
```

### 3. Set up PostgreSQL

Create a new database:

```bash
psql -U postgres
CREATE DATABASE social_scheduler;
\q
```

### 4. Set up Facebook App

1. Go to [Facebook Developers](https://developers.facebook.com/)
2. Create a new app
3. Add "Facebook Login" product
4. Configure OAuth redirect URI: `http://localhost:5000/api/oauth/facebook/callback`
5. Add required permissions:
   - `pages_show_list`
   - `pages_read_engagement`
   - `pages_manage_posts`
   - `instagram_basic`
   - `instagram_content_publish`
6. Copy App ID and App Secret to your `.env` file

### 5. Install dependencies

```bash
# Install all dependencies (root, server, client, worker)
npm run install-all

# Or install individually
npm install
cd server && npm install
cd ../client && npm install
cd ../worker && npm install
```

### 6. Start Redis

```bash
# macOS (with Homebrew)
brew services start redis

# Linux
sudo systemctl start redis

# Or run directly
redis-server
```

### 7. Run the application

#### Development mode (all services):

```bash
npm run dev
```

This starts:
- Backend API on `http://localhost:5000`
- Frontend on `http://localhost:3000`
- Worker process for job processing

#### Or run services individually:

```bash
# Terminal 1 - Backend
npm run dev:server

# Terminal 2 - Frontend
npm run dev:client

# Terminal 3 - Worker
npm run dev:worker
```

## Usage

### 1. Create an account

1. Navigate to `http://localhost:3000`
2. Click "Sign up"
3. Fill in your details
4. You'll be redirected to the dashboard

### 2. Connect social media accounts

1. Click "Connect Facebook/Instagram"
2. Authorize the app
3. Select which Pages to connect
4. Instagram Business accounts linked to your Pages will be automatically connected

### 3. Create and schedule posts

1. Click "Create Post"
2. Select the account
3. Write your content
4. Upload an image (required for Instagram)
5. Choose to publish now or schedule for later
6. Click "Create Post"

### 4. Monitor your posts

- View all posts in the dashboard
- Filter by status (pending, published, failed)
- Retry failed posts
- Delete pending posts

## Project Structure

```
.
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── context/       # React Context (Auth)
│   │   ├── pages/         # Page components
│   │   ├── utils/         # Utility functions
│   │   └── main.tsx       # Entry point
│   └── package.json
│
├── server/                # Express backend
│   ├── src/
│   │   ├── config/       # Database & Redis config
│   │   ├── models/       # Sequelize models
│   │   ├── routes/       # API routes
│   │   ├── middleware/   # Express middleware
│   │   ├── services/     # Business logic
│   │   └── index.ts      # Entry point
│   └── package.json
│
├── worker/               # BullMQ worker
│   ├── src/
│   │   ├── models.ts    # Database models
│   │   ├── services/    # Social media services
│   │   └── index.ts     # Worker entry point
│   └── package.json
│
├── .env                 # Environment variables
└── package.json        # Root package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new account
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user (requires auth)

### OAuth
- `GET /api/oauth/facebook/url` - Get Facebook OAuth URL
- `GET /api/oauth/facebook/callback` - OAuth callback
- `GET /api/oauth/accounts` - Get connected accounts
- `DELETE /api/oauth/accounts/:id` - Disconnect account

### Posts
- `POST /api/posts` - Create post
- `GET /api/posts` - Get all posts
- `GET /api/posts/:id` - Get single post
- `PUT /api/posts/:id` - Update post (pending only)
- `DELETE /api/posts/:id` - Delete post (pending only)
- `POST /api/posts/:id/retry` - Retry failed post

## How It Works

### Post Scheduling Flow

1. **User creates post**: Frontend sends post data to backend
2. **Backend saves post**: Post saved to PostgreSQL with "pending" status
3. **Job queued**: BullMQ job created with scheduled time
4. **Worker processes**: At scheduled time, worker picks up job
5. **Platform API call**: Worker calls Facebook/Instagram API
6. **Status update**: Post status updated to "published" or "failed"
7. **Auto-retry**: Failed posts automatically retry up to 3 times

### Facebook Posting

```javascript
POST https://graph.facebook.com/v18.0/{page-id}/photos
- With image: Upload as photo with caption
- Text only: Create feed post
```

### Instagram Posting

```javascript
// Step 1: Create media container
POST https://graph.facebook.com/v18.0/{ig-account-id}/media

// Step 2: Publish media
POST https://graph.facebook.com/v18.0/{ig-account-id}/media_publish
```

## Security Best Practices

- ✅ JWT tokens for authentication
- ✅ Password hashing with bcrypt
- ✅ Access tokens stored securely in database (not exposed to frontend)
- ✅ CORS configured
- ✅ Helmet.js for security headers
- ✅ Input validation with express-validator
- ✅ Environment variables for sensitive data

## Troubleshooting

### Database connection failed
- Ensure PostgreSQL is running
- Check DATABASE_URL in `.env`
- Verify database exists

### Redis connection failed
- Ensure Redis is running: `redis-cli ping` (should return PONG)
- Check REDIS_HOST and REDIS_PORT in `.env`

### OAuth not working
- Verify Facebook App ID and Secret in `.env`
- Check redirect URI matches Facebook app settings
- Ensure app is in development mode or add test users

### Posts not publishing
- Check worker is running
- View worker logs for errors
- Verify access tokens are valid
- Check platform API permissions

### Image upload failed
- Ensure uploads directory exists
- Check file size limits
- Verify image format (JPEG, PNG, GIF only)

## Production Deployment

### Environment Variables
Update `.env` for production:
- Set `NODE_ENV=production`
- Use strong `JWT_SECRET`
- Update URLs to production domains
- Use production database

### Build
```bash
# Build client
cd client && npm run build

# Build server
cd ../server && npm run build

# Build worker
cd ../worker && npm run build
```

### Deployment Recommendations
- Use PM2 or similar for process management
- Set up PostgreSQL with connection pooling
- Use Redis cluster for high availability
- Implement rate limiting
- Add monitoring (Sentry, DataDog, etc.)
- Use CDN for uploaded images
- Set up SSL/TLS certificates

## Future Enhancements

- [ ] Twitter/X integration
- [ ] LinkedIn support
- [ ] Analytics dashboard (likes, comments, shares)
- [ ] Bulk post scheduling
- [ ] Post templates
- [ ] Team collaboration
- [ ] Media library
- [ ] Calendar view
- [ ] Post preview
- [ ] Hashtag suggestions

## License

MIT

## Support

For issues and questions, please open an issue on the repository.

---

Built with ❤️ using React, Node.js, PostgreSQL, and Redis
