import { useEffect, useState } from 'react';

export default function SearchBar({
  onSearch,
  delay = 300,
  placeholder = 'Search by title or author...',
}) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch(query.trim());
    }, delay);

    return () => clearTimeout(timer);
  }, [query, delay, onSearch]);

  return (
    <input
      type="text"
      value={query}
      onChange={(e) => setQuery(e.target.value)}
      placeholder={placeholder}
      aria-label="Search books"
    />
  );
}
