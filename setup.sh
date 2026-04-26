#!/bin/bash

echo "🚀 Social Media Scheduler - Quick Setup"
echo "======================================="
echo ""

# Check if PostgreSQL is running
echo "📦 Checking PostgreSQL..."
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL not found. Please install PostgreSQL first."
    exit 1
fi
echo "✅ PostgreSQL found"

# Check if Redis is running
echo "📦 Checking Redis..."
if ! command -v redis-cli &> /dev/null; then
    echo "❌ Redis not found. Please install Redis first."
    exit 1
fi

if ! redis-cli ping &> /dev/null; then
    echo "⚠️  Redis is not running. Starting Redis..."
    if command -v brew &> /dev/null; then
        brew services start redis
    else
        echo "❌ Please start Redis manually: redis-server"
        exit 1
    fi
fi
echo "✅ Redis is running"

# Check if .env exists
echo "📝 Checking environment file..."
if [ ! -f .env ]; then
    echo "⚠️  No .env file found. Creating from .env.example..."
    cp .env.example .env
    echo "⚠️  IMPORTANT: Please update .env with your database credentials and Facebook App details!"
    echo "   - DATABASE_URL"
    echo "   - JWT_SECRET"
    echo "   - FACEBOOK_APP_ID"
    echo "   - FACEBOOK_APP_SECRET"
    echo ""
    read -p "Press enter when you've updated .env..."
fi
echo "✅ Environment file exists"

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
echo "This may take a few minutes..."
echo ""

echo "Installing root dependencies..."
npm install

echo "Installing server dependencies..."
cd server && npm install && cd ..

echo "Installing client dependencies..."
cd client && npm install && cd ..

echo "Installing worker dependencies..."
cd worker && npm install && cd ..

echo "✅ All dependencies installed"

# Create uploads directory
echo ""
echo "📁 Creating uploads directory..."
mkdir -p server/uploads
echo "✅ Uploads directory created"

# Database setup prompt
echo ""
echo "🗄️  Database Setup"
echo "=================="
echo "Make sure you've created the PostgreSQL database:"
echo ""
echo "  psql -U postgres"
echo "  CREATE DATABASE social_scheduler;"
echo "  \\q"
echo ""
read -p "Have you created the database? (y/n) " -n 1 -r
echo ""
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Please create the database first, then run this script again."
    exit 1
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "🎉 You're ready to start the application!"
echo ""
echo "To start all services:"
echo "  npm run dev"
echo ""
echo "Or start individually:"
echo "  npm run dev:server  # Backend (port 5000)"
echo "  npm run dev:client  # Frontend (port 3000)"
echo "  npm run dev:worker  # Worker process"
echo ""
echo "📚 Read the README.md for detailed instructions."
echo ""
