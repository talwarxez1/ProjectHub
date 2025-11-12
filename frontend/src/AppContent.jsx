import { useEffect } from 'react';
import { useAuth } from './contexts/AuthContext';
import { useRouter } from './hooks/useRouter';
import Dashboard from './components/Dashboard';
import LoginForm from './components/LoginForm';

export default function AppContent() {
  const { user, loading } = useAuth();
  const { path, navigate } = useRouter();

  useEffect(() => {
    if (!loading) {
      if (path === '/') {
        navigate(user ? '/projects' : '/auth/login');
        return;
      }
    
      if (path === '/auth/login' && user) {
        navigate('/projects');
        return;
      }
      
      if ((path === '/auth/me' || path === '/projects') && !user) {
        navigate('/auth/login');
        return;
      }
    }
  }, [path, user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-600 dark:text-slate-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (path === '/auth/login') {
    return <LoginForm />;
  }

  if (path === '/auth/me' || path === '/projects') {
    if (!user) {
      return null;
    }
    return <Dashboard />;
  }

  return user ? <Dashboard /> : <LoginForm />;
}
