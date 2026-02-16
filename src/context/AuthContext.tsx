import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type FC, type ReactNode } from 'react';
import * as Sentry from '@sentry/react';
import { getFirebase, isFirebaseEnabled } from '../firebase';

export type AuthStatus = 'disabled' | 'loading' | 'anonymous' | 'authenticated';

interface AuthContextValue {
  user: User | null;
  status: AuthStatus;
  isEnabled: boolean;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>('loading');
  const isEnabled = isFirebaseEnabled();

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    const init = async () => {
      if (!isEnabled) {
        setStatus('disabled');
        return;
      }

      const firebase = await getFirebase();
      if (!firebase) {
        setStatus('disabled');
        return;
      }

      unsubscribe = onAuthStateChanged(firebase.auth, (nextUser) => {
        setUser(nextUser);
        setStatus(nextUser ? 'authenticated' : 'anonymous');
        Sentry.setUser(
          nextUser
            ? { id: nextUser.uid, email: nextUser.email || undefined }
            : null,
        );
      });
    };

    init();

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [isEnabled]);

  const signIn = useCallback(async () => {
    if (!isEnabled) return;
    const firebase = await getFirebase();
    if (!firebase) return;
    await signInWithPopup(firebase.auth, firebase.googleProvider);
  }, [isEnabled]);

  const signOutUser = useCallback(async () => {
    if (!isEnabled) return;
    const firebase = await getFirebase();
    if (!firebase) return;
    await signOut(firebase.auth);
  }, [isEnabled]);

  const value = useMemo(
    () => ({
      user,
      status,
      isEnabled,
      signIn,
      signOut: signOutUser,
    }),
    [user, status, isEnabled, signIn, signOutUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) {
    return {
      user: null,
      status: 'disabled',
      isEnabled: false,
      signIn: async () => undefined,
      signOut: async () => undefined,
    };
  }
  return context;
};
