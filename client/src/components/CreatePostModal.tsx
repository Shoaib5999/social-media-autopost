import React, { useState } from 'react';
import { toast } from 'react-toastify';
import api from '../utils/api';

interface SocialAccount {
  id: number;
  platform: 'facebook' | 'instagram';
  accountName: string;
}

interface Props {
  accounts: SocialAccount[];
  onClose: () => void;
  onPostCreated: () => void;
}

const CreatePostModal: React.FC<Props> = ({ accounts, onClose, onPostCreated }) => {
  const [formData, setFormData] = useState({
    content: '',
    socialAccountId: accounts[0]?.id || 0,
    publishNow: true,
    scheduledAt: ''
  });
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement | HTMLSelectElement | HTMLInputElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const selectedAccount = accounts.find(a => a.id === parseInt(formData.socialAccountId.toString()));
    
    if (selectedAccount?.platform === 'instagram' && !image) {
      toast.error('Instagram posts require an image');
      return;
    }

    if (!formData.publishNow && !formData.scheduledAt) {
      toast.error('Please select a scheduled time');
      return;
    }

    setIsLoading(true);

    try {
      const data = new FormData();
      data.append('content', formData.content);
      data.append('socialAccountId', formData.socialAccountId.toString());
      data.append('publishNow', formData.publishNow.toString());
      
      if (!formData.publishNow && formData.scheduledAt) {
        data.append('scheduledAt', new Date(formData.scheduledAt).toISOString());
      }
      
      if (image) {
        data.append('image', image);
      }

      await api.post('/posts', data, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      toast.success('Post created successfully!');
      onPostCreated();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to create post');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Create Post</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Account
              </label>
              <select
                name="socialAccountId"
                className="input"
                value={formData.socialAccountId}
                onChange={handleChange}
                required
              >
                {accounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.accountName} ({account.platform})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Content
              </label>
              <textarea
                name="content"
                className="input"
                rows={4}
                value={formData.content}
                onChange={handleChange}
                placeholder="What's on your mind?"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Image {accounts.find(a => a.id === parseInt(formData.socialAccountId.toString()))?.platform === 'instagram' && (
                  <span className="text-red-500">*</span>
                )}
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="input"
              />
              {imagePreview && (
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="mt-2 w-48 h-48 object-cover rounded-lg"
                />
              )}
            </div>

            <div>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  name="publishNow"
                  checked={formData.publishNow}
                  onChange={handleChange}
                  className="rounded"
                />
                <span className="text-sm font-medium text-gray-700">Publish immediately</span>
              </label>
            </div>

            {!formData.publishNow && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Schedule for
                </label>
                <input
                  type="datetime-local"
                  name="scheduledAt"
                  className="input"
                  value={formData.scheduledAt}
                  onChange={handleChange}
                  min={new Date().toISOString().slice(0, 16)}
                  required
                />
              </div>
            )}

            <div className="flex space-x-3 pt-4">
              <button
                type="submit"
                className="btn btn-primary flex-1"
                disabled={isLoading}
              >
                {isLoading ? 'Creating...' : 'Create Post'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="btn btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreatePostModal;
