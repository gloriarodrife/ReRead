const API_BASE = `${import.meta.env.BASE_URL}api`;

export async function fetchBooks() {
  const response = await fetch(`${API_BASE}/books.php`, {
    credentials: 'include',
  });

  const data = await response.json();

  if (!response.ok || !data.ok) {
    throw new Error(data.error || 'Failed to load books.');
  }

  return data.books || [];
}

export async function fetchBookById(id) {
  const response = await fetch(`${API_BASE}/books.php?id=${encodeURIComponent(id)}`, {
    credentials: 'include',
  });

  const data = await response.json();

  if (!response.ok || !data.ok) {
    throw new Error(data.error || 'Failed to load book details.');
  }

  return data.book;
}

export async function fetchSellerProfile(sellerId) {
  const response = await fetch(`${API_BASE}/seller.php?id=${encodeURIComponent(sellerId)}`, {
    credentials: 'include',
  });

  const data = await response.json();

  if (!response.ok || !data.ok) {
    throw new Error(data.error || 'Failed to load seller profile.');
  }

  return data;
}

export async function logoutUser() {
  const response = await fetch(`${API_BASE}/logout.php`, {
    method: 'POST',
    credentials: 'include',
  });

  const data = await response.json();

  if (!response.ok || !data.ok) {
    throw new Error(data.error || 'Failed to sign out.');
  }

  return data;
}

export async function changePassword({ currentPassword, newPassword, confirmPassword }) {
  const response = await fetch(`${API_BASE}/change_password.php`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({
      current_password: currentPassword,
      new_password: newPassword,
      confirm_password: confirmPassword,
    }),
  });

  const data = await response.json();

  if (!response.ok || !data.ok) {
    throw new Error(data.error || 'Failed to update password.');
  }

  return data;
}

export async function fetchMyPurchases() {
  const response = await fetch(`${API_BASE}/books.php?tag=mypurchases`, {
    credentials: 'include',
  });

  const data = await response.json();

  if (!response.ok || !data.ok) {
    throw new Error(data.error || 'Failed to load purchases.');
  }

  return data.books || [];
}

export async function fetchMySales() {
  const response = await fetch(`${API_BASE}/books.php?tag=mysales`, {
    credentials: 'include',
  });

  const data = await response.json();

  if (!response.ok || !data.ok) {
    throw new Error(data.error || 'Failed to load sales.');
  }

  return data.books || [];
}

export async function fetchBookRequests() {
  const response = await fetch(`${API_BASE}/books.php?tag=bookrequests`, {
    credentials: 'include',
  });

  const data = await response.json();

  if (!response.ok || !data.ok) {
    throw new Error(data.error || 'Failed to load book requests.');
  }

  return data.books || [];
}

export async function createBookRequest(bookId) {
  const response = await fetch(`${API_BASE}/book_requests.php`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ book_id: bookId }),
  });

  const data = await response.json();

  if (!response.ok || !data.ok) {
    throw new Error(data.error || 'Failed to submit book request.');
  }

  return data;
}

export async function respondToBookRequest(requestId, action) {
  const response = await fetch(`${API_BASE}/book_requests.php`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ request_id: requestId, action }),
  });

  const data = await response.json();

  if (!response.ok || !data.ok) {
    throw new Error(data.error || 'Failed to update book request.');
  }

  return data;
}

export async function fetchMessageThreads() {
  const response = await fetch(`${API_BASE}/messages.php`, {
    credentials: 'include',
  });

  const data = await response.json();

  if (!response.ok || !data.ok) {
    throw new Error(data.error || 'Failed to load messages.');
  }

  return data.threads || [];
}

export async function sendMessageApi({ recipientId, bookId = null, message }) {
  const response = await fetch(`${API_BASE}/messages.php`, {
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
  const response = await fetch(`${API_BASE}/books.php`, {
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


export async function uploadBookCover(file) {
  const formData = new FormData();
  formData.append('cover', file);

  const response = await fetch(`${API_BASE}/upload_cover.php`, {
    method: 'POST',
    credentials: 'include',
    body: formData,
  });

  const rawText = await response.text();
  let data;
  try {
    data = JSON.parse(rawText);
  } catch {
    throw new Error('Server returned an unexpected response while uploading the image.');
  }

  if (!response.ok || !data.ok) {
    throw new Error(data.error || 'Failed to upload cover image.');
  }

  return data;
}
