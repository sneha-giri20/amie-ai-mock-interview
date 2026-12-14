import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';
import { Card } from '../../../components/ui';
import { useAuth } from '../../../hooks/useAuth';
import { getActiveToken } from '../../../context/AuthContext';
import { cn } from '../../../lib/utils';

/**
 * Welcome banner for the dashboard.
 */
export default function WelcomeBanner({ className }) {
  const { user, openAuthModal } = useAuth();
  let userName = user?.name || "there";
  if (!user?.name && user?.email) {
    const raw = user.email.split('@')[0];
    userName = raw.charAt(0).toUpperCase() + raw.slice(1);
  }

  const handleStartClick = (e) => {
    const token = getActiveToken();
    if (!token && !user) {
      e.preventDefault();
      openAuthModal({
        title: "Sign In to Practice",
        message: "Please log in or sign up to start your mock interview and save your answers.",
        redirectTo: '/interview/setup'
      });
    }
  };

  return (
    <Card variant="glass" className={cn('relative overflow-hidden p-6 lg:p-8', className)}>
      {/* Decorative gradient blur */}
      <div className="absolute top-0 right-0 w-72 h-72 bg-primary-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Sparkles size={16} className="text-primary-400" />
            <span className="text-xs font-semibold text-primary-400 uppercase tracking-wider">
              Interview Dashboard
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-surface-100 mb-1">
            Hello, {userName}! 👋
          </h2>
          <p className="text-surface-400 text-sm font-light">
            Ready for your next practice session? Your AI coach is standing by.
          </p>
        </div>

        <Link
          to="/interview/setup"
          onClick={handleStartClick}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full font-semibold text-sm text-white bg-primary-600 hover:bg-primary-500 shadow-glow-sm transition-all duration-200 shrink-0 hover:scale-105 active:scale-95"
        >
          Start Interview <ArrowRight size={16} />
        </Link>
      </div>
    </Card>
  );
}
