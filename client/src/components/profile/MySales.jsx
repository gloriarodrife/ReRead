import { useEffect, useState } from 'react';
import BookCard from '../BookCard.jsx';
import { fetchMySales } from '../../services/api.js';
import '../../styles/Home.css';

export default function MySales({ onCountChange }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    fetchMySales()
      .then((data) => {
        if (!active) return;
        setBooks(data);
        if (onCountChange) {
          onCountChange(data.length);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'Could not load your sales.');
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
    <section className="profile-section" aria-label="My Sales">
      <div className="listings-header">
        <h2 className="listings-title">My Sales</h2>
        {!loading && !error && (
          <span className="status-pill completed">
            {books.length} {books.length === 1 ? 'Sale' : 'Sales'}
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
          You haven&apos;t sold any books yet.
        </div>
      ) : (
        <div className="listings-grid">
          {books.map((book) => (
            <BookCard
              key={book.purchase_id || book.id}
              book={{
                ...book,
                tag: 'mysales',
              }}
            />
          ))}
        </div>
      )}
    </section>
  );
}