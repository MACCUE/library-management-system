import { useEffect, useState } from 'react';
import axios from 'axios';
import BookCard from './BookCard.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function BookGrid({ genreId, search }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');

    const params = {};
    if (genreId) params.genreId = genreId;
    if (search) params.search = search;

    axios
      .get(`${API_URL}/books`, { params, signal: controller.signal })
      .then((res) => {
        const payload = res.data;
        const list = Array.isArray(payload)
          ? payload
          : payload.data || payload.books || [];
        setBooks(list);
      })
      .catch((err) => {
        if (!axios.isCancel(err)) {
          setError('Could not load books right now.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [genreId, search]);

  if (loading) return <p>Loading books...</p>;
  if (error) return <p role="alert">{error}</p>;
  if (!books.length) return <p>No books found.</p>;

  return (
    <div className="book-grid">
      {books.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}
