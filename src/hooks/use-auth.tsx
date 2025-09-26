'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { ScaleIcon } from '@/components/icons';

interface AuthContextType {
  user: User | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({ user: null, loading: true });

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};

export const withPublic = <P extends object>(Component: React.ComponentType<P>) => {
  return function WithPublic(props: P) {
    const { user, loading } = useAuth();
    const router = useRouter();
    const searchParams = useSearchParams();
    const redirect = searchParams.get('redirect');

    useEffect(() => {
      if (!loading && user) {
        router.push(redirect || '/dashboard');
      }
    }, [user, loading, router, redirect]);

    if (loading || user) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-background">
          <ScaleIcon className="w-16 h-16 text-primary animate-pulse" />
          <p className="text-muted-foreground mt-4">Loading...</p>
        </div>
      )
    }

    return <Component {...props} />;
  };
};

export const withProtected = <P extends object>(Component: React.ComponentType<P>) => {
  return function WithProtected(props: P) {
    const { user, loading } = useAuth();
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
      if (!loading && !user) {
        router.push(`/login?redirect=${pathname}`);
      }
    }, [user, loading, router, pathname]);

    if (loading || !user) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-background">
          <ScaleIcon className="w-16 h-16 text-primary animate-pulse" />
          <p className="text-muted-foreground mt-4">Loading...</p>
        </div>
      );
    }

    return <Component {...props} />;
  };
};
