import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

const STATUS_COLOR = { OPEN: 'text-green-600', CLAIMED: 'text-yellow-600', RESOLVED: 'text-gray-500' };
const CLAIM_COLOR = { PENDING: 'text-yellow-600', APPROVED: 'text-green-600', REJECTED: 'text-red-500' };

export default function ItemDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [claimMsg, setClaimMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [activeImg, setActiveImg] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/items/${id}`)
      .then((r) => setItem(r.data))
      .finally(() => setLoading(false));
  }, [id]);

  async function submitClaim(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.post(`/claims/items/${id}`, { message: claimMsg });
      const { data } = await api.get(`/items/${id}`);
      setItem(data);
      setClaimMsg('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit claim');
    } finally {
      setSubmitting(false);
    }
  }

  async function updateClaim(claimId, status) {
    await api.put(`/claims/${claimId}`, { status });
    const { data } = await api.get(`/items/${id}`);
    setItem(data);
  }

  async function deleteItem() {
    if (!confirm('Delete this item?')) return;
    await api.delete(`/items/${id}`);
    navigate('/my-items');
  }

  async function markResolved() {
    await api.put(`/items/${id}`, { status: 'RESOLVED' });
    const { data } = await api.get(`/items/${id}`);
    setItem(data);
  }

  if (loading) return <div className="text-center py-20 text-gray-400">Loading…</div>;
  if (!item) return <div className="text-center py-20 text-gray-400">Item not found.</div>;

  const isOwner = user?.id === item.user.id;
  const myExistingClaim = item.claims?.find((c) => c.claimant.id === user?.id);

  return (
    <div className="max-w-2xl mx-auto">
      {/* Images */}
      {item.images.length > 0 && (
        <div className="mb-6">
          <div className="rounded-xl overflow-hidden bg-gray-100 h-72">
            <img src={`/uploads/${item.images[activeImg].filename}`} alt={item.title}
              className="w-full h-full object-contain" />
          </div>
          {item.images.length > 1 && (
            <div className="flex gap-2 mt-2">
              {item.images.map((img, i) => (
                <button key={img.id} onClick={() => setActiveImg(i)}
                  className={`w-14 h-14 rounded-lg overflow-hidden border-2 ${i === activeImg ? 'border-indigo-500' : 'border-transparent'}`}>
                  <img src={`/uploads/${img.filename}`} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${item.type === 'LOST' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
              {item.type}
            </span>
            <span className={`text-sm font-semibold ${STATUS_COLOR[item.status]}`}>{item.status}</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">{item.title}</h1>
          <p className="text-sm text-gray-500 mt-0.5">{item.location} · {item.category}</p>
          <p className="text-xs text-gray-400 mt-0.5">
            Posted by {item.user.name} on {new Date(item.createdAt).toLocaleDateString()}
          </p>
        </div>
        {isOwner && (
          <div className="flex gap-2 shrink-0">
            {item.status === 'CLAIMED' && (
              <button onClick={markResolved}
                className="text-xs px-3 py-1.5 rounded-lg bg-green-600 text-white hover:bg-green-700">
                Mark Resolved
              </button>
            )}
            <button onClick={deleteItem}
              className="text-xs px-3 py-1.5 rounded-lg bg-red-50 text-red-600 border border-red-200 hover:bg-red-100">
              Delete
            </button>
          </div>
        )}
      </div>

      <p className="text-gray-700 mb-6 leading-relaxed">{item.description}</p>

      {/* Claim form */}
      {user && !isOwner && item.status === 'OPEN' && (
        <div className="bg-indigo-50 rounded-xl p-4 mb-6">
          {myExistingClaim ? (
            <div>
              <p className="font-semibold text-gray-800 mb-1">Your claim</p>
              <p className="text-sm text-gray-600 mb-1">"{myExistingClaim.message}"</p>
              <p className={`text-sm font-semibold ${CLAIM_COLOR[myExistingClaim.status]}`}>
                Status: {myExistingClaim.status}
              </p>
            </div>
          ) : (
            <form onSubmit={submitClaim}>
              <label className="block font-semibold text-gray-800 mb-2">Submit a claim</label>
              <textarea
                rows={3}
                value={claimMsg}
                onChange={(e) => setClaimMsg(e.target.value)}
                placeholder="Describe why this item belongs to you, or how you found it…"
                className="w-full rounded-lg border-gray-300 text-sm mb-2"
                required
                minLength={10}
              />
              {error && <p className="text-red-500 text-sm mb-2">{error}</p>}
              <button type="submit" disabled={submitting}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 disabled:opacity-60">
                {submitting ? 'Submitting…' : 'Submit Claim'}
              </button>
            </form>
          )}
        </div>
      )}

      {!user && item.status === 'OPEN' && (
        <div className="bg-gray-100 rounded-xl p-4 mb-6 text-sm text-gray-600">
          <a href="/login" className="text-indigo-600 font-medium">Sign in</a> to submit a claim.
        </div>
      )}

      {/* Claims list (owner only) */}
      {isOwner && item.claims.length > 0 && (
        <div>
          <h2 className="font-semibold text-gray-800 mb-3">Claims ({item.claims.length})</h2>
          <div className="space-y-3">
            {item.claims.map((claim) => (
              <div key={claim.id} className="bg-white rounded-xl border border-gray-200 p-4">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-gray-900">{claim.claimant.name}</span>
                  <span className={`text-xs font-semibold ${CLAIM_COLOR[claim.status]}`}>{claim.status}</span>
                </div>
                <p className="text-sm text-gray-600 mb-2">{claim.message}</p>
                <p className="text-xs text-gray-400 mb-2">{claim.claimant.email}</p>
                {claim.status === 'PENDING' && item.status === 'OPEN' && (
                  <div className="flex gap-2">
                    <button onClick={() => updateClaim(claim.id, 'APPROVED')}
                      className="text-xs px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700">
                      Approve
                    </button>
                    <button onClick={() => updateClaim(claim.id, 'REJECTED')}
                      className="text-xs px-3 py-1.5 bg-red-50 text-red-600 border border-red-200 rounded-lg hover:bg-red-100">
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
