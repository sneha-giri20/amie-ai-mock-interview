import { createContext, useState, useEffect, useCallback, useMemo } from 'react';

export const AuthContext = createContext(null);

/**
 * Returns the currently active token from persistent or session storage.
 */
export const getActiveToken = () => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('amie_token') || sessionStorage.getItem('amie_token') || null;
};

/**
 * Returns the cached user object synchronously on page load.
 */
export const getActiveUser = () => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem('amie_user') || sessionStorage.getItem('amie_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

/**
 * AuthProvider — manages user authentication state, session persistence,
 * Remember Me functionality, and global authentication prompts.
 */
export function AuthProvider({ children }) {
  // Synchronously initialize user state from storage so on page reload the user is instantly authenticated!
  const [user, setUser] = useState(getActiveUser);
  const [isLoading, setIsLoading] = useState(false);
  const [authModal, setAuthModal] = useState({
    open: false,
    title: "You Are Not Logged In",
    message: "Please log in or sign up to continue. Your progress, AI mock interviews, and resume insights will be saved to your account.",
    redirectTo: "",
  });

  // Open auth prompt popup
  const openAuthModal = useCallback((options = {}) => {
    setAuthModal({
      open: true,
      title: options.title || "You Are Not Logged In",
      message: options.message || "Please log in or sign up to continue. Your progress, AI mock interviews, and resume insights will be saved to your account.",
      redirectTo: options.redirectTo || (typeof window !== 'undefined' ? window.location.pathname : ''),
    });
  }, []);

  // Close auth prompt popup
  const closeAuthModal = useCallback(() => {
    setAuthModal(prev => ({ ...prev, open: false }));
  }, []);

  // Guard helper: runs action if logged in, otherwise opens auth modal
  const requireAuth = useCallback((action, options = {}) => {
    const token = getActiveToken();
    if (token && user) {
      return action ? action() : true;
    }
    openAuthModal(options);
    return false;
  }, [user, openAuthModal]);

  // Background token verification — verifies with server without flushing session on network glitches
  useEffect(() => {
    const verifyToken = async () => {
      const token = getActiveToken();
      if (!token) return;

      try {
        const response = await fetch('/api/auth/me', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          const userData = await response.json();
          const fullUser = { ...userData, token };
          setUser(fullUser);
          if (localStorage.getItem('amie_token')) {
            localStorage.setItem('amie_user', JSON.stringify(fullUser));
          } else if (sessionStorage.getItem('amie_token')) {
            sessionStorage.setItem('amie_user', JSON.stringify(fullUser));
          }
        } else if (response.status === 401) {
          // Explicitly invalid or expired token
          console.warn('Session expired or token invalid. Clearing session.');
          localStorage.removeItem('amie_token');
          localStorage.removeItem('amie_user');
          sessionStorage.removeItem('amie_token');
          sessionStorage.removeItem('amie_user');
          setUser(null);
        }
      } catch (err) {
        // Network offline / server restarting: Keep local session active rather than logging user out!
        console.warn('Background auth verification could not connect (keeping local session active):', err.message);
      }
    };

    verifyToken();
  }, []);

  // Listen for global auth:required events (dispatched by axios or 401 handlers)
  useEffect(() => {
    const handleAuthRequired = (event) => {
      openAuthModal(event.detail || {});
    };

    window.addEventListener('auth:required', handleAuthRequired);
    return () => window.removeEventListener('auth:required', handleAuthRequired);
  }, [openAuthModal]);

  const isAuthenticated = !!user;

  const login = useCallback(async (credentials) => {
    setIsLoading(true);
    const { email, password, remember = true } = credentials;

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Invalid email or password');
      }

      const fullUser = { ...data };

      if (remember) {
        // Remember Me: Store token & user in localStorage, plus remember email for future logins
        localStorage.setItem('amie_token', data.token);
        localStorage.setItem('amie_user', JSON.stringify(fullUser));
        localStorage.setItem('amie_remembered_email', email);
        localStorage.setItem('amie_remember', 'true');
        sessionStorage.removeItem('amie_token');
        sessionStorage.removeItem('amie_user');
      } else {
        // Do not remember: remove saved email, set remember flag to false
        localStorage.removeItem('amie_remembered_email');
        localStorage.setItem('amie_remember', 'false');
        localStorage.setItem('amie_token', data.token);
        localStorage.setItem('amie_user', JSON.stringify(fullUser));
        sessionStorage.setItem('amie_token', data.token);
        sessionStorage.setItem('amie_user', JSON.stringify(fullUser));
      }

      setUser(fullUser);
      closeAuthModal();
      return fullUser;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [closeAuthModal]);

  const register = useCallback(async (userData) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      const fullUser = { ...data };
      localStorage.setItem('amie_token', data.token);
      localStorage.setItem('amie_user', JSON.stringify(fullUser));
      localStorage.setItem('amie_remembered_email', userData.email);
      localStorage.setItem('amie_remember', 'true');

      setUser(fullUser);
      closeAuthModal();
      return fullUser;
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [closeAuthModal]);

  const updateUser = useCallback((updatedFields) => {
    setUser(prev => {
      if (!prev) return prev;
      const nextUser = { ...prev, ...updatedFields };
      if (localStorage.getItem('amie_token')) {
        localStorage.setItem('amie_user', JSON.stringify(nextUser));
      } else if (sessionStorage.getItem('amie_token')) {
        sessionStorage.setItem('amie_user', JSON.stringify(nextUser));
      }
      return nextUser;
    });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('amie_token');
    localStorage.removeItem('amie_user');
    sessionStorage.removeItem('amie_token');
    sessionStorage.removeItem('amie_user');
    // Note: Do not remove amie_remembered_email so "Remember me" can pre-fill email next time
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ 
      user, 
      isAuthenticated, 
      isLoading, 
      login, 
      register, 
      logout,
      updateUser,
      authModal,
      openAuthModal,
      closeAuthModal,
      requireAuth
    }),
    [user, isAuthenticated, isLoading, login, register, logout, updateUser, authModal, openAuthModal, closeAuthModal, requireAuth]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
