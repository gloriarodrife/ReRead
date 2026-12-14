import { useState } from 'react';
import { Link } from 'react-router-dom';
import '../styles/BookCard.css';

export default function BookCard({ book, footer = null }) {
  const [imgError, setImgError] = useState(false);

  const hasCover = Boolean(book.cover_image_url) && !imgError;
  const formattedPrice =
    book.price !== null && book.price !== undefined && book.price !== ''
      ? `$${Number(book.price).toFixed(2)}`
      : 'Price N/A';

  const cardContent = (
    <>
      <div className="book-card-media">
        {hasCover ? (
          <img
            src={book.cover_image_url}
            alt={book.title}
            className="book-card-image"
            loading="lazy"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="book-card-fallback" aria-hidden="true">
            <span className="book-card-fallback-icon">Book</span>
          </div>
        )}
      </div>

      <div className="book-card-body">
        {(book.genre || book.book_condition) && (
          <div className="book-card-meta">
            <span className="book-card-genre">{book.genre || ''}</span>
            {book.book_condition && (
              <span className="book-card-condition">{book.book_condition}</span>
            )}
          </div>
        )}

        <h3 className="book-card-title">{book.title}</h3>
        <p className="book-card-author">{book.author}</p>

        <div className="book-card-footer">
          <span className="book-card-price">{formattedPrice}</span>
          <span className="book-card-link">View details</span>
        </div>
      </div>
    </>
  );

  if (footer) {
    return (
      <div className="book-card">
        <Link to={`/books/${book.id}`} className="book-card-link-area">
          {cardContent}
        </Link>
        <div className="book-card-extra">{footer}</div>
      </div>
    );
  }

  return (
    <Link to={`/books/${book.id}`} className="book-card">
      {cardContent}
    </Link>
  );
}
