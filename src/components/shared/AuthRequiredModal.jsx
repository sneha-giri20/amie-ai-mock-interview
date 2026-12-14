import { useNavigate } from 'react-router-dom';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { Lock, LogIn, UserPlus } from 'lucide-react';

/**
 * Authentication Required Modal.
 * Prompts user to Log In or Sign Up when attempting actions that require an account.
 */
export default function AuthRequiredModal({ 
  open, 
  onClose, 
  title = "You Are Not Logged In",
  message = "Please log in or sign up to continue. Your progress, AI mock interviews, and resume insights will be saved to your account.",
  redirectTo = "" 
}) {
  const navigate = useNavigate();

  const handleLogin = () => {
    onClose?.();
    navigate(redirectTo ? `/login?redirect=${encodeURIComponent(redirectTo)}` : '/login');
  };

  const handleSignup = () => {
    onClose?.();
    navigate(redirectTo ? `/register?redirect=${encodeURIComponent(redirectTo)}` : '/register');
  };

  return (
    <Modal open={open} onClose={onClose} size="sm">
      <div className="flex flex-col items-center text-center p-2">
        {/* Glow Icon */}
        <div className="w-14 h-14 rounded-2xl bg-primary-500/10 text-primary-400 border border-primary-500/20 flex items-center justify-center mb-4 shadow-glow-sm">
          <Lock size={26} />
        </div>

        {/* Title */}
        <h3 className="text-xl font-bold text-surface-100 mb-2">
          {title}
        </h3>

        {/* Description */}
        <p className="text-xs sm:text-sm text-surface-400 font-light leading-relaxed mb-6 max-w-xs">
          {message}
        </p>

        {/* Actions */}
        <div className="w-full space-y-2.5">
          <Button
            variant="accent"
            fullWidth
            onClick={handleLogin}
            icon={<LogIn size={16} />}
            className="font-semibold shadow-glow-sm"
          >
            Log In
          </Button>

          <Button
            variant="secondary"
            fullWidth
            onClick={handleSignup}
            icon={<UserPlus size={16} />}
            className="font-semibold"
          >
            Sign Up
          </Button>

          <Button
            variant="ghost"
            fullWidth
            onClick={onClose}
            className="text-surface-400 hover:text-surface-200 text-xs mt-1"
          >
            Cancel
          </Button>
        </div>
      </div>
    </Modal>
  );
}

