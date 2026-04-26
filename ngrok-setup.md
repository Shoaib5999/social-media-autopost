# ngrok Setup Instructions

## 1. Install ngrok
```bash
brew install ngrok
```

## 2. Start ngrok
```bash
ngrok http 5001
```

## 3. Copy the HTTPS URL
You'll see output like:
```
Forwarding    https://abc123.ngrok-free.app -> http://localhost:5001
```

Copy the HTTPS URL (e.g., https://abc123.ngrok-free.app)

## 4. Update .env file
Replace in your .env:
```
FACEBOOK_REDIRECT_URI=https://YOUR-NGROK-URL.ngrok-free.app/api/oauth/facebook/callback
```

## 5. Update Facebook App Settings
Go to: https://developers.facebook.com/apps/1416672876900458/
- Facebook Login > Settings
- Valid OAuth Redirect URIs: Add your ngrok URL
  Example: https://abc123.ngrok-free.app/api/oauth/facebook/callback

## 6. Restart Server
After updating .env, restart the server:
- It should auto-restart with nodemon
- Or manually restart by touching: server/src/index.ts

## 7. Update Frontend API calls (if needed)
The frontend proxy should still work, but if you have direct API calls, update them to use the ngrok URL.

## Important Notes:
- ngrok URLs change each time you restart (unless you have a paid account)
- You'll need to update Facebook settings each time the URL changes
- Keep ngrok running while testing OAuth
