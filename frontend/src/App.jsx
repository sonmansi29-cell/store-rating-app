import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/admin/Dashboard';
import AdminUsers from './pages/admin/Users';
import AdminStores from './pages/admin/Stores';
import AddUser from './pages/admin/AddUser';
import AddStore from './pages/admin/AddStore';
import UserStores from './pages/user/Stores';
import ChangePassword from './pages/ChangePassword';
import OwnerDashboard from './pages/owner/Dashboard';
import Layout from './components/Layout';

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
};

const RoleRedirect = () => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
  if (user.role === 'user') return <Navigate to="/stores" replace />;
  if (user.role === 'store_owner') return <Navigate to="/owner/dashboard" replace />;
  return <Navigate to="/login" replace />;
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<RoleRedirect />} />
          
          {/* Admin */}
          <Route path="/admin" element={<ProtectedRoute roles={['admin']}><Layout /></ProtectedRoute>}>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="users/add" element={<AddUser />} />
            <Route path="stores" element={<AdminStores />} />
            <Route path="stores/add" element={<AddStore />} />
            <Route path="password" element={<ChangePassword />} />
          </Route>

          {/* Normal User */}
          <Route path="/" element={<ProtectedRoute roles={['user']}><Layout /></ProtectedRoute>}>
            <Route path="stores" element={<UserStores />} />
            <Route path="password" element={<ChangePassword />} />
          </Route>

          {/* Store Owner */}
          <Route path="/owner" element={<ProtectedRoute roles={['store_owner']}><Layout /></ProtectedRoute>}>
            <Route path="dashboard" element={<OwnerDashboard />} />
            <Route path="password" element={<ChangePassword />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
