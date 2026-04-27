import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Layout & Pages
import ModernLayout from './components/ModernLayout';
import Login from './pages/Login';
import ModernDashboard from './pages/ModernDashboard';
import PrinterList from './pages/PrinterList';
import PrinterDetail from './pages/PrinterDetail';
import Reports from './pages/Reports';
import Analytics from './pages/Analytics';
import Maintenance from './pages/Maintenance';
import Users from './pages/Users';
import Security from './pages/Security';
import Settings from './pages/Settings';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-50 text-indigo-600">Chargement...</div>;
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      
      <Route path="/" element={
        <ProtectedRoute>
          <ModernLayout />
        </ProtectedRoute>
      }>
        <Route index element={<ModernDashboard />} />
        <Route path="printers" element={<PrinterList />} />
        <Route path="printers/:id" element={<PrinterDetail />} />
        <Route path="reports" element={<Reports />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="maintenance" element={<Maintenance />} />
        <Route path="users" element={<Users />} />
        <Route path="security" element={<Security />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster 
          position="top-right"
          toastOptions={{
            className: 'text-sm font-medium font-sans',
            duration: 4000,
            style: {
              background: '#fff',
              color: '#1e293b',
              border: '1px solid #e2e8f0',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            },
            success: {
              iconTheme: { primary: '#10b981', secondary: '#fff' },
            },
            error: {
              iconTheme: { primary: '#ef4444', secondary: '#fff' },
            },
          }} 
        />
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;