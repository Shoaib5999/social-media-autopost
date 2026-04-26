# Project Architecture

## System Overview

```
┌─────────────┐
│   Browser   │
└──────┬──────┘
       │
       ↓
┌─────────────────────────────────────┐
│         React Frontend              │
│  (Tailwind, React Router, Axios)   │
└──────────────┬──────────────────────┘
               │ HTTP/REST
               ↓
┌─────────────────────────────────────┐
│      Express Backend (API)          │
│  ┌─────────────────────────────┐   │
│  │ Auth  │ OAuth │ Posts       │   │
│  │ Routes│ Routes│ Routes      │   │
│  └─────────────────────────────┘   │
│           │                         │
│           ↓                         │
│  ┌─────────────────┐               │
│  │   Middleware    │               │
│  │ (JWT, Errors)   │               │
│  └─────────────────┘               │
│           │                         │
│           ↓                         │
│  ┌─────────────────┐               │
│  │    Services     │               │
│  │ (Queue, Social) │               │
│  └─────────────────┘               │
└──────┬────────┬─────────────────────┘
       │        │
       ↓        ↓
┌──────────┐ ┌──────────┐
│PostgreSQL│ │  Redis   │
│          │ │  (Queue) │
└──────────┘ └─────┬────┘
                   │
                   ↓
            ┌──────────────┐
            │ BullMQ Worker│
            │              │
            │ Processes    │
            │ scheduled    │
            │ posts        │
            └──────┬───────┘
                   │
                   ↓
            ┌──────────────┐
            │ Social APIs  │
            │ (FB/IG Graph)│
            └──────────────┘
```

## Data Flow

### 1. User Authentication Flow
```
User → Signup/Login Form → API → Validate → JWT Token → Store in LocalStorage
```

### 2. OAuth Connection Flow
```
User → Click Connect → Get Auth URL → Redirect to Facebook → 
User Authorizes → Callback to API → Exchange Code for Token → 
Store in DB → Redirect to Dashboard
```

### 3. Post Creation Flow
```
User → Create Post Form → Upload Image (optional) → API → 
Validate → Save to DB (status: pending) → Queue Job → 
Return Success
```

### 4. Post Processing Flow
```
BullMQ Worker → Pick Job from Queue → Fetch Post from DB → 
Get Account Token → Call Platform API → Update Status → 
Success/Failure
```

## Database Schema

### Users Table
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR UNIQUE NOT NULL,
  password VARCHAR NOT NULL,
  first_name VARCHAR NOT NULL,
  last_name VARCHAR NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Social Accounts Table
```sql
CREATE TABLE social_accounts (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  platform VARCHAR(20) NOT NULL, -- 'facebook' or 'instagram'
  account_id VARCHAR NOT NULL,
  account_name VARCHAR NOT NULL,
  access_token TEXT NOT NULL,
  refresh_token TEXT,
  token_expires_at TIMESTAMP,
  is_active BOOLEAN DEFAULT TRUE,
  metadata JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, platform, account_id)
);
```

### Posts Table
```sql
CREATE TABLE posts (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  social_account_id INTEGER REFERENCES social_accounts(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  image_url VARCHAR,
  platform VARCHAR(20) NOT NULL,
  status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'published', 'failed'
  scheduled_at TIMESTAMP,
  published_at TIMESTAMP,
  platform_post_id VARCHAR,
  error_message TEXT,
  retry_count INTEGER DEFAULT 0,
  metadata JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### OAuth
- `GET /api/oauth/facebook/url` - Get Facebook OAuth URL (protected)
- `GET /api/oauth/facebook/callback` - OAuth callback handler
- `GET /api/oauth/accounts` - List connected accounts (protected)
- `DELETE /api/oauth/accounts/:id` - Disconnect account (protected)

### Posts
- `POST /api/posts` - Create post (protected, multipart/form-data)
- `GET /api/posts` - List posts (protected, query params: status, platform)
- `GET /api/posts/:id` - Get single post (protected)
- `PUT /api/posts/:id` - Update post (protected, pending only)
- `DELETE /api/posts/:id` - Delete post (protected, pending only)
- `POST /api/posts/:id/retry` - Retry failed post (protected)

## Component Architecture (Frontend)

```
App
├── AuthContext (Global State)
├── Routes
│   ├── Login Page
│   ├── Signup Page
│   └── Dashboard (Protected)
│       ├── Navbar
│       ├── ConnectedAccounts Component
│       ├── PostsList Component
│       └── CreatePostModal Component
```

## Technology Stack Details

### Frontend
- **React 18**: Latest React with hooks
- **TypeScript**: Type safety
- **Vite**: Fast build tool
- **Tailwind CSS**: Utility-first CSS
- **React Router v6**: Client-side routing
- **Axios**: HTTP client with interceptors
- **React Toastify**: Toast notifications
- **date-fns**: Date formatting

### Backend
- **Node.js 18**: JavaScript runtime
- **Express 4**: Web framework
- **TypeScript**: Type safety
- **PostgreSQL**: Relational database
- **Sequelize**: ORM
- **JWT**: Authentication
- **bcrypt**: Password hashing
- **Multer**: File uploads
- **BullMQ**: Job queue
- **Redis**: In-memory data store
- **Helmet**: Security headers
- **Morgan**: HTTP logging

### Worker
- **BullMQ**: Job processing
- **Axios**: API calls to Facebook/Instagram
- **Form-data**: Multipart form handling

## Security Measures

1. **Password Security**: bcrypt hashing with salt rounds
2. **JWT Tokens**: Signed with secret, expires in 7 days
3. **Token Storage**: Access tokens encrypted in DB
4. **CORS**: Configured for specific origin
5. **Helmet**: Security headers
6. **Validation**: Input validation with express-validator
7. **SQL Injection**: Prevented by Sequelize ORM
8. **XSS**: React auto-escapes content

## Scalability Considerations

### Current Architecture
- Supports ~1000 concurrent users
- ~100 posts per minute processing
- Single server deployment

### Scaling Strategy
1. **Horizontal Scaling**: Add more worker instances
2. **Database**: Read replicas, connection pooling
3. **Redis**: Redis Cluster for queue
4. **Load Balancer**: Nginx or AWS ALB
5. **CDN**: For static assets and images
6. **Caching**: Redis for API responses
7. **Monitoring**: Application metrics and alerts

## Error Handling

### Backend
- Global error middleware
- Structured error responses
- Logging to console (can add Winston/Bunyan)
- HTTP status codes

### Worker
- Job retry mechanism (3 attempts)
- Exponential backoff
- Error status stored in DB
- Logging for debugging

### Frontend
- Try-catch blocks
- Toast notifications
- Loading states
- Fallback UI

## Future Architecture Improvements

1. **Microservices**: Split into auth, posts, worker services
2. **Message Queue**: RabbitMQ or Kafka for event streaming
3. **WebSockets**: Real-time updates
4. **CDN**: CloudFlare or AWS CloudFront
5. **Monitoring**: Datadog, New Relic, or Prometheus
6. **Testing**: Unit, integration, and e2e tests
7. **CI/CD**: GitHub Actions or Jenkins
8. **Kubernetes**: Container orchestration

## Performance Optimization

### Database
- Indexes on frequently queried columns
- Connection pooling
- Query optimization

### API
- Response compression
- Pagination for list endpoints
- Caching headers

### Frontend
- Code splitting
- Lazy loading
- Image optimization
- Bundle size optimization

### Worker
- Concurrent processing (5 jobs)
- Rate limiting (10 jobs per minute)
- Batch processing capability
