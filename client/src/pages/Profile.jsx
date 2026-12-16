import { useEffect, useState } from 'react';
import MyPurchases from '../components/profile/MyPurchases';
import MySales from '../components/profile/MySales';
import BookRequests from '../components/profile/BookRequests';
import Messages from '../components/profile/Messages';
import ProfileSettings from '../components/profile/ProfileSettings';
import { uploadBookCover } from '../services/api.js';
import '../styles/Home.css';
import '../styles/Profile.css';

const API_BASE = `${import.meta.env.BASE_URL}api`;

const FALLBACK_USER = {
  id: null,
  name: 'Jose',
  university: 'SUNY Westchester',
  email: '',
  bio: '',
  rating: 5,
  avatar: '',
};

export default function Profile({ currentUser, onSuccess }) {
  const [activeTab, setActiveTab] = useState('sales');
  const [profileUser, setProfileUser] = useState(currentUser || FALLBACK_USER);
  const [purchasesCount, setPurchasesCount] = useState(0);
  const [salesCount, setSalesCount] = useState(0);
  const [requestsCount, setRequestsCount] = useState(0);
  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (currentUser) {
      setProfileUser((prev) => ({ ...prev, ...currentUser }));
    }
  }, [currentUser]);

  useEffect(() => {
    let ignore = false;

    const loadProfileUser = async () => {
      setLoading(true);
      setError('');

      try {
        const profileRes = await fetch(`${API_BASE}/profile.php`, {
          credentials: 'include',
        });

        if (ignore) return;

        if (profileRes.ok) {
          const profileData = await profileRes.json();
          const resolvedUser = profileData.user || profileData;
          if (resolvedUser && (resolvedUser.name || resolvedUser.id)) {
            setProfileUser((prev) => ({
              ...prev,
              ...resolvedUser,
              rating: Number(resolvedUser.rating ?? prev.rating ?? 5),
            }));
          }
        }
      } catch {
        if (!ignore) {
          setError('Unable to load profile data from the database.');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadProfileUser();

    return () => {
      ignore = true;
    };
  }, [currentUser]);

  const handleSendMessage = async (threadIndex, text) => {
    const thread = threads[threadIndex];
    if (!thread || !text.trim()) return;

    const optimisticMessage = {
      id: Date.now(),
      sender: 'me',
      text: text.trim(),
    };

    setThreads((prev) =>
      prev.map((item, idx) =>
        idx === threadIndex
          ? { ...item, messages: [...(item.messages || []), optimisticMessage] }
          : item
      )
    );
  };

  const handleSaveSettings = async (updatedFields) => {
    const res = await fetch(`${API_BASE}/profile.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        display_name: updatedFields.fullName ?? updatedFields.display_name ?? profileUser.name,
        university: updatedFields.university ?? profileUser.university ?? '',
        campus_email: updatedFields.email ?? updatedFields.campus_email ?? profileUser.email ?? '',
        bio: updatedFields.bio ?? profileUser.bio ?? '',
        notify_book_requests: updatedFields.notify_book_requests ?? false,
      }),
    });

    if (!res.ok) {
      throw new Error('Failed to save profile settings');
    }

    const saved = await res.json();
    const nextUser = {
      ...profileUser,
      ...updatedFields,
      ...(saved.user || {}),
      name: saved.user?.name ?? updatedFields.fullName ?? profileUser.name,
    };

    setProfileUser(nextUser);
    if (typeof onSuccess === 'function') {
      onSuccess(nextUser);
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');
    setUploadingAvatar(true);
    try {
      const uploadResult = await uploadBookCover(file);
      const res = await fetch(`${API_BASE}/profile.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          avatar_only: true,
          avatar_url: uploadResult.url,
        }),
      });

      const saved = await res.json();
      if (!res.ok || !saved.ok) {
        throw new Error(saved.error || 'Failed to update profile photo.');
      }

      const nextUser = {
        ...profileUser,
        ...(saved.user || {}),
        avatar_url: uploadResult.url,
      };
      setProfileUser(nextUser);
      if (typeof onSuccess === 'function') {
        onSuccess(nextUser);
      }
    } catch (err) {
      setError(err.message || 'Could not update profile photo.');
    } finally {
      setUploadingAvatar(false);
      e.target.value = '';
    }
  };

  const ratingValue = Math.max(
    0,
    Math.min(5, Math.round(Number(profileUser.rating) || 5))
  );
  const userInitial = (profileUser.name || 'U').trim().charAt(0).toUpperCase();
  const avatarSrc = profileUser.avatar_url || profileUser.avatar || '';

  return (
    <div className="profile-page home-main">
      {/* Hero Banner matching Home */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-banner profile-hero-banner">
            <div className="profile-identity">
              <label
                htmlFor="profile-avatar-upload"
                className={`profile-avatar-picker ${uploadingAvatar ? 'is-uploading' : ''}`}
                title="Click to change profile photo"
              >
                {avatarSrc ? (
                  <img
                    src={avatarSrc}
                    alt={profileUser.name}
                    className="profile-avatar"
                  />
                ) : (
                  <div className="seller-avatar-initial" aria-hidden="true">
                    {userInitial}
                  </div>
                )}
                <span className="profile-avatar-overlay" aria-hidden="true">
                  {uploadingAvatar ? '...' : 'Edit'}
                </span>
                <input
                  id="profile-avatar-upload"
                  type="file"
                  accept="image/*"
                  className="profile-avatar-input"
                  onChange={handleAvatarChange}
                  disabled={uploadingAvatar}
                />
              </label>
              <div className="hero-content">
                <h1 className="hero-title profile-name">{profileUser.name}</h1>
                <p className="hero-subtitle profile-university">
                  {profileUser.university || 'SUNY Westchester'}
                </p>
                <div
                  className="profile-stars"
                  aria-label={`Rated ${ratingValue} out of 5 stars`}
                >
                  {'★'.repeat(ratingValue)}
                  {'☆'.repeat(5 - ratingValue)}
                </div>
                {profileUser.bio && (
                  <p className="hero-subtitle seller-bio">{profileUser.bio}</p>
                )}
              </div>
            </div>

            <div className="hero-illustration" aria-hidden="true">
              <div className="illustration-badge seller-stats-badge">
                <div className="seller-stat">
                  <span className="seller-stat-value">{salesCount}</span>
                  <span className="seller-stat-label">
                    {salesCount === 1 ? 'Book Listed' : 'Books Listed'}
                  </span>
                </div>
                <div className="seller-stat-divider" />
                <div className="seller-stat">
                  <span className="seller-stat-value">{purchasesCount}</span>
                  <span className="seller-stat-label">
                    {purchasesCount === 1 ? 'Purchase' : 'Purchases'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tabs Navigation */}
      <nav className="profile-tabs-bar" aria-label="Profile sections">
        <div className="container profile-tabs-container">
          <button
            type="button"
            className={`profile-tab ${activeTab === 'purchases' ? 'active' : ''}`}
            onClick={() => setActiveTab('purchases')}
          >
            My Purchases ({purchasesCount})
          </button>
          <button
            type="button"
            className={`profile-tab ${activeTab === 'sales' ? 'active' : ''}`}
            onClick={() => setActiveTab('sales')}
          >
            My Sales ({salesCount})
          </button>
          <button
            type="button"
            className={`profile-tab ${activeTab === 'requests' ? 'active' : ''}`}
            onClick={() => setActiveTab('requests')}
          >
            Book Requests ({requestsCount})
          </button>
          <button
            type="button"
            className={`profile-tab ${activeTab === 'messages' ? 'active' : ''}`}
            onClick={() => setActiveTab('messages')}
          >
            Messages ({threads.length})
          </button>
          <button
            type="button"
            className={`profile-tab ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            Settings
          </button>
        </div>
      </nav>

      {/* Dynamic Tab Content */}
      <main className="container profile-content-container">
        {error && <div className="listings-empty">{error}</div>}

        <div style={{ display: activeTab === 'purchases' ? 'block' : 'none' }}>
          <MyPurchases onCountChange={setPurchasesCount} />
        </div>
        <div style={{ display: activeTab === 'sales' ? 'block' : 'none' }}>
          <MySales onCountChange={setSalesCount} />
        </div>
        <div style={{ display: activeTab === 'requests' ? 'block' : 'none' }}>
          <BookRequests onCountChange={setRequestsCount} />
        </div>
        {activeTab === 'messages' && (
          <Messages
            threads={threads}
            onSendMessage={handleSendMessage}
          />
        )}
        {activeTab === 'settings' && (
          <ProfileSettings
            user={profileUser}
            onSave={handleSaveSettings}
          />
        )}
      </main>
    </div>
  );
}