import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';
import path from 'path';

export class SocialMediaService {
  
  static async publishToFacebook(pageId: string, accessToken: string, content: string, imageUrl?: string): Promise<any> {
    try {
      const url = `https://graph.facebook.com/v18.0/${pageId}/feed`;
      
      const params: any = {
        message: content,
        access_token: accessToken
      };

      if (imageUrl) {
        const imagePath = path.join(process.cwd(), '..', 'server', imageUrl);
        
        if (fs.existsSync(imagePath)) {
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

      const response = await axios.post(url, params);
      return { id: response.data.id };
      
    } catch (error: any) {
      console.error('Facebook publish error:', error.response?.data || error.message);
      throw new Error(error.response?.data?.error?.message || 'Failed to publish to Facebook');
    }
  }

  static async publishToInstagram(instagramAccountId: string, accessToken: string, content: string, imageUrl: string): Promise<any> {
    try {
      if (!imageUrl) {
        throw new Error('Instagram posts require an image');
      }

      const imagePath = path.join(process.cwd(), '..', 'server', imageUrl);
      
      if (!fs.existsSync(imagePath)) {
        throw new Error('Image file not found');
      }

      const createUrl = `https://graph.facebook.com/v18.0/${instagramAccountId}/media`;
      
      const imagePublicUrl = `${process.env.CLIENT_URL?.replace('3000', '5000')}${imageUrl}`;
      
      const createParams = {
        image_url: imagePublicUrl,
        caption: content,
        access_token: accessToken
      };

      const createResponse = await axios.post(createUrl, createParams);
      const creationId = createResponse.data.id;

      await new Promise(resolve => setTimeout(resolve, 3000));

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
}
