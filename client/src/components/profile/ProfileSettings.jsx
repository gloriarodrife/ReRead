import { useEffect, useState } from 'react';

export default function ProfileSettings({ user, onSave }) {
  const [displayName, setDisplayName] = useState('');
  const [university, setUniversity] = useState('');
  const [campusEmail, setCampusEmail] = useState('');
  const [bio, setBio] = useState('');
  const [notifyBookRequests, setNotifyBookRequests] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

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

        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </section>
  );
}