import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBook() {
      setLoading(true);
      setError('');

      try {
        const res = await fetch(`${API_URL}/books/${id}`, {
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error(
            res.status === 404
              ? 'Book not found.'
              : `Failed to load book (${res.status})`,
          );
        }
        const data = await res.json();
        setBook(data.data || data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Error loading book details.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchBook();
    return () => controller.abort();
  }, [id]);

  if (loading) {
    return <p>Loading book details...</p>;
  }

  if (error) {
    return (
      <div>
        <p role="alert">{error}</p>
        <Link to="/">Back to Catalog</Link>
      </div>
    );
  }

  if (!book) {
    return (
      <div>
        <p>Book not found.</p>
        <Link to="/">Back to Catalog</Link>
      </div>
    );
  }

  return (
    <main>
      <Link to="/">Back to Catalog</Link>
      {book.coverImage && <img src={book.coverImage} alt={book.title} />}
      <h1>{book.title}</h1>
      <p><strong>Author:</strong> {book.author}</p>
      {book.genre?.name && <p><strong>Genre:</strong> {book.genre.name}</p>}
      {book.isbn && <p><strong>ISBN:</strong> {book.isbn}</p>}
      {book.totalCopies !== undefined && <p><strong>Total Copies:</strong> {book.totalCopies}</p>}
      {book.description && <p>{book.description}</p>}
    </main>
  );
}
