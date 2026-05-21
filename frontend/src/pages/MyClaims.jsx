import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api.js';

const STATUS_COLOR = { PENDING: 'text-yellow-600 bg-yellow-50', APPROVED: 'text-green-700 bg-green-50', REJECTED: 'text-red-600 bg-red-50' };

export default function MyClaims() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/claims/my').then((r) => setClaims(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-20 text-gray-400">Loading…</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Claims</h1>
      {claims.length === 0 ? (
        <div className="text-center py-16 text-gray-400">You haven't submitted any claims yet.</div>
      ) : (
        <div className="space-y-3">
          {claims.map((claim) => {
            const thumb = claim.item.images?.[0];
            return (
              <Link key={claim.id} to={`/items/${claim.item.id}`}
                className="flex gap-4 bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow">
                <div className="w-16 h-16 rounded-lg bg-gray-100 overflow-hidden shrink-0">
                  {thumb ? (
                    <img src={`/uploads/${thumb.filename}`} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-2xl text-gray-300">📦</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${STATUS_COLOR[claim.status]}`}>
                      {claim.status}
                    </span>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${claim.item.type === 'LOST' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                      {claim.item.type}
                    </span>
                  </div>
                  <p className="font-semibold text-gray-900 truncate">{claim.item.title}</p>
                  <p className="text-sm text-gray-500 truncate mt-0.5">{claim.message}</p>
                  <p className="text-xs text-gray-400 mt-1">{new Date(claim.createdAt).toLocaleDateString()}</p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
