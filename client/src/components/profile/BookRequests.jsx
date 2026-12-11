import { useEffect, useState } from 'react';
import BookCard from '../BookCard.jsx';
import { fetchBookRequests } from '../../services/api.js';
import '../../styles/Home.css';

export default function BookRequests({ onCountChange }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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
          {books.map((book) => (
            <BookCard
              key={book.request_id || book.id}
              book={{
                ...book,
                tag: 'bookrequests',
              }}
            />
          ))}
        </div>
      )}
    </section>
  );
}