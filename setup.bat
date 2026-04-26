@echo off
echo ========================================
echo Social Media Scheduler - Quick Setup
echo ========================================
echo.

echo Checking environment file...
if not exist .env (
    echo Creating .env from .env.example...
    copy .env.example .env
    echo.
    echo IMPORTANT: Please update .env with your configuration!
    echo   - DATABASE_URL
    echo   - JWT_SECRET
    echo   - FACEBOOK_APP_ID
    echo   - FACEBOOK_APP_SECRET
    echo.
    pause
)

echo.
echo Installing dependencies...
echo This may take a few minutes...
echo.

echo Installing root dependencies...
call npm install

echo Installing server dependencies...
cd server
call npm install
cd ..

echo Installing client dependencies...
cd client
call npm install
cd ..

echo Installing worker dependencies...
cd worker
call npm install
cd ..

echo.
echo Creating uploads directory...
mkdir server\uploads 2>nul

echo.
echo ========================================
echo Setup complete!
echo ========================================
echo.
echo Make sure you have:
echo 1. PostgreSQL running
echo 2. Redis running
echo 3. Created the database: social_scheduler
echo 4. Updated .env file
echo.
echo To start the application:
echo   npm run dev
echo.
echo Read README.md for detailed instructions.
echo.
pause
