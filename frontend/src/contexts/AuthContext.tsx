import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '../services/supabaseClient';

interface AuthContextType {
  session: Session | null;
  user: User | null;
  role: string | null;
  isLoading: boolean;
  isGuest: boolean;
  signOut: () => Promise<void>;
  continueAsGuest: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGuest, setIsGuest] = useState(() => {
    return localStorage.getItem('isGuest') === 'true';
  });

  useEffect(() => {
    let mounted = true;

    // Safety timeout to prevent infinite loading
    const timer = setTimeout(() => {
      if (mounted) {
        setIsLoading(current => {
          if (current) {
            // If we're timed out but signed in, ensure we at least have a default role
            setRole(prev => prev || 'user');
            return false;
          }
          return current;
        });
      }
    }, 10000); // Increased to 10s safety margin

    // Get initial session
    supabase.auth.getSession()
      .then(async ({ data: { session } }) => {
        if (!mounted) return;
        
        setSession(session);
        setUser(session?.user ?? null);
        
        if (session?.user) {
          // If logged in, clear guest mode
          setIsGuest(false);
          localStorage.removeItem('isGuest');
          const trustedRole = session.user.app_metadata?.role;
          setRole(typeof trustedRole === 'string' ? trustedRole : 'user');
          setIsLoading(false);
        } else {
          setRole(null);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (mounted) setIsLoading(false);
      })
      .finally(() => {
        if (mounted) clearTimeout(timer);
      });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;

      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        // If logged in, clear guest mode
        setIsGuest(false);
        localStorage.removeItem('isGuest');

        // Authorization roles come only from server-managed Supabase app_metadata.
        const trustedRole = session.user.app_metadata?.role;
        setRole(typeof trustedRole === 'string' ? trustedRole : 'user');
        setIsLoading(false);
      } else {
        setRole(null);
        setIsLoading(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
      clearTimeout(timer);
    };
  }, []);

  const signOut = async () => {
    setIsGuest(false);
    localStorage.removeItem('isGuest');
    await supabase.auth.signOut();
  };

  const continueAsGuest = () => {
    setIsGuest(true);
    localStorage.setItem('isGuest', 'true');
    setRole('guest');
  };

  return (
    <AuthContext.Provider value={{ session, user, role, isLoading, isGuest, signOut, continueAsGuest }}>
      {children}
    </AuthContext.Provider>
  );
};

// The hook lives alongside its provider by design; splitting it would touch every consumer.
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
