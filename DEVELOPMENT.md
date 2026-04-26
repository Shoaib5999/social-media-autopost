# Social Media Scheduler - Development Guide

## Quick Start

### Prerequisites Check
- [ ] Node.js v18+ installed
- [ ] PostgreSQL v14+ installed and running
- [ ] Redis v6+ installed and running
- [ ] Facebook Developer account

### One-line setup (macOS/Linux)
```bash
./setup.sh
```

### One-line setup (Windows)
```bash
setup.bat
```

## Manual Setup Steps

### 1. Database Setup
```bash
# Start PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE social_scheduler;

# Exit psql
\q
```

### 2. Redis Setup
```bash
# macOS
brew services start redis

# Linux
sudo systemctl start redis

# Verify
redis-cli ping  # Should return PONG
```

### 3. Configure Environment
```bash
# Copy example env
cp .env.example .env

# Edit .env with your credentials
nano .env
```

Required variables:
- `DATABASE_URL` - Your PostgreSQL connection string
- `JWT_SECRET` - Random secure string (use: `openssl rand -base64 32`)
- `FACEBOOK_APP_ID` - From Facebook Developers
- `FACEBOOK_APP_SECRET` - From Facebook Developers

### 4. Install Dependencies
```bash
npm run install-all
```

### 5. Start Development
```bash
# All services at once
npm run dev

# Or individually in separate terminals
npm run dev:server  # Terminal 1
npm run dev:client  # Terminal 2
npm run dev:worker  # Terminal 3
```

## Facebook App Setup

### Create Facebook App
1. Go to https://developers.facebook.com/
2. Click "Create App"
3. Select "Business" type
4. Fill in app details

### Configure OAuth
1. Add "Facebook Login" product
2. Settings > Basic:
   - Copy App ID and App Secret to `.env`
3. Facebook Login > Settings:
   - Valid OAuth Redirect URIs: `http://localhost:5000/api/oauth/facebook/callback`
   - Valid OAuth Redirect URIs: `http://localhost:3000/dashboard` (for client)

### Add Permissions
App Review > Permissions and Features:
- `pages_show_list` - Read page list
- `pages_read_engagement` - Read page engagement
- `pages_manage_posts` - Publish to pages
- `instagram_basic` - Basic Instagram access
- `instagram_content_publish` - Publish to Instagram

### Test Users (Development)
1. Roles > Test Users
2. Add test users
3. Use these accounts to test OAuth flow

## Development Workflow

### Backend Development
```bash
cd server
npm run dev  # TypeScript with hot reload
```

API runs on: http://localhost:5000

### Frontend Development
```bash
cd client
npm run dev  # Vite dev server
```

App runs on: http://localhost:3000

### Worker Development
```bash
cd worker
npm run dev  # Worker with hot reload
```

### Database Migrations
The app uses Sequelize and auto-syncs tables on startup. For production, implement proper migrations.

### Testing Posts

#### Test Facebook Post
1. Connect a test Facebook Page
2. Create post with text
3. Optionally add image
4. Schedule or publish immediately

#### Test Instagram Post
1. Connect Instagram Business account (linked to FB Page)
2. Create post with text
3. **Must** add image (Instagram requirement)
4. Schedule or publish immediately

### Debugging

#### View Logs
```bash
# Server logs
cd server && npm run dev

# Worker logs
cd worker && npm run dev
```

#### Check Queue
```bash
redis-cli
> KEYS *  # View all keys
> HGETALL bull:post-publishing:*  # View jobs
```

#### Check Database
```bash
psql -U postgres -d social_scheduler
SELECT * FROM users;
SELECT * FROM social_accounts;
SELECT * FROM posts;
```

## Common Issues

### Port Already in Use
```bash
# Find process using port 5000
lsof -i :5000
# Kill it
kill -9 <PID>

# Or use different port in .env
PORT=5001
```

### Database Connection Error
```bash
# Check PostgreSQL is running
pg_isready

# Check connection string format
DATABASE_URL=postgresql://username:password@localhost:5432/database_name
```

### Redis Connection Error
```bash
# Check Redis is running
redis-cli ping

# Start Redis
brew services start redis  # macOS
sudo systemctl start redis  # Linux
```

### OAuth Not Working
1. Check App ID and Secret in `.env`
2. Verify redirect URI matches Facebook settings exactly
3. Ensure Facebook app is in development mode or has test users
4. Check browser console for errors

### Worker Not Processing Jobs
1. Ensure Redis is running
2. Check worker logs for errors
3. Verify BullMQ connection
4. Check post status in database

## File Structure

```
social-media-scheduler/
├── client/               # React frontend
│   ├── src/
│   │   ├── components/   # UI components
│   │   ├── context/      # React context
│   │   ├── pages/        # Route pages
│   │   └── utils/        # Helpers
│   └── package.json
│
├── server/              # Express backend
│   ├── src/
│   │   ├── config/      # DB & Redis config
│   │   ├── models/      # Database models
│   │   ├── routes/      # API endpoints
│   │   ├── middleware/  # Auth middleware
│   │   └── services/    # Business logic
│   └── package.json
│
├── worker/             # BullMQ worker
│   ├── src/
│   │   ├── models.ts   # DB models
│   │   └── services/   # Posting logic
│   └── package.json
│
├── .env               # Environment config
├── .env.example       # Example config
└── README.md         # Documentation
```

## API Testing

### Using cURL

#### Signup
```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

#### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

#### Create Post
```bash
curl -X POST http://localhost:5000/api/posts \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "content=Test post from API" \
  -F "socialAccountId=1" \
  -F "publishNow=true" \
  -F "image=@/path/to/image.jpg"
```

## Production Considerations

- [ ] Use production database with SSL
- [ ] Set NODE_ENV=production
- [ ] Use strong JWT_SECRET
- [ ] Implement rate limiting
- [ ] Add request logging
- [ ] Set up error monitoring (Sentry)
- [ ] Use CDN for images
- [ ] Implement database backups
- [ ] Use Redis Cluster for HA
- [ ] Set up CI/CD pipeline
- [ ] Add unit and integration tests
- [ ] Use secrets manager for credentials

## Resources

- [Facebook Graph API Docs](https://developers.facebook.com/docs/graph-api)
- [Instagram Graph API](https://developers.facebook.com/docs/instagram-api)
- [BullMQ Documentation](https://docs.bullmq.io/)
- [Sequelize Docs](https://sequelize.org/)
- [React Documentation](https://react.dev/)

## Support

Need help? Check:
1. README.md for setup instructions
2. This DEVELOPMENT.md for dev workflows
3. Facebook API documentation
4. GitHub issues

Happy coding! 🚀
