import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';
import path from 'path';

export class SocialMediaService {
  
  // Publish to Facebook Page
  static async publishToFacebook(pageId: string, accessToken: string, content: string, imageUrl?: string): Promise<any> {
    try {
      const url = `https://graph.facebook.com/v18.0/${pageId}/feed`;
      
      const params: any = {
        message: content,
        access_token: accessToken
      };

      // If image is provided, upload it
      if (imageUrl) {
        const imagePath = path.join(process.cwd(), imageUrl);
        
        if (fs.existsSync(imagePath)) {
          // First upload the photo
          const photoUrl = `https://graph.facebook.com/v18.0/${pageId}/photos`;
          const formData = new FormData();
          formData.append('source', fs.createReadStream(imagePath));
          formData.append('message', content);
          formData.append('access_token', accessToken);

          const response = await axios.post(photoUrl, formData, {
            headers: formData.getHeaders()
          });

          return {
            id: response.data.id,
            post_id: response.data.post_id
          };
        }
      }

      // Post without image
      const response = await axios.post(url, params);
      return { id: response.data.id };
      
    } catch (error: any) {
      console.error('Facebook publish error:', error.response?.data || error.message);
      throw new Error(error.response?.data?.error?.message || 'Failed to publish to Facebook');
    }
  }

  // Publish to Instagram
  static async publishToInstagram(instagramAccountId: string, accessToken: string, content: string, imageUrl: string): Promise<any> {
    try {
      if (!imageUrl) {
        throw new Error('Instagram posts require an image');
      }

      const imagePath = path.join(process.cwd(), imageUrl);
      
      if (!fs.existsSync(imagePath)) {
        throw new Error('Image file not found');
      }

      // Step 1: Create media container
      const createUrl = `https://graph.facebook.com/v18.0/${instagramAccountId}/media`;
      
      const createParams = {
        image_url: `${process.env.CLIENT_URL}${imageUrl}`,
        caption: content,
        access_token: accessToken
      };

      const createResponse = await axios.post(createUrl, createParams);
      const creationId = createResponse.data.id;

      // Step 2: Wait a moment for processing
      await new Promise(resolve => setTimeout(resolve, 3000));

      // Step 3: Publish the media
      const publishUrl = `https://graph.facebook.com/v18.0/${instagramAccountId}/media_publish`;
      
      const publishParams = {
        creation_id: creationId,
        access_token: accessToken
      };

      const publishResponse = await axios.post(publishUrl, publishParams);
      
      return { id: publishResponse.data.id };
      
    } catch (error: any) {
      console.error('Instagram publish error:', error.response?.data || error.message);
      throw new Error(error.response?.data?.error?.message || 'Failed to publish to Instagram');
    }
  }

  // Get post insights (basic analytics)
  static async getPostInsights(platform: 'facebook' | 'instagram', postId: string, accessToken: string): Promise<any> {
    try {
      if (platform === 'facebook') {
        const url = `https://graph.facebook.com/v18.0/${postId}`;
        const response = await axios.get(url, {
          params: {
            fields: 'likes.summary(true),comments.summary(true),shares',
            access_token: accessToken
          }
        });

        return {
          likes: response.data.likes?.summary?.total_count || 0,
          comments: response.data.comments?.summary?.total_count || 0,
          shares: response.data.shares?.count || 0
        };
      } else {
        const url = `https://graph.facebook.com/v18.0/${postId}`;
        const response = await axios.get(url, {
          params: {
            fields: 'like_count,comments_count',
            access_token: accessToken
          }
        });

        return {
          likes: response.data.like_count || 0,
          comments: response.data.comments_count || 0
        };
      }
    } catch (error: any) {
      console.error('Insights fetch error:', error.response?.data || error.message);
      return null;
    }
  }
}
