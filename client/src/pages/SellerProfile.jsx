import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import BookCard from '../components/BookCard.jsx';
import { fetchSellerProfile } from '../services/api.js';
import '../styles/Home.css';
import '../styles/Profile.css';

export default function SellerProfile() {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('listings');
  const [seller, setSeller] = useState(null);
  const [listings, setListings] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setActiveTab('listings');

    fetchSellerProfile(id)
      .then((data) => {
        if (!active) return;
        setSeller(data.seller || null);
        setListings(data.listings || []);
        setSales(data.sales || []);
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'Could not load seller profile.');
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
      <div className="profile-page home-main">
        <section className="hero-section">
          <div className="container">
            <div className="hero-banner profile-hero-banner">
              <div className="profile-identity">
                <div className="hero-content">
                  <h1 className="hero-title profile-name">Loading seller...</h1>
                  <p className="hero-subtitle profile-university">&nbsp;</p>
                </div>
              </div>

              <div className="hero-illustration" aria-hidden="true">
                <div className="illustration-badge">
                  <span>📚</span>
                  <p>Campus Book Exchange</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <nav className="profile-tabs-bar" aria-label="Seller profile sections">
          <div className="container profile-tabs-container">
            <button type="button" className="profile-tab active" disabled>
              Books Offered
            </button>
            <button type="button" className="profile-tab" disabled>
              Books Sold
            </button>
          </div>
        </nav>

        <main className="container profile-content-container">
          <section className="profile-section" aria-label="Loading books">
            <div className="listings-header">
              <h2 className="listings-title">Books Offered</h2>
            </div>
            <div className="listings-grid">
              {[1, 2, 3, 4].map((slot) => (
                <div key={slot} className="listing-placeholder" aria-hidden="true" />
              ))}
            </div>
          </section>
        </main>
      </div>
    );
  }

  if (error || !seller) {
    return (
      <div className="profile-page home-main">
        <main className="container profile-content-container">
          <div className="listings-empty" role="alert">
            {error || 'Seller not found.'}
          </div>
        </main>
      </div>
    );
  }

  const displayedBooks = activeTab === 'listings' ? listings : sales;
  const sellerInitial = (seller.name || 'S').trim().charAt(0).toUpperCase();
  const sellerAvatarUrl = seller.avatar_url || seller.avatar || '';
  const sellerUniversity = seller.university?.trim() || 'SUNY Westchester';
  const ratingValue = Math.max(1, Math.min(5, Math.round(Number(seller.rating ?? 5))));
  const topSubjects = Array.from(
    new Set(
      listings
        .map((book) => (book.genre || '').trim())
        .filter(Boolean)
    )
  ).slice(0, 4);

  return (
    <div className="profile-page home-main">
      <section className="hero-section">
        <div className="container">
          <div className="hero-banner profile-hero-banner">
            <div className="profile-identity">
              {sellerAvatarUrl ? (
                <img src={sellerAvatarUrl} alt={seller.name} className="profile-avatar" />
              ) : (
                <div className="seller-avatar-initial" aria-hidden="true">
                  {sellerInitial}
                </div>
              )}
              <div className="hero-content">
                <h1 className="hero-title profile-name">{seller.name}</h1>
                <p className="hero-subtitle profile-university">{sellerUniversity}</p>
                <div
                  className="profile-stars"
                  aria-label={`Rated ${ratingValue} out of 5 stars`}
                >
                  {'★'.repeat(ratingValue)}
                  {'☆'.repeat(5 - ratingValue)}
                </div>
                {seller.bio && <p className="hero-subtitle seller-bio">{seller.bio}</p>}
                {topSubjects.length > 0 && (
                  <div className="seller-subjects" aria-label="Subjects offered">
                    {topSubjects.map((subject) => (
                      <span key={subject} className="seller-subject-chip">
                        {subject}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="hero-illustration" aria-hidden="true">
              <div className="illustration-badge seller-stats-badge">
                <div className="seller-stat">
                  <span className="seller-stat-value">{listings.length}</span>
                  <span className="seller-stat-label">
                    {listings.length === 1 ? 'Book Offered' : 'Books Offered'}
                  </span>
                </div>
                <div className="seller-stat-divider" />
                <div className="seller-stat">
                  <span className="seller-stat-value">{sales.length}</span>
                  <span className="seller-stat-label">
                    {sales.length === 1 ? 'Sale Completed' : 'Sales Completed'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <nav className="profile-tabs-bar" aria-label="Seller profile sections">
        <div className="container profile-tabs-container">
          <button
            type="button"
            className={`profile-tab ${activeTab === 'listings' ? 'active' : ''}`}
            onClick={() => setActiveTab('listings')}
          >
            Books Offered ({listings.length})
          </button>
          <button
            type="button"
            className={`profile-tab ${activeTab === 'sales' ? 'active' : ''}`}
            onClick={() => setActiveTab('sales')}
          >
            Books Sold ({sales.length})
          </button>
        </div>
      </nav>

      <main className="container profile-content-container">
        <section
          className="profile-section"
          aria-label={activeTab === 'listings' ? 'Books Offered' : 'Books Sold'}
        >
          <div className="listings-header">
            <h2 className="listings-title">
              {activeTab === 'listings' ? 'Books Offered' : 'Books Sold'}
            </h2>
            <span className="status-pill completed">
              {displayedBooks.length}{' '}
              {activeTab === 'listings'
                ? displayedBooks.length === 1
                  ? 'Listing'
                  : 'Listings'
                : displayedBooks.length === 1
                  ? 'Sale'
                  : 'Sales'}
            </span>
          </div>

          {displayedBooks.length === 0 ? (
            <div className="listings-empty">
              {activeTab === 'listings'
                ? `${seller.name} is not offering any books right now.`
                : `${seller.name} hasn't sold any books yet.`}
            </div>
          ) : (
            <div className="listings-grid">
              {displayedBooks.map((book) => (
                <BookCard key={book.purchase_id || book.id} book={book} />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
