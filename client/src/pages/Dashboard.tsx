import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../utils/api';
import ConnectedAccounts from '../components/ConnectedAccounts';
import PostsList from '../components/PostsList';
import CreatePostModal from '../components/CreatePostModal';

interface SocialAccount {
  id: number;
  platform: 'facebook' | 'instagram';
  accountName: string;
  accountId: string;
  isActive: boolean;
}

const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [accounts, setAccounts] = useState<SocialAccount[]>([]);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [refreshPosts, setRefreshPosts] = useState(0);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const oauthStatus = params.get('oauth');
    const message = params.get('message');
    
    if (oauthStatus === 'success') {
      toast.success('Accounts connected successfully!');
      window.history.replaceState({}, '', '/dashboard');
      fetchAccounts();
    } else if (oauthStatus === 'error') {
      if (message === 'no_pages') {
        toast.error('No Facebook Pages found! Please make sure to:\n1. Create a Facebook Page first\n2. Select Pages during authorization\n3. Grant all permissions', {
          autoClose: 8000
        });
      } else {
        toast.error('Failed to connect accounts');
      }
      window.history.replaceState({}, '', '/dashboard');
    }

    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const response = await api.get('/oauth/accounts');
      setAccounts(response.data.accounts);
    } catch (error) {
      console.error('Failed to fetch accounts:', error);
    }
  };

  const handleConnectFacebook = async () => {
    try {
      const response = await api.get('/oauth/facebook/url');
      window.location.href = response.data.authUrl;
    } catch (error) {
      toast.error('Failed to initiate Facebook connection');
    }
  };

  const handleDisconnectAccount = async (accountId: number) => {
    if (!confirm('Are you sure you want to disconnect this account?')) {
      return;
    }

    try {
      await api.delete(`/oauth/accounts/${accountId}`);
      toast.success('Account disconnected');
      fetchAccounts();
    } catch (error) {
      toast.error('Failed to disconnect account');
    }
  };

  const handlePostCreated = () => {
    setRefreshPosts(prev => prev + 1);
    setIsCreateModalOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-primary-600">Social Scheduler</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">
                {user?.firstName} {user?.lastName}
              </span>
              <button onClick={handleLogout} className="btn btn-secondary">
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Connected Accounts</h2>
            <button
              onClick={handleConnectFacebook}
              className="btn btn-primary"
            >
              Connect Facebook/Instagram
            </button>
          </div>

          <ConnectedAccounts
            accounts={accounts}
            onDisconnect={handleDisconnectAccount}
          />
        </div>

        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Your Posts</h2>
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="btn btn-primary"
              disabled={accounts.length === 0}
            >
              Create Post
            </button>
          </div>

          {accounts.length === 0 ? (
            <div className="card text-center py-12">
              <p className="text-gray-600">
                Connect a social media account to start creating posts
              </p>
            </div>
          ) : (
            <PostsList key={refreshPosts} />
          )}
        </div>
      </main>

      {isCreateModalOpen && (
        <CreatePostModal
          accounts={accounts}
          onClose={() => setIsCreateModalOpen(false)}
          onPostCreated={handlePostCreated}
        />
      )}
    </div>
  );
};

export default Dashboard;
