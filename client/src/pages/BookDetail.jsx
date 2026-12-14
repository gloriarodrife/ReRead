import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createBookRequest, fetchBookById, sendMessageApi } from '../services/api.js';
import '../styles/BookDetail.css';

function formatPrice(price) {
  if (price === null || price === undefined || price === '') {
    return 'Price N/A';
  }
  return `$${Number(price).toFixed(2)}`;
}

function DetailIcon({ name }) {
  const props = {
    width: 20,
    height: 20,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  };

  switch (name) {
    case 'subject':
      return (
        <svg {...props}>
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
      );
    case 'condition':
      return (
        <svg {...props}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      );
    case 'location':
      return (
        <svg {...props}>
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
      );
    case 'format':
      return (
        <svg {...props}>
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <line x1="8" y1="2" x2="8" y2="22" />
        </svg>
      );
    case 'publisher':
      return (
        <svg {...props}>
          <path d="M3 21h18" />
          <path d="M5 21V7l8-4v18" />
          <path d="M19 21V11l-6-4" />
        </svg>
      );
    case 'year':
      return (
        <svg {...props}>
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      );
    case 'language':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="10" />
          <line x1="2" y1="12" x2="22" y2="12" />
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
      );
    case 'pages':
      return (
        <svg {...props}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
      );
    case 'edition':
      return (
        <svg {...props}>
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      );
    default:
      return (
        <svg {...props}>
          <line x1="4" y1="9" x2="20" y2="9" />
          <line x1="4" y1="15" x2="20" y2="15" />
          <line x1="10" y1="3" x2="8" y2="21" />
          <line x1="16" y1="3" x2="14" y2="21" />
        </svg>
      );
  }
}

export default function BookDetail({ currentUser }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [imgError, setImgError] = useState(false);

  const [requesting, setRequesting] = useState(false);
  const [requestSuccess, setRequestSuccess] = useState('');
  const [requestError, setRequestError] = useState('');

  const [showMessageBox, setShowMessageBox] = useState(false);
  const [messageText, setMessageText] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);
  const [messageSuccess, setMessageSuccess] = useState('');
  const [messageError, setMessageError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setImgError(false);
    setRequestSuccess('');
    setRequestError('');
    setShowMessageBox(false);
    setMessageText('');
    setMessageSuccess('');
    setMessageError('');

    fetchBookById(id)
      .then((data) => {
        if (active) {
          setBook(data);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'Could not load book details.');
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
  }, [id]);

  if (loading) {
    return (
      <main className="book-detail-page">
        <section className="book-detail-hero">
          <div className="container">
            <Link to="/" className="book-detail-back">
              ← Back to listings
            </Link>

            <div className="book-detail-hero-grid" aria-busy="true" aria-label="Loading book details">
              <div className="book-detail-media">
                <div className="book-detail-fallback" aria-hidden="true" />
              </div>

              <div className="book-detail-info">
                <div className="book-skeleton-line book-skeleton-badge" />
                <div className="book-skeleton-line book-skeleton-title" />
                <div className="book-skeleton-line book-skeleton-subtitle" />
                <div className="book-skeleton-line book-skeleton-text" />
                <div className="book-skeleton-line book-skeleton-price" />
                <div className="book-detail-actions">
                  <div className="book-skeleton-btn" />
                  <div className="book-skeleton-btn" />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="book-detail-breakdown">
          <div className="container">
            <div className="book-skeleton-line book-skeleton-heading" />
            <div className="breakdown-rows">
              {[1, 2, 3, 4, 5, 6].map((slot) => (
                <div key={slot} className="breakdown-row">
                  <div className="book-skeleton-line book-skeleton-row-label" />
                  <div className="book-skeleton-line book-skeleton-row-value" />
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    );
  }

  if (error || !book) {
    return (
      <main className="book-detail-page">
        <div className="container">
          <Link to="/" className="book-detail-back">
            ← Back to listings
          </Link>
          <div className="book-detail-state book-detail-error" role="alert">
            {error || 'Book not found.'}
          </div>
        </div>
      </main>
    );
  }

  const hasCover = Boolean(book.cover_image_url) && !imgError;
  const specRows = [
    { key: 'subject', icon: 'subject', label: 'Subject', value: book.genre },
    { key: 'condition', icon: 'condition', label: 'Condition', value: book.book_condition },
    { key: 'location', icon: 'location', label: 'Location', value: book.location },
    { key: 'format', icon: 'format', label: 'Format', value: book.format },
    { key: 'publisher', icon: 'publisher', label: 'Publisher', value: book.publisher },
    { key: 'year', icon: 'year', label: 'Year', value: book.publication_year },
    { key: 'edition', icon: 'edition', label: 'Edition', value: book.edition },
    { key: 'language', icon: 'language', label: 'Language', value: book.language },
    { key: 'pages', icon: 'pages', label: 'Pages', value: book.pages },
    { key: 'isbn13', icon: 'isbn', label: 'ISBN-13', value: book.isbn_13 },
    { key: 'isbn10', icon: 'isbn', label: 'ISBN-10', value: book.isbn_10 },
  ].filter((item) => item.value !== null && item.value !== undefined && item.value !== '');

  return (
    <main className="book-detail-page">
      {/* Top full-width hero band */}
      <section className="book-detail-hero">
        <div className="container">
          <Link to="/" className="book-detail-back">
            ← Back to listings
          </Link>

          <div className="book-detail-hero-grid">
            <div className="book-detail-media">
              {hasCover ? (
                <img
                  src={book.cover_image_url}
                  alt={book.title}
                  className="book-detail-image"
                  onError={() => setImgError(true)}
                />
              ) : (
                <div className="book-detail-fallback" aria-hidden="true">
                  <span>No cover image</span>
                </div>
              )}
            </div>

            <div className="book-detail-info">
              {(book.genre || book.seller_name) && (
                <div className="book-detail-badges">
                  {book.genre && <span className="detail-badge detail-badge-olive">{book.genre}</span>}
                  {book.seller_name &&
                    (book.seller_id ? (
                      <Link
                        to={`/users/${book.seller_id}`}
                        className="detail-badge detail-badge-seller"
                      >
                        Sold by <strong>{book.seller_name}</strong>
                      </Link>
                    ) : (
                      <span className="detail-badge detail-badge-seller">
                        Sold by <strong>{book.seller_name}</strong>
                      </span>
                    ))}
                </div>
              )}

              <h1 className="book-detail-title">{book.title}</h1>
              {book.subtitle && <p className="book-detail-subtitle">{book.subtitle}</p>}
              <p className="book-detail-author">by {book.author}</p>

              {book.description && (
                <p className="book-detail-description">{book.description}</p>
              )}

              <div className="book-detail-price">{formatPrice(book.price)}</div>

              {(() => {
                const isOwnBook =
                  currentUser && book.seller_id && Number(currentUser.id) === Number(book.seller_id);
                const isSold =
                  book.status?.toLowerCase() === 'sold' ||
                  (book.stock !== null && book.stock !== undefined && Number(book.stock) <= 0);

                if (isOwnBook) {
                  return <p className="book-detail-own-note">This is your listing.</p>;
                }

                const handleRequestBook = async () => {
                  if (!currentUser) {
                    navigate('/login', { state: { from: `/books/${book.id}` } });
                    return;
                  }
                  setRequesting(true);
                  setRequestError('');
                  setRequestSuccess('');
                  try {
                    await createBookRequest(book.id);
                    setRequestSuccess('Book request sent! You can track it in your Profile.');
                  } catch (err) {
                    setRequestError(err.message || 'Could not send book request.');
                  } finally {
                    setRequesting(false);
                  }
                };

                const handleToggleMessage = () => {
                  if (!currentUser) {
                    navigate('/login', { state: { from: `/books/${book.id}` } });
                    return;
                  }
                  setShowMessageBox((prev) => !prev);
                  setMessageError('');
                  setMessageSuccess('');
                };

                const handleSendMessage = async (e) => {
                  e.preventDefault();
                  const trimmed = messageText.trim();
                  if (!trimmed || !book.seller_id) return;

                  setSendingMessage(true);
                  setMessageError('');
                  setMessageSuccess('');
                  try {
                    await sendMessageApi({
                      recipientId: book.seller_id,
                      bookId: book.id,
                      message: trimmed,
                    });
                    setMessageText('');
                    setShowMessageBox(false);
                    setMessageSuccess('Message sent to the seller!');
                  } catch (err) {
                    setMessageError(err.message || 'Could not send message.');
                  } finally {
                    setSendingMessage(false);
                  }
                };

                return (
                  <div className="book-detail-actions-wrap">
                    <div className="book-detail-actions">
                      <button
                        type="button"
                        className="book-action-btn book-action-primary"
                        onClick={handleRequestBook}
                        disabled={isSold || requesting || Boolean(requestSuccess)}
                      >
                        {isSold
                          ? 'Sold Out'
                          : requesting
                            ? 'Sending Request...'
                            : requestSuccess
                              ? 'Request Sent'
                              : 'Request Book'}
                      </button>

                      {book.seller_id && (
                        <button
                          type="button"
                          className="book-action-btn book-action-secondary"
                          onClick={handleToggleMessage}
                        >
                          {showMessageBox ? 'Cancel' : 'Message Seller'}
                        </button>
                      )}
                    </div>

                    {!currentUser && (
                      <p className="book-detail-login-hint">
                        Log in required to request a book or message the seller.
                      </p>
                    )}

                    {requestSuccess && (
                      <p className="book-detail-feedback book-detail-feedback-success" role="status">
                        {requestSuccess}{' '}
                        <Link to="/profile" className="book-detail-feedback-link">
                          View in Profile
                        </Link>
                      </p>
                    )}
                    {requestError && (
                      <p className="book-detail-feedback book-detail-feedback-error" role="alert">
                        {requestError}
                      </p>
                    )}
                    {messageSuccess && (
                      <p className="book-detail-feedback book-detail-feedback-success" role="status">
                        {messageSuccess}
                      </p>
                    )}

                    {showMessageBox && (
                      <div
                        className="book-modal-backdrop"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="message-modal-title"
                        onClick={() => setShowMessageBox(false)}
                      >
                        <div
                          className="book-modal"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="book-modal-header">
                            <div>
                              <h2 id="message-modal-title" className="book-modal-title">
                                Message {book.seller_name || 'Seller'}
                              </h2>
                              <p className="book-modal-subtitle">About: {book.title}</p>
                            </div>
                            <button
                              type="button"
                              className="book-modal-close"
                              aria-label="Close message dialog"
                              onClick={() => setShowMessageBox(false)}
                            >
                              ×
                            </button>
                          </div>

                          <form className="book-message-form" onSubmit={handleSendMessage}>
                            <textarea
                              className="book-message-input"
                              rows={4}
                              placeholder={`Write a message to ${book.seller_name || 'the seller'}...`}
                              value={messageText}
                              onChange={(e) => setMessageText(e.target.value)}
                              autoFocus
                              required
                            />
                            {messageError && (
                              <p className="book-detail-feedback book-detail-feedback-error" role="alert">
                                {messageError}
                              </p>
                            )}
                            <div className="book-message-form-actions">
                              <button
                                type="button"
                                className="book-action-btn book-action-secondary"
                                onClick={() => setShowMessageBox(false)}
                              >
                                Cancel
                              </button>
                              <button
                                type="submit"
                                className="book-action-btn book-action-primary"
                                disabled={sendingMessage || !messageText.trim()}
                              >
                                {sendingMessage ? 'Sending...' : 'Send Message'}
                              </button>
                            </div>
                          </form>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      </section>

      {/* Full-width details breakdown */}
      {specRows.length > 0 && (
        <section className="book-detail-breakdown">
          <div className="container">
            <h2 className="breakdown-heading">Book Details</h2>
            <div className="breakdown-rows">
              {specRows.map((row) => (
                <div key={row.key} className="breakdown-row">
                  <div className="breakdown-row-label">
                    <span className="breakdown-row-icon">
                      <DetailIcon name={row.icon} />
                    </span>
                    <span>{row.label}</span>
                  </div>
                  <span className="breakdown-row-badge">{row.value}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
