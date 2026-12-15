import { useEffect, useState } from 'react';
import { changePassword } from '../../services/api.js';

export default function ProfileSettings({ user, onSave }) {
  const [displayName, setDisplayName] = useState('');
  const [university, setUniversity] = useState('');
  const [campusEmail, setCampusEmail] = useState('');
  const [bio, setBio] = useState('');
  const [notifyBookRequests, setNotifyBookRequests] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [updatingPassword, setUpdatingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    if (!user) return;
    setDisplayName(user.name || '');
    setUniversity(user.university || 'SUNY Westchester');
    setCampusEmail(user.email || '');
    setBio(user.bio || '');
    setNotifyBookRequests(Boolean(user.notify_book_requests ?? true));
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage('');
    setErrorMessage('');

    try {
      await onSave({
        display_name: displayName.trim(),
        fullName: displayName.trim(),
        university: university.trim(),
        campus_email: campusEmail.trim(),
        email: campusEmail.trim(),
        bio: bio.trim(),
        notify_book_requests: notifyBookRequests,
      });
      setStatusMessage('Settings saved to database.');
    } catch (err) {
      setErrorMessage(err.message || 'Could not save settings.');
    } finally {
      setSaving(false);
    }
  };

  const openPasswordModal = () => {
    setPasswordError('');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowPasswordModal(true);
  };

  const closePasswordModal = () => {
    if (updatingPassword) return;
    setShowPasswordModal(false);
    setPasswordError('');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordError('');

    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    setUpdatingPassword(true);
    try {
      await changePassword({ currentPassword, newPassword, confirmPassword });
      setShowPasswordModal(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setErrorMessage('');
      setStatusMessage('Password updated successfully.');
    } catch (err) {
      setPasswordError(err.message || 'Could not update password.');
    } finally {
      setUpdatingPassword(false);
    }
  };

  return (
    <section className="profile-section" aria-label="Account Settings">
      <div className="listings-header">
        <h2 className="listings-title">Account Settings</h2>
      </div>

      <form className="settings-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="display-name">Display Name</label>
          <input
            id="display-name"
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="university-campus">University / Campus</label>
          <input
            id="university-campus"
            type="text"
            value={university}
            onChange={(e) => setUniversity(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="campus-email">Campus Email</label>
          <input
            id="campus-email"
            type="email"
            value={campusEmail}
            onChange={(e) => setCampusEmail(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="short-bio">Short Bio</label>
          <textarea
            id="short-bio"
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
          />
        </div>

        <label className="filter-option">
          <input
            type="checkbox"
            checked={notifyBookRequests}
            onChange={(e) => setNotifyBookRequests(e.target.checked)}
          />
          <span>Notify me about new book requests</span>
        </label>

        {errorMessage && (
          <div className="listings-empty" role="alert">
            {errorMessage}
          </div>
        )}

        {statusMessage && (
          <div className="status-pill completed">{statusMessage}</div>
        )}

        <div className="settings-actions">
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
          <button type="button" className="btn-outline" onClick={openPasswordModal}>
            Change Password
          </button>
        </div>
      </form>

      {showPasswordModal && (
        <div
          className="settings-modal-backdrop"
          role="presentation"
          onClick={closePasswordModal}
        >
          <div
            className="settings-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="change-password-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="settings-modal-header">
              <div>
                <h3 id="change-password-title" className="settings-modal-title">
                  Change Password
                </h3>
                <p className="settings-modal-subtitle">
                  Enter your current password and choose a new one (min. 8 characters).
                </p>
              </div>
              <button
                type="button"
                className="settings-modal-close"
                onClick={closePasswordModal}
                aria-label="Close modal"
              >
                ×
              </button>
            </div>

            <form className="settings-modal-form" onSubmit={handlePasswordSubmit}>
              <div className="form-group">
                <label htmlFor="current-password">Current Password</label>
                <input
                  id="current-password"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="new-password">New Password</label>
                <input
                  id="new-password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  minLength={8}
                  autoComplete="new-password"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="confirm-password">Confirm New Password</label>
                <input
                  id="confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  minLength={8}
                  autoComplete="new-password"
                  required
                />
              </div>

              {passwordError && (
                <div className="listings-empty" role="alert">
                  {passwordError}
                </div>
              )}

              <div className="settings-actions settings-modal-actions">
                <button
                  type="button"
                  className="btn-outline"
                  onClick={closePasswordModal}
                  disabled={updatingPassword}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={updatingPassword}>
                  {updatingPassword ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}