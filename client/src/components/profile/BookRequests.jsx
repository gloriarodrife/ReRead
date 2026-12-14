import { useCallback, useEffect, useState } from 'react';
import BookCard from '../BookCard.jsx';
import { fetchBookRequests } from '../../services/api.js';
import '../../styles/Home.css';

export default function BookRequests({ onCountChange }) {
  const [books, setBooks] = useState([]);
  const [selectedRequestId, setSelectedRequestId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadRequests = useCallback(async (isActive = () => true) => {
    setLoading(true);
    setError('');

    try {
      const data = await fetchBookRequests();
      if (!isActive()) return;
      const allList = Array.isArray(data) ? data : [];
      const openList = allList.filter((b) => {
        const status = (b.request_status || 'pending').toLowerCase();
        return (
          status !== 'completed' &&
          status !== 'accepted' &&
          status !== 'rejected' &&
          status !== 'cancelled'
        );
      });

      setBooks(openList);
      if (onCountChange) {
        onCountChange(openList.length);
      }
      if (openList.length > 0) {
        setSelectedRequestId((prev) => {
          const exists = openList.some((b) => (b.request_id || b.id) === prev);
          return exists ? prev : (openList[0].request_id || openList[0].id);
        });
      } else {
        setSelectedRequestId(null);
      }
    } catch (err) {
      if (isActive()) {
        setError(err.message || 'Could not load book requests.');
      }
    } finally {
      if (isActive()) {
        setLoading(false);
      }
    }
  }, [onCountChange]);

  useEffect(() => {
    let active = true;
    loadRequests(() => active);

    return () => {
      active = false;
    };
  }, [loadRequests]);

  return (
    <section className="profile-section" aria-label="Book Requests">
      <div className="listings-header">
        <h2 className="listings-title">Book Requests</h2>
        {!loading && !error && (
          <span className="status-pill completed">
            {books.length} {books.length === 1 ? 'Request' : 'Requests'}
          </span>
        )}
      </div>

      {loading ? (
        <div className="listings-grid">
          {[1, 2, 3].map((slot) => (
            <div key={slot} className="listing-placeholder" aria-hidden="true" />
          ))}
        </div>
      ) : error ? (
        <div className="listings-empty" role="alert">
          {error}
        </div>
      ) : books.length === 0 ? (
        <div className="listings-empty">
          No book requests yet.
        </div>
      ) : (
        <div className="listings-grid">
          {books.map((book) => {
            const reqKey = book.request_id || book.id;
            const isSelected = reqKey === selectedRequestId;

            return (
              <div
                key={reqKey}
                style={{
                  outline: isSelected ? '2px solid #4f6d4f' : 'none',
                  borderRadius: '12px',
                  paddingBottom: '8px',
                }}
              >
                <BookCard
                  book={{
                    ...book,
                    tag: 'bookrequests',
                  }}
                />

                <div
                  style={{
                    marginTop: '8px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <span style={{ fontSize: '0.82rem' }}>
                    {book.request_direction === 'incoming' ? 'Incoming' : 'Outgoing'} ·{' '}
                    {book.request_status || 'pending'}
                  </span>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setSelectedRequestId(reqKey)}
                  >
                    {isSelected ? 'Selected' : 'Manage Request'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}