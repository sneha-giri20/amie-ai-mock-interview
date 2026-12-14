import { useAuth } from '../../hooks/useAuth';
import AuthRequiredModal from './AuthRequiredModal';

/**
 * Global authentication modal connected to AuthContext.
 * Renders inside BrowserRouter to seamlessly handle router navigation.
 */
export default function GlobalAuthModal() {
  const { authModal, closeAuthModal } = useAuth();

  if (!authModal) return null;

  return (
    <AuthRequiredModal
      open={authModal.open}
      onClose={closeAuthModal}
      title={authModal.title}
      message={authModal.message}
      redirectTo={authModal.redirectTo}
    />
  );
}

