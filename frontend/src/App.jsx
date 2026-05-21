import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import ItemDetail from './pages/ItemDetail.jsx';
import CreateItem from './pages/CreateItem.jsx';
import MyItems from './pages/MyItems.jsx';
import MyClaims from './pages/MyClaims.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex justify-center p-20 text-gray-500">Loading…</div>;
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/items/:id" element={<ItemDetail />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/post" element={<PrivateRoute><CreateItem /></PrivateRoute>} />
            <Route path="/my-items" element={<PrivateRoute><MyItems /></PrivateRoute>} />
            <Route path="/my-claims" element={<PrivateRoute><MyClaims /></PrivateRoute>} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
