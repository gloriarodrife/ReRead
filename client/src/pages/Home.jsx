import { useEffect, useState } from 'react';
import BookCard from '../components/BookCard.jsx';
import { fetchBooks } from '../services/api.js';
import '../styles/Home.css';

const subjectsWCC = [
  'Accounting',
  'Addiction Counseling',
  'American Sign Language',
  'Anthropology',
  'Arabic',
  'Art',
  'Biology',
  'Business',
  'Business Management',
  'Business Technology',
  'Chemistry',
  'Chinese',
  'Civil Technology',
  'Communication Studies',
  'Computer Information Systems',
  'Computer Science',
  'Criminal Justice',
  'Culinary Arts',
  'Cybersecurity',
  'Dance',
  'Early Childhood',
  'Economics',
  'Education',
  'Electrical Technology',
  'Emergency Medical Services',
  'English',
  'English as a Second Language',
  'Fashion',
  'Film',
  'Finance',
  'French',
  'Geography',
  'Global Business',
  'Health and Human Performance',
  'Health Information Technology',
  'History',
  'Hospitality',
  'Human Services',
  'Information Technology',
  'Interactive Technologies',
  'Italian',
  'Japanese',
  'Law',
  'Linguistics',
  'Marketing',
  'Mathematics',
  'Mechanical Technology',
  'Music',
  'Nursing',
  'Nutrition',
  'Paralegal',
  'Philosophy',
  'Physical Education',
  'Physical Sciences',
  'Political Science',
  'Psychology',
  'Radiologic Technology',
  'Reading',
  'Respiratory Care',
  'Russian',
  'Sociology',
  'Spanish',
  'Theater',
  'Veterinary Technology',
];

const CONDITION_OPTIONS = ['Like New', 'Good', 'Fair'];
const LOCATION_OPTIONS = ['Campus Westchester', 'Online / Shipping'];

const FILTER_GROUPS = [
  { key: 'subjects', label: 'Subjects', options: subjectsWCC, scrollable: true },
  { key: 'condition', label: 'Condition', options: CONDITION_OPTIONS, scrollable: false },
  { key: 'location', label: 'Location', options: LOCATION_OPTIONS, scrollable: false },
];

function matchesOption(bookValue, selectedOptions) {
  const normalizedValue = (bookValue || '').trim().toLowerCase();
  return selectedOptions.some(
    (option) => option.trim().toLowerCase() === normalizedValue
  );
}

function filterBySubjects(books, selectedSubjects) {
  if (selectedSubjects.length === 0) return books;
  return books.filter((book) => matchesOption(book.genre, selectedSubjects));
}

function filterByCondition(books, selectedConditions) {
  if (selectedConditions.length === 0) return books;
  return books.filter((book) => matchesOption(book.book_condition, selectedConditions));
}

function filterByLocation(books, selectedLocations) {
  if (selectedLocations.length === 0) return books;
  return books.filter((book) => matchesOption(book.location, selectedLocations));
}

function filterBySearch(books, searchQuery) {
  const query = searchQuery.trim().toLowerCase();
  if (!query) return books;

  return books.filter((book) => {
    const title = (book.title || '').toLowerCase();
    const author = (book.author || '').toLowerCase();
    return title.includes(query) || author.includes(query);
  });
}

function sortBooks(books, sortBy) {
  if (sortBy === 'price-asc') {
    return [...books].sort((a, b) => Number(a.price) - Number(b.price));
  }
  if (sortBy === 'price-desc') {
    return [...books].sort((a, b) => Number(b.price) - Number(a.price));
  }
  return books;
}

export default function Home() {
  const [openGroups, setOpenGroups] = useState({
    subjects: false,
    condition: false,
    location: false,
  });
  const [selectedFilters, setSelectedFilters] = useState({
    subjects: [],
    condition: [],
    location: [],
  });
  const [sortBy, setSortBy] = useState('featured');
  const [searchQuery, setSearchQuery] = useState('');
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    fetchBooks()
      .then((data) => {
        if (active) {
          setBooks(data);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'Could not load books.');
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
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
  };

  const toggleGroup = (key) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleOption = (groupKey, value) => {
    setSelectedFilters((prev) => {
      const current = prev[groupKey];
      const next = current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value];
      return { ...prev, [groupKey]: next };
    });
  };

  let filteredBooks = filterBySubjects(books, selectedFilters.subjects);
  filteredBooks = filterByCondition(filteredBooks, selectedFilters.condition);
  filteredBooks = filterByLocation(filteredBooks, selectedFilters.location);
  filteredBooks = filterBySearch(filteredBooks, searchQuery);
  filteredBooks = sortBooks(filteredBooks, sortBy);

  return (
    <main className="home-main container">
      {/* Hero Banner */}
      <section className="hero-section">
        <div className="hero-banner">
          <div className="hero-content">
            <h1 className="hero-title">Give your textbooks a second life.</h1>
            <p className="hero-subtitle">
              Join an affordable, community-driven marketplace for used books.
            </p>
          </div>

          <div className="hero-illustration" aria-hidden="true">
            <svg viewBox="0 0 280 180" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="140" cy="95" r="72" fill="#C7D3B8" />
              {/* Student 1 */}
              <circle cx="82" cy="64" r="16" fill="#E6B89C" />
              <path d="M68 58C68 48 96 48 96 58C92 50 72 50 68 58Z" fill="#5C4033" />
              <path d="M58 148C58 112 68 92 82 92C96 92 106 112 106 148H58Z" fill="#C97A57" />
              <rect x="68" y="106" width="28" height="22" rx="3" fill="#4F6D43" />
              {/* Student 2 */}
              <circle cx="142" cy="56" r="17" fill="#D49B78" />
              <path d="M124 58C124 40 160 40 160 58C155 46 129 46 124 58Z" fill="#2B2623" />
              <path d="M116 148C116 108 126 86 142 86C158 86 168 108 168 148H116Z" fill="#3B5B72" />
              <rect x="128" y="102" width="28" height="24" rx="3" fill="#E8DFCA" />
              {/* Student 3 */}
              <circle cx="202" cy="66" r="15" fill="#F0C7AD" />
              <path d="M188 62C188 48 216 48 216 62C210 52 194 52 188 62Z" fill="#7D4E38" />
              <path d="M178 148C178 114 188 94 202 94C216 94 226 114 226 148H178Z" fill="#D7A15B" />
              <rect x="188" y="108" width="26" height="20" rx="3" fill="#66734E" />
            </svg>
          </div>
        </div>
      </section>

      {/* Main 2-column Layout: Filters + Listings */}
      <section className="home-layout" id="listings">
        <aside className="filters-sidebar" id="filters" aria-label="Book filters">
          <h2 className="filters-heading">Filters</h2>

          {FILTER_GROUPS.map(({ key, label, options, scrollable }) => {
            const isOpen = openGroups[key];
            const selectedCount = selectedFilters[key].length;

            return (
              <div className="filter-group" key={key}>
                <button
                  type="button"
                  className="filter-group-toggle"
                  onClick={() => toggleGroup(key)}
                  aria-expanded={isOpen}
                >
                  <span>
                    {label}
                    {selectedCount > 0 && ` (${selectedCount})`}
                  </span>
                  <span className={`filter-chevron ${isOpen ? 'open' : ''}`}>▾</span>
                </button>

                {isOpen && (
                  <ul
                    className={`filter-list ${
                      scrollable ? 'filter-list-scrollable' : 'filter-list-expanded'
                    }`}
                  >
                    {options.map((option) => (
                      <li key={option}>
                        <label className="filter-option">
                          <input
                            type="checkbox"
                            checked={selectedFilters[key].includes(option)}
                            onChange={() => toggleOption(key, option)}
                          />
                          <span>{option}</span>
                        </label>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </aside>

        <section className="listings-section" aria-label="Book listings">
          <div className="listings-header">
            <h2 className="listings-title">Book Listings</h2>
            <div className="listings-controls">
              <form className="listings-search" onSubmit={handleSearch} role="search">
                <input
                  type="search"
                  className="listings-search-input"
                  placeholder="Search title, author..."
                  aria-label="Search by title, author, course"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button type="submit" className="listings-search-btn" aria-label="Search">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                </button>
              </form>

              <div className="listings-sort">
                <label htmlFor="sort-select">Seller:</label>
                <select id="sort-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                  <option value="featured">Filters</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="listings-grid">
              {[1, 2, 3, 4, 5, 6].map((slot) => (
                <div key={slot} className="listing-placeholder" aria-hidden="true" />
              ))}
            </div>
          ) : error ? (
            <div className="listings-empty" role="alert">
              {error}
            </div>
          ) : books.length === 0 ? (
            <div className="listings-empty">No books available yet.</div>
          ) : filteredBooks.length === 0 ? (
            <div className="listings-empty">No books match the selected filters.</div>
          ) : (
            <div className="listings-grid">
              {filteredBooks.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          )}
        </section>
      </section>
    </main>
  );
}
