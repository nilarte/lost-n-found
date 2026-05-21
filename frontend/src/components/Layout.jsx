import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link to="/" className="text-xl font-bold text-indigo-600">Lost & Found</Link>
          <div className="flex items-center gap-4 text-sm">
            {user ? (
              <>
                <Link to="/post" className="bg-indigo-600 text-white px-3 py-1.5 rounded-md hover:bg-indigo-700 font-medium">
                  + Post Item
                </Link>
                <Link to="/my-items" className="text-gray-600 hover:text-gray-900">My Items</Link>
                <Link to="/my-claims" className="text-gray-600 hover:text-gray-900">My Claims</Link>
                <span className="text-gray-400">|</span>
                <span className="text-gray-700 font-medium">{user.name}</span>
                <button onClick={handleLogout} className="text-gray-500 hover:text-gray-800">
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-gray-600 hover:text-gray-900">Sign in</Link>
                <Link to="/register" className="bg-indigo-600 text-white px-3 py-1.5 rounded-md hover:bg-indigo-700 font-medium">
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
      <main className="max-w-5xl mx-auto px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
