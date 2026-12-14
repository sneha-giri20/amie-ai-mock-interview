import { useNavigate, useLocation } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { Avatar } from '../ui';
import { useAuth } from '../../hooks/useAuth';
import { cn } from '../../lib/utils';

/**
 * Topbar user profile shortcut and logout action.
 * Clicking the user icon/name takes the user directly to their profile settings.
 */
export default function UserMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isProfileActive = location.pathname === '/profile';

  return (
    <div className="flex items-center gap-1.5 sm:gap-2">
      <button
        type="button"
        onClick={() => navigate('/profile')}
        className={cn(
          "flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl transition-default group border",
          isProfileActive
            ? "bg-primary-500/15 border-primary-500/30 text-primary-300"
            : "border-transparent hover:bg-surface-800/80 text-surface-200"
        )}
        title="View Profile Settings"
      >
        <Avatar
          src={user?.avatar}
          name={user?.name || user?.email || 'User'}
          size="sm"
          online
        />
        <span className="text-sm font-medium transition-colors hidden lg:block group-hover:text-primary-300">
          {user?.name || (user?.email ? user.email.split('@')[0] : 'User')}
        </span>
      </button>

      <button
        type="button"
        onClick={() => {
          logout();
          navigate('/login');
        }}
        className="p-2 rounded-xl text-surface-400 hover:text-danger-400 hover:bg-surface-800/80 transition-default"
        title="Log Out"
      >
        <LogOut size={16} />
      </button>
    </div>
  );
}
