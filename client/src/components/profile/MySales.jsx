import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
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
        const list = Array.isArray(data) ? data : [];
        setBooks(list);
        if (typeof onCountChange === 'function') {
          onCountChange(list.length);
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
            {books.length} {books.length === 1 ? 'Listing' : 'Listings'}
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
      ) : (
        <div className="listings-grid">
          <Link to="/sell" className="add-book-card" aria-label="Add a new book for sale">
            <span className="add-icon-circle" aria-hidden="true">+</span>
            <span>Add New Book</span>
          </Link>

          {books.map((book, idx) => {
            const uniqueKey = book.purchase_id
              ? `${book.id}-${book.purchase_id}`
              : `${book.id}-${idx}`;

            return (
              <BookCard
                key={uniqueKey}
                book={{
                  ...book,
                  tag: 'mysales',
                }}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}