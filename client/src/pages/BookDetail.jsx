import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');

    axios
      .get(`${API_URL}/books/${id}`, { signal: controller.signal })
      .then((res) => {
        const payload = res.data;
        setBook(payload.data || payload);
      })
      .catch((err) => {
        if (!axios.isCancel(err)) {
          setError(
            err.response?.status === 404
              ? 'Book not found.'
              : 'Could not load book details.',
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [id]);

  if (loading) return <p>Loading...</p>;
  if (error) {
    return (
      <div>
        <p role="alert">{error}</p>
        <Link to="/">Back to Catalog</Link>
      </div>
    );
  }
  if (!book) return <p>Book not found.</p>;

  return (
    <div>
      <Link to="/">Back to Catalog</Link>
      <h1>{book.title}</h1>
      <p>by {book.author}</p>
      {book.description && <p>{book.description}</p>}
    </div>
  );
}
