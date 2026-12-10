import { useEffect, useState } from 'react';
import BookCard from '../BookCard.jsx';
import { fetchMyPurchases } from '../../services/api.js';
import '../../styles/Home.css';

export default function MyPurchases({ onCountChange }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    fetchMyPurchases()
      .then((data) => {
        if (!active) return;
        setBooks(data);
        if (onCountChange) {
          onCountChange(data.length);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'Could not load your purchases.');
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
    <section className="profile-section" aria-label="My Purchases">
      <div className="listings-header">
        <h2 className="listings-title">My Purchases</h2>
        {!loading && !error && (
          <span className="status-pill completed">
            {books.length} {books.length === 1 ? 'Book' : 'Books'}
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
          You haven&apos;t purchased any books yet.
        </div>
      ) : (
        <div className="listings-grid">
          {books.map((book) => (
            <BookCard
              key={book.purchase_id || book.id}
              book={{
                ...book,
                tag: 'mypurchases',
              }}
            />
          ))}
        </div>
      )}
    </section>
  );
}