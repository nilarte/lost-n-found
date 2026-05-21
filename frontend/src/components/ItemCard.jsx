import { Link } from 'react-router-dom';

const STATUS_COLOR = {
  OPEN: 'bg-green-100 text-green-700',
  CLAIMED: 'bg-yellow-100 text-yellow-700',
  RESOLVED: 'bg-gray-100 text-gray-500',
};

const TYPE_COLOR = {
  LOST: 'bg-red-100 text-red-700',
  FOUND: 'bg-blue-100 text-blue-700',
};

export default function ItemCard({ item }) {
  const thumb = item.images?.[0];

  return (
    <Link to={`/items/${item.id}`} className="group block bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
      <div className="h-40 bg-gray-100 overflow-hidden">
        {thumb ? (
          <img
            src={`/uploads/${thumb.filename}`}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300 text-4xl">📦</div>
        )}
      </div>
      <div className="p-3">
        <div className="flex items-center gap-1.5 mb-1">
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${TYPE_COLOR[item.type]}`}>
            {item.type}
          </span>
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${STATUS_COLOR[item.status]}`}>
            {item.status}
          </span>
        </div>
        <h3 className="font-semibold text-gray-900 truncate">{item.title}</h3>
        <p className="text-xs text-gray-500 mt-0.5 truncate">{item.location} · {item.category}</p>
        <p className="text-xs text-gray-400 mt-1">
          by {item.user.name} · {new Date(item.createdAt).toLocaleDateString()}
        </p>
      </div>
    </Link>
  );
}
