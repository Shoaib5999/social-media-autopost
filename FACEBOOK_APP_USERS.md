# Adding Users to Your Facebook App

## For Development/Testing:

### Option 1: Add Users as App Testers (Recommended)

1. Go to: https://developers.facebook.com/apps/1318994905521794/roles/roles/

2. Click "Add Testers" or "Add People"

3. Enter their Facebook email or search by name

4. Select role: "Tester" (safest for development)

5. They will receive an invitation and need to accept it

### Option 2: Create Test Users

1. Go to: https://developers.facebook.com/apps/1318994905521794/roles/test-users/

2. Click "Add" → "Create test users"

3. Choose number of test users to create

4. Facebook will create fake accounts you can use for testing

5. You can login with these test accounts to test your app

## Verify App Mode:

Your app should be in "Development" mode during testing:

1. Go to: https://developers.facebook.com/apps/1318994905521794/settings/basic/

2. Look for "App Mode" at the top

3. Should say: "Development" (with a toggle to switch to Live)

## Who Can Access Your App in Development Mode:

✅ App Admins
✅ App Developers
✅ App Testers
✅ Test Users
❌ Regular Facebook users

## Making App Live (Production):

Only do this when ready for production. Requires:
- Privacy Policy URL
- Terms of Service URL
- App Icon
- Detailed use case description
- Permissions review (takes several days)

## Quick Access Check:

To see who currently has access:
1. Roles → Administrators (your account)
2. Roles → Developers (other devs)
3. Roles → Testers (test accounts)
4. Roles → Test Users (fake accounts)
