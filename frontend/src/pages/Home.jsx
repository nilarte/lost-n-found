import { useState, useEffect, useCallback } from 'react';
import api from '../services/api.js';
import ItemCard from '../components/ItemCard.jsx';

const CATEGORIES = ['Electronics', 'Clothing', 'Accessories', 'Documents', 'Keys', 'Bags', 'Other'];

export default function Home() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ type: '', category: '', q: '' });
  const [input, setInput] = useState('');

  const limit = 20;

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit, ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v)) };
      const { data } = await api.get('/items', { params });
      setItems(data.items);
      setTotal(data.total);
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  function handleSearch(e) {
    e.preventDefault();
    setFilters((f) => ({ ...f, q: input }));
    setPage(1);
  }

  function setFilter(key, value) {
    setFilters((f) => ({ ...f, [key]: f[key] === value ? '' : value }));
    setPage(1);
  }

  const pages = Math.ceil(total / limit);

  return (
    <div>
      {/* Search bar */}
      <form onSubmit={handleSearch} className="flex gap-2 mb-4">
        <input
          type="text"
          placeholder="Search items by title, description, location…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1 rounded-lg border-gray-300 shadow-sm text-sm"
        />
        <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700">
          Search
        </button>
      </form>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-6">
        {['LOST', 'FOUND'].map((t) => (
          <button
            key={t}
            onClick={() => setFilter('type', t)}
            className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
              filters.type === t
                ? t === 'LOST' ? 'bg-red-600 text-white border-red-600' : 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-gray-600 border-gray-300 hover:border-gray-400'
            }`}
          >
            {t}
          </button>
        ))}
        <span className="text-gray-300">|</span>
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setFilter('category', c)}
            className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
              filters.category === c
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white text-gray-600 border-gray-300 hover:border-gray-400'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Results */}
      {loading ? (
        <div className="text-center py-16 text-gray-400">Loading…</div>
      ) : items.length === 0 ? (
        <div className="text-center py-16 text-gray-400">No items found. Try adjusting your filters.</div>
      ) : (
        <>
          <p className="text-sm text-gray-500 mb-3">{total} item{total !== 1 ? 's' : ''} found</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {items.map((item) => <ItemCard key={item.id} item={item} />)}
          </div>
        </>
      )}

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
            className="px-3 py-1.5 text-sm rounded border disabled:opacity-40 hover:bg-gray-100">
            Previous
          </button>
          <span className="px-3 py-1.5 text-sm text-gray-600">{page} / {pages}</span>
          <button onClick={() => setPage((p) => Math.min(pages, p + 1))} disabled={page === pages}
            className="px-3 py-1.5 text-sm rounded border disabled:opacity-40 hover:bg-gray-100">
            Next
          </button>
        </div>
      )}
    </div>
  );
}
