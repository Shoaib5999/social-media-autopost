import express from 'express';
import axios from 'axios';
import { SocialAccount } from '../models';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

// Facebook OAuth - Get authorization URL
router.get('/facebook/url', authenticateToken, (req, res) => {
  const redirectUri = process.env.FACEBOOK_REDIRECT_URI!;
  const appId = process.env.FACEBOOK_APP_ID!;
  
  const authUrl = `https://www.facebook.com/v18.0/dialog/oauth?` +
    `client_id=${appId}&` +
    `redirect_uri=${encodeURIComponent(redirectUri)}&` +
    `scope=pages_show_list,pages_read_engagement,pages_manage_posts,instagram_basic,instagram_content_publish&` +
    `state=${req.userId}`;

  res.json({ authUrl });
});

// Facebook OAuth - Callback
router.get('/facebook/callback', async (req, res, next) => {
  try {
    const { code, state } = req.query;
    const userId = parseInt(state as string);

    console.log('OAuth callback - userId:', userId, 'code:', code?.toString().substring(0, 20) + '...');

    if (!code) {
      return res.status(400).json({ error: 'Authorization code not provided' });
    }

    // Exchange code for access token
    const tokenResponse = await axios.get('https://graph.facebook.com/v18.0/oauth/access_token', {
      params: {
        client_id: process.env.FACEBOOK_APP_ID,
        client_secret: process.env.FACEBOOK_APP_SECRET,
        redirect_uri: process.env.FACEBOOK_REDIRECT_URI,
        code
      }
    });

    const { access_token } = tokenResponse.data;
    console.log('Got access token:', access_token?.substring(0, 20) + '...');

    // Get user's pages
    const pagesResponse = await axios.get('https://graph.facebook.com/v18.0/me/accounts', {
      params: { access_token }
    });

    const pages = pagesResponse.data.data;
    console.log('Found pages:', pages?.length || 0, pages?.map((p: any) => p.name));

    if (!pages || pages.length === 0) {
      console.error('No pages found! User needs to select Pages during authorization.');
      return res.redirect(`${process.env.CLIENT_URL}/dashboard?oauth=error&message=no_pages`);
    }

    // Store each page as a social account
    for (const page of pages) {
      console.log('Saving Facebook page:', page.name, 'ID:', page.id);
      await SocialAccount.upsert({
        userId,
        platform: 'facebook',
        accountId: page.id,
        accountName: page.name,
        accessToken: page.access_token,
        isActive: true,
        metadata: {
          category: page.category,
          tasks: page.tasks
        }
      });
      console.log('Saved Facebook page:', page.name);

      // Check for connected Instagram account
      try {
        const igResponse = await axios.get(`https://graph.facebook.com/v18.0/${page.id}`, {
          params: {
            fields: 'instagram_business_account',
            access_token: page.access_token
          }
        });

        if (igResponse.data.instagram_business_account) {
          const igAccountId = igResponse.data.instagram_business_account.id;
          
          const igDetailsResponse = await axios.get(`https://graph.facebook.com/v18.0/${igAccountId}`, {
            params: {
              fields: 'username,name',
              access_token: page.access_token
            }
          });

          await SocialAccount.upsert({
            userId,
            platform: 'instagram',
            accountId: igAccountId,
            accountName: igDetailsResponse.data.username || igDetailsResponse.data.name,
            accessToken: page.access_token,
            isActive: true,
            metadata: {
              connectedFacebookPage: page.id
            }
          });
        }
      } catch (igError) {
        console.log('No Instagram account linked to page:', page.name);
      }
    }

    console.log('All accounts saved successfully. Total pages:', pages?.length);
    
    // Redirect to frontend success page
    res.redirect(`${process.env.CLIENT_URL}/dashboard?oauth=success`);
  } catch (error: any) {
    console.error('OAuth callback error:', error.message);
    console.error('Error details:', error.response?.data || error);
    res.redirect(`${process.env.CLIENT_URL}/dashboard?oauth=error`);
  }
});

// Get connected accounts
router.get('/accounts', authenticateToken, async (req, res, next) => {
  try {
    const accounts = await SocialAccount.findAll({
      where: { userId: req.userId },
      attributes: { exclude: ['accessToken', 'refreshToken'] }
    });

    res.json({ accounts });
  } catch (error) {
    next(error);
  }
});

// Disconnect account
router.delete('/accounts/:id', authenticateToken, async (req, res, next) => {
  try {
    const accountId = parseInt(req.params.id);
    
    const account = await SocialAccount.findOne({
      where: { id: accountId, userId: req.userId }
    });

    if (!account) {
      return res.status(404).json({ error: 'Account not found' });
    }

    await account.destroy();

    res.json({ message: 'Account disconnected successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
