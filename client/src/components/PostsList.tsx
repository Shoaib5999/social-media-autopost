import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { toast } from 'react-toastify';
import api from '../utils/api';

interface Post {
  id: number;
  content: string;
  imageUrl?: string;
  platform: 'facebook' | 'instagram';
  status: 'pending' | 'published' | 'failed';
  scheduledAt?: string;
  publishedAt?: string;
  errorMessage?: string;
  socialAccount: {
    accountName: string;
  };
}

const PostsList: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'published' | 'failed'>('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchPosts();
  }, [filter]);

  const fetchPosts = async () => {
    setIsLoading(true);
    try {
      const params = filter !== 'all' ? { status: filter } : {};
      const response = await api.get('/posts', { params });
      setPosts(response.data.posts);
    } catch (error) {
      toast.error('Failed to fetch posts');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (postId: number) => {
    if (!confirm('Are you sure you want to delete this post?')) {
      return;
    }

    try {
      await api.delete(`/posts/${postId}`);
      toast.success('Post deleted');
      fetchPosts();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to delete post');
    }
  };

  const handleRetry = async (postId: number) => {
    try {
      await api.post(`/posts/${postId}/retry`);
      toast.success('Post retry scheduled');
      fetchPosts();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to retry post');
    }
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      pending: 'bg-yellow-100 text-yellow-800',
      published: 'bg-green-100 text-green-800',
      failed: 'bg-red-100 text-red-800'
    };
    return badges[status as keyof typeof badges] || badges.pending;
  };

  const getPlatformBadge = (platform: string) => {
    const badges = {
      facebook: 'bg-blue-100 text-blue-800',
      instagram: 'bg-pink-100 text-pink-800'
    };
    return badges[platform as keyof typeof badges] || 'bg-gray-100 text-gray-800';
  };

  if (isLoading) {
    return <div className="card text-center py-8">Loading posts...</div>;
  }

  return (
    <div>
      <div className="mb-4 flex space-x-2">
        {['all', 'pending', 'published', 'failed'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f as any)}
            className={`px-4 py-2 rounded-lg font-medium capitalize ${
              filter === f
                ? 'bg-primary-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {posts.length === 0 ? (
        <div className="card text-center py-8">
          <p className="text-gray-600">No posts found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <div key={post.id} className="card">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(post.status)}`}>
                      {post.status}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPlatformBadge(post.platform)}`}>
                      {post.platform}
                    </span>
                    <span className="text-sm text-gray-500">
                      {post.socialAccount.accountName}
                    </span>
                  </div>

                  <p className="text-gray-800 mb-2">{post.content}</p>

                  {post.imageUrl && (
                    <img
                      src={`http://localhost:5000${post.imageUrl}`}
                      alt="Post"
                      className="w-48 h-48 object-cover rounded-lg mb-2"
                    />
                  )}

                  <div className="text-sm text-gray-500">
                    {post.status === 'pending' && post.scheduledAt && (
                      <p>Scheduled for: {format(new Date(post.scheduledAt), 'PPpp')}</p>
                    )}
                    {post.status === 'published' && post.publishedAt && (
                      <p>Published: {format(new Date(post.publishedAt), 'PPpp')}</p>
                    )}
                    {post.status === 'failed' && post.errorMessage && (
                      <p className="text-red-600">Error: {post.errorMessage}</p>
                    )}
                  </div>
                </div>

                <div className="flex space-x-2">
                  {post.status === 'pending' && (
                    <button
                      onClick={() => handleDelete(post.id)}
                      className="text-red-600 hover:text-red-700 text-sm font-medium"
                    >
                      Delete
                    </button>
                  )}
                  {post.status === 'failed' && (
                    <button
                      onClick={() => handleRetry(post.id)}
                      className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                    >
                      Retry
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PostsList;
