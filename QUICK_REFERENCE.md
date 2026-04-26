# Quick Reference Guide

## 🚀 Getting Started (Choose One)

### Docker Way (Easiest)
```bash
# 1. Configure environment
cp .env.docker .env
nano .env  # Add Facebook credentials

# 2. Start everything
docker-compose up

# Done! Visit http://localhost:3000
```

### Manual Way
```bash
# 1. Run setup script
./setup.sh  # macOS/Linux
# or
setup.bat   # Windows

# 2. Configure .env with your credentials

# 3. Start all services
npm run dev

# Done! Visit http://localhost:3000
```

## 🔧 Common Commands

### Development
```bash
# Start all services
npm run dev

# Start individual services
npm run dev:server   # Backend on :5000
npm run dev:client   # Frontend on :3000
npm run dev:worker   # Worker process

# Install dependencies
npm run install-all
```

### Docker
```bash
# Start all containers
docker-compose up

# Start in background
docker-compose up -d

# Stop all containers
docker-compose down

# View logs
docker-compose logs -f

# Rebuild containers
docker-compose up --build

# Remove everything
docker-compose down -v
```

### Database
```bash
# Connect to PostgreSQL
psql -U postgres -d social_scheduler

# Common queries
SELECT * FROM users;
SELECT * FROM social_accounts;
SELECT * FROM posts;
SELECT * FROM posts WHERE status = 'failed';

# Reset database (careful!)
DROP DATABASE social_scheduler;
CREATE DATABASE social_scheduler;
```

### Redis
```bash
# Check Redis is running
redis-cli ping

# View all keys
redis-cli KEYS '*'

# View queue jobs
redis-cli HGETALL bull:post-publishing:*

# Clear all data (careful!)
redis-cli FLUSHALL
```

## 📝 Environment Variables

### Required Variables
```env
# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/social_scheduler

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=your-secret-key-here

# Facebook App
FACEBOOK_APP_ID=your-app-id
FACEBOOK_APP_SECRET=your-app-secret
FACEBOOK_REDIRECT_URI=http://localhost:5000/api/oauth/facebook/callback

# URLs
CLIENT_URL=http://localhost:3000
```

## 🔑 Facebook App Setup

### 1. Create App
1. Go to https://developers.facebook.com/apps
2. Create New App → Business
3. Add display name and contact email

### 2. Add Facebook Login
1. Add Product → Facebook Login
2. Settings → Valid OAuth Redirect URIs:
   - `http://localhost:5000/api/oauth/facebook/callback`

### 3. Get Credentials
1. Settings → Basic
2. Copy App ID and App Secret to `.env`

### 4. Request Permissions
1. App Review → Permissions and Features
2. Request these permissions:
   - `pages_show_list`
   - `pages_read_engagement`
   - `pages_manage_posts`
   - `instagram_basic`
   - `instagram_content_publish`

### 5. Add Test Users (Development)
1. Roles → Test Users → Add Test Users
2. Use test accounts for OAuth testing

## 🌐 API Quick Reference

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints
```bash
# Signup
POST /auth/signup
Body: { email, password, firstName, lastName }

# Login
POST /auth/login
Body: { email, password }
Response: { token, user }

# Get Current User
GET /auth/me
Headers: { Authorization: "Bearer <token>" }
```

### OAuth Endpoints
```bash
# Get Facebook OAuth URL
GET /oauth/facebook/url
Headers: { Authorization: "Bearer <token>" }

# List Connected Accounts
GET /oauth/accounts
Headers: { Authorization: "Bearer <token>" }

# Disconnect Account
DELETE /oauth/accounts/:id
Headers: { Authorization: "Bearer <token>" }
```

### Posts Endpoints
```bash
# Create Post
POST /posts
Headers: { Authorization: "Bearer <token>" }
Content-Type: multipart/form-data
Body: {
  content: "Post text",
  socialAccountId: 1,
  publishNow: true,
  scheduledAt: "2024-12-31T12:00:00Z",  # if publishNow is false
  image: <file>  # optional
}

# List Posts
GET /posts?status=pending&platform=facebook
Headers: { Authorization: "Bearer <token>" }

# Get Single Post
GET /posts/:id
Headers: { Authorization: "Bearer <token>" }

# Update Post (pending only)
PUT /posts/:id
Headers: { Authorization: "Bearer <token>" }
Body: { content, scheduledAt }

# Delete Post (pending only)
DELETE /posts/:id
Headers: { Authorization: "Bearer <token>" }

# Retry Failed Post
POST /posts/:id/retry
Headers: { Authorization: "Bearer <token>" }
```

## 🧪 Testing with cURL

### Signup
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

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Create Post
```bash
TOKEN="your-jwt-token-here"

curl -X POST http://localhost:5000/api/posts \
  -H "Authorization: Bearer $TOKEN" \
  -F "content=Hello from API!" \
  -F "socialAccountId=1" \
  -F "publishNow=true" \
  -F "image=@/path/to/image.jpg"
```

### List Posts
```bash
curl http://localhost:5000/api/posts \
  -H "Authorization: Bearer $TOKEN"
```

## 🐛 Troubleshooting

### Server won't start
```bash
# Check if port is in use
lsof -i :5000
kill -9 <PID>

# Check database connection
psql -U postgres -d social_scheduler

# Check logs
npm run dev:server
```

### Redis connection failed
```bash
# Check Redis is running
redis-cli ping  # Should return PONG

# Start Redis
brew services start redis  # macOS
sudo systemctl start redis  # Linux
```

### Worker not processing
```bash
# Check worker logs
npm run dev:worker

# Check Redis queue
redis-cli KEYS bull:*

# Check post status
psql -U postgres -d social_scheduler
SELECT * FROM posts WHERE status = 'pending';
```

### OAuth not working
```bash
# Verify .env variables
cat .env | grep FACEBOOK

# Check Facebook App settings
# Ensure redirect URI matches exactly
# Ensure app is in development mode or has test users
```

### Database errors
```bash
# Reset database
psql -U postgres
DROP DATABASE social_scheduler;
CREATE DATABASE social_scheduler;
\q

# Restart server (will auto-create tables)
npm run dev:server
```

## 📊 Monitoring

### Check Queue Status
```bash
# Redis CLI
redis-cli

# View all keys
KEYS *

# Count jobs
HLEN bull:post-publishing:waiting
HLEN bull:post-publishing:active
HLEN bull:post-publishing:completed
HLEN bull:post-publishing:failed
```

### Check Database Stats
```bash
psql -U postgres -d social_scheduler

SELECT COUNT(*) FROM users;
SELECT COUNT(*) FROM social_accounts;
SELECT COUNT(*) FROM posts;
SELECT status, COUNT(*) FROM posts GROUP BY status;
```

### View Logs
```bash
# Server logs
tail -f server/logs/app.log

# Worker logs
tail -f worker/logs/worker.log

# Docker logs
docker-compose logs -f server
docker-compose logs -f worker
```

## 🔒 Security Checklist

- [ ] Change default JWT_SECRET
- [ ] Use strong database password
- [ ] Enable HTTPS in production
- [ ] Set up firewall rules
- [ ] Enable rate limiting
- [ ] Set up monitoring/alerts
- [ ] Regular backups
- [ ] Update dependencies regularly
- [ ] Use secrets manager in production
- [ ] Enable audit logging

## 📱 User Flow

1. **Sign Up** → Create account with email
2. **Login** → Receive JWT token
3. **Connect Account** → OAuth with Facebook
4. **Create Post** → Write content, add image
5. **Schedule** → Choose time or publish now
6. **Monitor** → View status in dashboard
7. **Retry** → Retry failed posts if needed

## 🎯 Quick Checks

### Is everything running?
```bash
# Check processes
ps aux | grep node

# Check ports
lsof -i :3000  # Frontend
lsof -i :5000  # Backend
lsof -i :5432  # PostgreSQL
lsof -i :6379  # Redis

# Check services
curl http://localhost:5000/health
curl http://localhost:3000
```

### Test the system
```bash
# 1. Create account (Frontend)
open http://localhost:3000/signup

# 2. Login
open http://localhost:3000/login

# 3. Connect Facebook
# Click "Connect Facebook/Instagram" in dashboard

# 4. Create post
# Click "Create Post" in dashboard

# 5. Check worker logs
npm run dev:worker
```

## 📚 File Locations

```
.env                  # Environment config
README.md             # Setup guide
DEVELOPMENT.md        # Dev guide
PROJECT_SUMMARY.md    # Complete overview
ARCHITECTURE.md       # System architecture

server/src/           # Backend code
client/src/           # Frontend code
worker/src/           # Worker code

uploads/              # Uploaded images
```

## 🆘 Getting Help

1. Check README.md for setup
2. Check DEVELOPMENT.md for dev workflow
3. Check PROJECT_SUMMARY.md for overview
4. Check logs for errors
5. Check Facebook API docs
6. Open GitHub issue

## 💡 Pro Tips

- Use Docker for easiest setup
- Add test users in Facebook App for testing
- Check worker logs to debug posting issues
- Use pending posts for testing (won't actually post)
- Keep .env file secure, never commit it
- Use strong JWT_SECRET in production
- Back up database regularly
- Monitor Redis memory usage

---

**Quick Start**: `docker-compose up` → Visit http://localhost:3000 → Create account → Connect Facebook → Create post! 🚀
