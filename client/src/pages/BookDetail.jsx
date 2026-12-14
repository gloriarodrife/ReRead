import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { fetchBookById, fetchBookRequests, resolveBookRequest } from '../services/api.js';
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

export default function BookDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [book, setBook] = useState(null);
  const [incomingRequest, setIncomingRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState('');
  const [error, setError] = useState('');
  const [imgError, setImgError] = useState(false);

  const loadIncomingRequest = useCallback(async (bookId) => {
    try {
      const data = await fetchBookRequests();
      const list = Array.isArray(data) ? data : [];
      const matched = list.find(
        (r) =>
          Number(r.id) === Number(bookId) &&
          r.request_direction === 'incoming'
      );
      setIncomingRequest(matched || null);
    } catch {
      setIncomingRequest(null);
    }
  }, []);

  const handleBack = (e) => {
    e.preventDefault();
    if (location.state?.from === 'bookrequests') {
      navigate('/profile');
      return;
    }
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setActionMessage('');
    setImgError(false);

    Promise.all([fetchBookById(id), loadIncomingRequest(id)])
      .then(([data]) => {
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
  }, [id, loadIncomingRequest]);

  const handleRequestDecision = async (action) => {
    if (!incomingRequest || actionLoading) return;
    const reqId = incomingRequest.request_id || incomingRequest.id;
    setActionLoading(true);
    setActionMessage('');

    try {
      const res = await resolveBookRequest(reqId, action);
      const nextStatus = res?.status || (action === 'complete' ? 'accepted' : 'rejected');
      setIncomingRequest((prev) =>
        prev ? { ...prev, request_status: nextStatus, status: nextStatus } : prev
      );
      setActionMessage(
        action === 'complete'
          ? 'Sale completed successfully.'
          : 'Request declined.'
      );
      const updatedBook = await fetchBookById(id);
      setBook(updatedBook);
      await loadIncomingRequest(id);
    } catch (err) {
      setActionMessage(err.message || 'Could not update request.');
    } finally {
      setActionLoading(false);
    }
  };

  const statusLower = (
    incomingRequest?.request_status ||
    incomingRequest?.status ||
    ''
  ).toLowerCase();

  const isRequestOpen =
    Boolean(incomingRequest) &&
    !['completed', 'accepted', 'rejected', 'cancelled'].includes(statusLower);

  if (loading) {
    return (
      <main className="book-detail-page">
        <div className="container">
          <Link to="/" onClick={handleBack} className="book-detail-back">
            ← Back to listings
          </Link>
          <div className="book-detail-state">Loading book details...</div>
        </div>
      </main>
    );
  }

  if (error || !book) {
    return (
      <main className="book-detail-page">
        <div className="container">
          <Link to="/" onClick={handleBack} className="book-detail-back">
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
          <Link to="/" onClick={handleBack} className="book-detail-back">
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
                  {book.seller_name && (
                    <Link
                      to={`/users/${book.seller_id}`}
                      className="detail-badge detail-badge-seller"
                    >
                      Sold by <strong>{book.seller_name}</strong>
                    </Link>
                  )}
                </div>
              )}

              <h1 className="book-detail-title">{book.title}</h1>
              {book.subtitle && <p className="book-detail-subtitle">{book.subtitle}</p>}
              <p className="book-detail-author">by {book.author}</p>

              {book.description && (
                <p className="book-detail-description">{book.description}</p>
              )}

              <div className="book-detail-price">{formatPrice(book.price)}</div>

              {incomingRequest && (
                <div
                  style={{
                    marginTop: '16px',
                    padding: '14px 16px',
                    borderRadius: '10px',
                    border: '1px solid #d1d5db',
                    backgroundColor: '#ffffff',
                  }}
                >
                  <p style={{ margin: isRequestOpen ? '0 0 10px' : 0, fontSize: '0.92rem' }}>
                    <strong>Incoming Request</strong>
                    {incomingRequest.buyer_name ? ` · Buyer: ${incomingRequest.buyer_name}` : ''}
                    {` · Offer: ${formatPrice(incomingRequest.price)}`}
                    {` · Status: ${incomingRequest.request_status || 'pending'}`}
                  </p>

                  {isRequestOpen && (
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                      <button
                        type="button"
                        className="btn-primary"
                        disabled={actionLoading}
                        onClick={() => handleRequestDecision('complete')}
                      >
                        {actionLoading ? 'Processing...' : 'Complete Sale'}
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        disabled={actionLoading}
                        onClick={() => handleRequestDecision('decline')}
                      >
                        Decline
                      </button>
                    </div>
                  )}
                </div>
              )}

              {actionMessage && (
                <p style={{ marginTop: '10px', fontSize: '0.9rem', fontWeight: 500 }}>
                  {actionMessage}
                </p>
              )}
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