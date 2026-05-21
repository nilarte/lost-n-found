import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api.js';

const CATEGORIES = ['Electronics', 'Clothing', 'Accessories', 'Documents', 'Keys', 'Bags', 'Other'];

export default function CreateItem() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ type: 'LOST', title: '', description: '', category: '', location: '' });
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  function set(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => { const next = { ...e }; delete next[key]; return next; });
  }

  function handleFiles(e) {
    const selected = Array.from(e.target.files).slice(0, 5);
    setFiles(selected);
    setPreviews(selected.map((f) => URL.createObjectURL(f)));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    files.forEach((f) => fd.append('images', f));
    try {
      const { data } = await api.post('/items', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      navigate(`/items/${data.id}`);
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      if (apiErrors) {
        const map = {};
        apiErrors.forEach((e) => { map[e.path] = e.msg; });
        setErrors(map);
      } else {
        setErrors({ _general: err.response?.data?.error || 'Failed to create item' });
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Post an Item</h1>
      <form onSubmit={handleSubmit} className="space-y-5 bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        {errors._general && (
          <p className="text-sm text-red-600 bg-red-50 rounded-lg p-3">{errors._general}</p>
        )}

        {/* Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">I am posting a…</label>
          <div className="flex gap-3">
            {['LOST', 'FOUND'].map((t) => (
              <button type="button" key={t} onClick={() => set('type', t)}
                className={`flex-1 py-2 rounded-lg border-2 text-sm font-semibold transition-colors ${
                  form.type === t
                    ? t === 'LOST' ? 'border-red-500 bg-red-50 text-red-700' : 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 text-gray-500 hover:border-gray-300'
                }`}>
                {t === 'LOST' ? 'Lost Item' : 'Found Item'}
              </button>
            ))}
          </div>
        </div>

        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
          <input type="text" value={form.title} onChange={(e) => set('title', e.target.value)}
            placeholder="e.g. Blue backpack with laptop inside"
            className={`w-full rounded-lg border-gray-300 text-sm ${errors.title ? 'border-red-400' : ''}`} />
          {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea rows={4} value={form.description} onChange={(e) => set('description', e.target.value)}
            placeholder="Describe the item in detail: colour, brand, distinguishing features…"
            className={`w-full rounded-lg border-gray-300 text-sm ${errors.description ? 'border-red-400' : ''}`} />
          {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
          <select value={form.category} onChange={(e) => set('category', e.target.value)}
            className={`w-full rounded-lg border-gray-300 text-sm ${errors.category ? 'border-red-400' : ''}`}>
            <option value="">Select a category…</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          {errors.category && <p className="text-red-500 text-xs mt-1">{errors.category}</p>}
        </div>

        {/* Location */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
          <input type="text" value={form.location} onChange={(e) => set('location', e.target.value)}
            placeholder="e.g. Building A, 3rd floor kitchen"
            className={`w-full rounded-lg border-gray-300 text-sm ${errors.location ? 'border-red-400' : ''}`} />
          {errors.location && <p className="text-red-500 text-xs mt-1">{errors.location}</p>}
        </div>

        {/* Images */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Photos (optional, up to 5)</label>
          <input type="file" accept="image/*" multiple onChange={handleFiles}
            className="block w-full text-sm text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:text-indigo-700 file:text-sm file:font-medium hover:file:bg-indigo-100" />
          {previews.length > 0 && (
            <div className="flex gap-2 mt-2 flex-wrap">
              {previews.map((p, i) => (
                <img key={i} src={p} alt="" className="w-16 h-16 object-cover rounded-lg border border-gray-200" />
              ))}
            </div>
          )}
        </div>

        <button type="submit" disabled={submitting}
          className="w-full bg-indigo-600 text-white py-2.5 rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-60">
          {submitting ? 'Posting…' : 'Post Item'}
        </button>
      </form>
    </div>
  );
}
