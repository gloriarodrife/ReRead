import { useEffect, useState } from 'react';
import BookCard from '../BookCard.jsx';
import { fetchBookRequests, respondToBookRequest } from '../../services/api.js';
import '../../styles/Home.css';

export default function BookRequests({ onCountChange }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    let active = true;

    fetchBookRequests()
      .then((data) => {
        if (!active) return;
        setBooks(data);
        if (onCountChange) {
          onCountChange(data.length);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'Could not load book requests.');
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [onCountChange]);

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

      {actionError && (
        <div className="listings-empty" role="alert">
          {actionError}
        </div>
      )}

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
            const isIncoming = book.request_direction === 'incoming';
            const status = (book.request_status || 'pending').toLowerCase();
            const isPending = status === 'pending';
            const isBusy = processingId === book.request_id;

            const handleRespond = async (action) => {
              setProcessingId(book.request_id);
              setActionError('');
              try {
                const res = await respondToBookRequest(book.request_id, action);
                setBooks((prev) =>
                  prev.map((item) => {
                    if (item.request_id === book.request_id) {
                      return { ...item, request_status: res.status };
                    }
                    if (
                      res.status === 'accepted' &&
                      item.id === book.id &&
                      (item.request_status || '').toLowerCase() === 'pending'
                    ) {
                      return { ...item, request_status: 'rejected' };
                    }
                    return item;
                  })
                );
              } catch (err) {
                setActionError(err.message || 'Could not update request.');
              } finally {
                setProcessingId(null);
              }
            };

            return (
              <BookCard
                key={book.request_id || book.id}
                book={{
                  ...book,
                  tag: 'bookrequests',
                }}
                footer={
                  <div className="request-card-footer">
                    <div className="request-card-meta">
                      <span className="request-direction">
                        {isIncoming
                          ? `From ${book.buyer_name || 'Buyer'}`
                          : `To ${book.seller_name || 'Seller'}`}
                      </span>
                      <span className={`status-pill request-status-${status}`}>
                        {status}
                      </span>
                    </div>

                    {isIncoming && isPending && (
                      <div className="request-card-actions">
                        <button
                          type="button"
                          className="request-btn request-btn-accept"
                          disabled={isBusy}
                          onClick={() => handleRespond('accept')}
                        >
                          {isBusy ? 'Saving...' : 'Accept'}
                        </button>
                        <button
                          type="button"
                          className="request-btn request-btn-reject"
                          disabled={isBusy}
                          onClick={() => handleRespond('reject')}
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                }
              />
            );
          })}
        </div>
      )}
    </section>
  );
}