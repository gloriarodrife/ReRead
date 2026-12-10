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
