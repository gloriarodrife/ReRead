import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { subjectsWCC } from '../../constants/subjects.js';
import { createBook, uploadBookCover } from '../../services/api.js';
import '../../styles/Profile.css';
import '../../styles/SellBook.css';

export default function SellBook() {
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [author, setAuthor] = useState('');
  const [description, setDescription] = useState('');
  const [genre, setGenre] = useState('');
  const [bookCondition, setBookCondition] = useState('Good');
  const [location, setLocation] = useState('');
  const [format, setFormat] = useState('Paperback');
  const [publisher, setPublisher] = useState('');
  const [publicationYear, setPublicationYear] = useState('');
  const [edition, setEdition] = useState('');
  const [language, setLanguage] = useState('English');
  const [pages, setPages] = useState('');
  const [isbn13, setIsbn13] = useState('');
  const cleanIsbn13 = isbn13.replace(/[^0-9X]/gi, '');
  const [isbn10, setIsbn10] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('1');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadedCover, setUploadedCover] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const titleRef = useRef(null);
  const authorRef = useRef(null);
  const priceRef = useRef(null);
  const genreRef = useRef(null);
  const locationRef = useRef(null);

  const clearFieldError = (field) => {
    setError('');
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const validateForm = () => {
    const nextErrors = {};
    if (!title.trim()) nextErrors.title = 'Title is required.';
    if (!author.trim()) nextErrors.author = 'Author is required.';
    if (price === '' || Number.isNaN(Number(price)) || Number(price) < 0) {
      nextErrors.price = 'Valid price is required.';
    }
    if (!genre.trim()) nextErrors.genre = 'Subject / Genre is required.';
    if (!location.trim()) nextErrors.location = 'Location / Campus is required.';

    setFieldErrors(nextErrors);

    const refMap = {
      title: titleRef,
      author: authorRef,
      price: priceRef,
      genre: genreRef,
      location: locationRef,
    };

    const firstKey = Object.keys(nextErrors)[0];
    if (firstKey && refMap[firstKey]?.current) {
      refMap[firstKey].current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      refMap[firstKey].current.focus();
    }

    return Object.keys(nextErrors).length === 0;
  };

  const handleCoverFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError('');
    setUploadingCover(true);
    try {
      const result = await uploadBookCover(file);
      setCoverImageUrl(result.url);
      setUploadedCover(true);
    } catch (err) {
      setUploadError(err.message || 'Could not upload cover image.');
    } finally {
      setUploadingCover(false);
      e.target.value = '';
    }
  };

  const handleRemoveUploadedCover = () => {
    setCoverImageUrl('');
    setUploadedCover(false);
    setUploadError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) {
      setError('Please fill in all required fields marked in red.');
      return;
    }

    setSubmitting(true);
    try {
      await createBook({
        title: title.trim(),
        subtitle: subtitle.trim(),
        author: author.trim(),
        description: description.trim(),
        genre: genre.trim(),
        book_condition: bookCondition,
        location: location.trim(),
        format: format.trim(),
        publisher: publisher.trim(),
        publication_year: publicationYear.trim(),
        edition: edition.trim(),
        language: language.trim(),
        pages: pages.trim(),
        isbn_13: isbn13.trim(),
        isbn_10: isbn10.trim(),
        price: Number(price),
        stock: Number(stock) || 1,
        cover_image_url: coverImageUrl.trim(),
      });

      navigate('/profile');
    } catch (err) {
      setError(err.message || 'Could not publish book.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="profile-page home-main sell-book-page">
      <main className="profile-content-container sell-book-container">
        <div className="section-header sell-book-header">
          <Link to="/profile" aria-label="Back to My Sales" className="sell-book-back-btn">
            ←
          </Link>
          <div className="sell-book-title-group">
            <h2>List a Book for Sale</h2>
            <p className="sell-book-subtitle">Fill in the details below to publish your book on ReRead.</p>
          </div>
        </div>

        <form className="settings-form-card sell-book-form-card" noValidate onSubmit={handleSubmit}>
          <div className={`form-group sell-book-field ${fieldErrors.title ? 'is-invalid' : ''}`}>
            <label htmlFor="book-title">Title *</label>
            <input
              ref={titleRef}
              id="book-title"
              type="text"
              placeholder="e.g. Introduction to Algorithms"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                clearFieldError('title');
              }}
            />
            {fieldErrors.title && <span className="sell-book-field-error">{fieldErrors.title}</span>}
          </div>

          <div className="form-group sell-book-field">
            <label htmlFor="book-subtitle">Subtitle</label>
            <input
              id="book-subtitle"
              type="text"
              placeholder="Optional subtitle"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
            />
          </div>

          <div className={`form-group sell-book-field ${fieldErrors.author ? 'is-invalid' : ''}`}>
            <label htmlFor="book-author">Author *</label>
            <input
              ref={authorRef}
              id="book-author"
              type="text"
              placeholder="e.g. Thomas H. Cormen"
              value={author}
              onChange={(e) => {
                setAuthor(e.target.value);
                clearFieldError('author');
              }}
            />
            {fieldErrors.author && <span className="sell-book-field-error">{fieldErrors.author}</span>}
          </div>

          <div className="form-group sell-book-field">
            <label htmlFor="book-description">Summary / Description</label>
            <textarea
              id="book-description"
              rows={3}
              placeholder="Describe the book's condition, highlights, notes, or course it was used for..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="sell-book-row">
            <div className={`form-group sell-book-field ${fieldErrors.price ? 'is-invalid' : ''}`}>
              <label htmlFor="book-price">Price (USD) *</label>
              <input
                ref={priceRef}
                id="book-price"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={price}
                onChange={(e) => {
                  setPrice(e.target.value);
                  clearFieldError('price');
                }}
              />
              {fieldErrors.price && <span className="sell-book-field-error">{fieldErrors.price}</span>}
            </div>

            <div className="form-group sell-book-field">
              <label htmlFor="book-stock">Quantity / Stock</label>
              <input
                id="book-stock"
                type="number"
                min="1"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
              />
            </div>
          </div>

          <div className="sell-book-row">
            <div className={`form-group sell-book-field ${fieldErrors.genre ? 'is-invalid' : ''}`}>
              <label htmlFor="book-genre">Subject / Genre *</label>
              <select
                ref={genreRef}
                id="book-genre"
                value={genre}
                onChange={(e) => {
                  setGenre(e.target.value);
                  clearFieldError('genre');
                }}
              >
                <option value="">Select a subject / genre</option>
                {subjectsWCC.map((subject) => (
                  <option key={subject} value={subject}>
                    {subject}
                  </option>
                ))}
              </select>
              {fieldErrors.genre && <span className="sell-book-field-error">{fieldErrors.genre}</span>}
            </div>

            <div className="form-group sell-book-field">
              <label htmlFor="book-condition">Condition</label>
              <select
                id="book-condition"
                value={bookCondition}
                onChange={(e) => setBookCondition(e.target.value)}
              >
                <option value="Like New">Like New</option>
                <option value="Very Good">Very Good</option>
                <option value="Good">Good</option>
                <option value="Fair">Fair</option>
              </select>
            </div>
          </div>

          <div className="sell-book-row">
            <div className={`form-group sell-book-field ${fieldErrors.location ? 'is-invalid' : ''}`}>
              <label htmlFor="book-location">Location / Campus *</label>
              <select
                ref={locationRef}
                id="book-location"
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  clearFieldError('location');
                }}
              >
                <option value="">Select location...</option>
                <option value="Campus Westchester">Campus Westchester</option>
                <option value="Online / Shipping">Online / Shipping</option>
              </select>
              {fieldErrors.location && (
                <span className="sell-book-field-error">{fieldErrors.location}</span>
              )}
            </div>

            <div className="form-group sell-book-field">
              <label htmlFor="book-format">Format</label>
              <select
                id="book-format"
                value={format}
                onChange={(e) => setFormat(e.target.value)}
              >
                <option value="Paperback">Paperback</option>
                <option value="Hardcover">Hardcover</option>
                <option value="eBook">eBook</option>
              </select>
            </div>
          </div>

          <div className="sell-book-row">
            <div className="form-group sell-book-field">
              <label htmlFor="book-publisher">Publisher</label>
              <input
                id="book-publisher"
                type="text"
                placeholder="e.g. O'Reilly Media"
                value={publisher}
                onChange={(e) => setPublisher(e.target.value)}
              />
            </div>

            <div className="form-group sell-book-field">
              <label htmlFor="book-year">Publication Year</label>
              <input
                id="book-year"
                type="number"
                min="1000"
                max="2099"
                placeholder="e.g. 2017"
                value={publicationYear}
                onChange={(e) => setPublicationYear(e.target.value)}
              />
            </div>
          </div>

          <div className="sell-book-row sell-book-row-3">
            <div className="form-group sell-book-field">
              <label htmlFor="book-edition">Edition</label>
              <input
                id="book-edition"
                type="text"
                placeholder="e.g. 2nd Edition"
                value={edition}
                onChange={(e) => setEdition(e.target.value)}
              />
            </div>

            <div className="form-group sell-book-field">
              <label htmlFor="book-language">Language</label>
              <input
                id="book-language"
                type="text"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              />
            </div>

            <div className="form-group sell-book-field">
              <label htmlFor="book-pages">Pages</label>
              <input
                id="book-pages"
                type="number"
                min="1"
                placeholder="e.g. 616"
                value={pages}
                onChange={(e) => setPages(e.target.value)}
              />
            </div>
          </div>

          <div className="sell-book-row">
            <div className="form-group sell-book-field">
              <label htmlFor="book-isbn13">ISBN-13</label>
              <input
                id="book-isbn13"
                type="text"
                placeholder="e.g. 978-0262046305"
                value={isbn13}
                onChange={(e) => setIsbn13(e.target.value)}
              />
            </div>

            <div className="form-group sell-book-field">
              <label htmlFor="book-isbn10">ISBN-10</label>
              <input
                id="book-isbn10"
                type="text"
                placeholder="e.g. 026204630X"
                value={isbn10}
                onChange={(e) => setIsbn10(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group sell-book-field">
            <label htmlFor="book-cover-file">Book Cover Photo</label>
            <div className="sell-book-upload-row">
              <label className="btn-outline sell-book-upload-btn" htmlFor="book-cover-file">
                {uploadingCover ? 'Uploading...' : uploadedCover ? 'Change Photo' : 'Upload from PC / Phone'}
              </label>
              <input
                id="book-cover-file"
                type="file"
                accept="image/*"
                className="sell-book-file-input"
                onChange={handleCoverFileChange}
                disabled={uploadingCover || submitting}
              />
              {uploadedCover ? (
                <button
                  type="button"
                  className="sell-book-remove-photo"
                  onClick={handleRemoveUploadedCover}
                  disabled={uploadingCover || submitting}
                >
                  Remove photo
                </button>
              ) : (
                <span className="sell-book-upload-hint">JPG, PNG, WEBP or GIF (max 5 MB)</span>
              )}
            </div>
            {uploadError && <span className="sell-book-field-error">{uploadError}</span>}
            {uploadedCover && coverImageUrl && (
              <div className="sell-book-cover-preview">
                <img src={coverImageUrl} alt="Book cover preview" />
              </div>
            )}
          </div>

          {!uploadedCover && (
            <div className="form-group sell-book-field">
              <label htmlFor="book-cover">Or paste Cover Image URL</label>
              <input
                id="book-cover"
                type="url"
                placeholder="https://example.com/cover.jpg"
                value={coverImageUrl}
                onChange={(e) => setCoverImageUrl(e.target.value)}
              />
              {coverImageUrl && (
                <div className="sell-book-cover-preview">
                  <img src={coverImageUrl} alt="Book cover preview" />
                </div>
              )}
            </div>
          )}

          {error && (
            <div className="sell-book-alert" role="alert">
              {error}
            </div>
          )}

          <div className="sell-book-actions">
            <button
              type="button"
              className="btn-outline sell-book-cancel-btn"
              onClick={() => navigate('/profile')}
              disabled={submitting || uploadingCover}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary sell-book-submit-btn"
              disabled={submitting || uploadingCover}
            >
              {submitting ? 'Publishing...' : 'Publish Book'}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}