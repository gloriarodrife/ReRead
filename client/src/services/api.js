export async function fetchBooks() {
  const response = await fetch('/api/books.php', {
    credentials: 'include',
  });

  const data = await response.json();

  if (!response.ok || !data.ok) {
    throw new Error(data.error || 'Failed to load books.');
  }

  return data.books || [];
}

export async function fetchBookById(id) {
  const response = await fetch(`/api/books.php?id=${encodeURIComponent(id)}`, {
    credentials: 'include',
  });

  const data = await response.json();

  if (!response.ok || !data.ok) {
    throw new Error(data.error || 'Failed to load book details.');
  }

  return data.book;
}

export async function fetchMyPurchases() {
  const response = await fetch('/api/books.php?tag=mypurchases', {
    credentials: 'include',
  });

  const data = await response.json();

  if (!response.ok || !data.ok) {
    throw new Error(data.error || 'Failed to load purchases.');
  }

  return data.books || [];
}

export async function fetchMySales() {
  const response = await fetch('/api/books.php?tag=mysales', {
    credentials: 'include',
  });

  const data = await response.json();

  if (!response.ok || !data.ok) {
    throw new Error(data.error || 'Failed to load sales.');
  }

  return data.books || [];
}

export async function fetchBookRequests() {
  const response = await fetch('/api/books.php?tag=bookrequests', {
    credentials: 'include',
  });

  const data = await response.json();

  if (!response.ok || !data.ok) {
    throw new Error(data.error || 'Failed to load book requests.');
  }

  return data.books || [];
}

export async function fetchMessageThreads() {
  const response = await fetch('/api/messages.php', {
    credentials: 'include',
  });

  const data = await response.json();

  if (!response.ok || !data.ok) {
    throw new Error(data.error || 'Failed to load messages.');
  }

  return data.threads || [];
}

export async function sendMessageApi({ recipientId, bookId = null, message }) {
  const response = await fetch('/api/messages.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({
      recipient_id: recipientId,
      book_id: bookId,
      message,
    }),
  });

  const data = await response.json();

  if (!response.ok || !data.ok) {
    throw new Error(data.error || 'Failed to send message.');
  }

  return data.message;
}

export async function createBook(bookPayload) {
  const response = await fetch('/api/books.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(bookPayload),
  });

  const data = await response.json();

  if (!response.ok || !data.ok) {
    throw new Error(data.error || 'Failed to publish book.');
  }

  return data.book;
}

export async function resolveBookRequest(requestId, action = 'complete') {
  const response = await fetch('/api/books.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({
      request_id: requestId,
      action,
    }),
  });

  const data = await response.json();

  if (!response.ok || !data.ok) {
    throw new Error(data.error || 'Failed to update request.');
  }

  return data;
}