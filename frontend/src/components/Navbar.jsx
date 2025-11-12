import { LogOut, LayoutDashboard } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import { useAuth } from '../contexts/AuthContext';
import { useRouter } from '../hooks/useRouter';

export default function Navbar() {
  const { logout, user } = useAuth();
  const { navigate } = useRouter();

  const handleLogout = () => {
    logout();
    navigate('/auth/login');
  };

  return (
    <nav className="flex items-center justify-center bg-white dark:bg-slate-800 shadow-sm shadow-gray-100/50 dark:shadow-slate-900/50 border-b border-gray-100 dark:border-slate-700">
      <div className="flex items-center justify-between w-full max-w-[95%] px-8 py-5">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center shadow-md shadow-indigo-500/20">
            <LayoutDashboard className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white tracking-tight">
            Dashboard
          </h1>
          <span className="text-sm text-gray-500 dark:text-slate-400 hidden sm:inline">
            Welcome, {user?.name || user}
          </span>
        </div>
        <div className="flex items-center justify-center gap-8">
          <ThemeToggle />
          <button 
            onClick={handleLogout}
            className="flex items-center justify-center w-20 gap-2 h-10 rounded-xl bg-gradient-to-r from-red-500 to-red-600 text-white text-sm font-medium hover:shadow-md hover:shadow-red-500/25 hover:from-red-600 hover:to-red-700 transition-all"
          >
            <p className="w-20 h-5 align-middle" >Logout</p>
          </button>
        </div>
      </div>
    </nav>
  );
}
