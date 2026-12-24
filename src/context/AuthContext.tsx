import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  auth,
  db,
  getLocalSessionUser,
  clearLocalSessionStorage,
  FallbackUser,
  logout as firebaseLogout,
} from '../firebase';

export type AuthUser = (User & { isFallback?: boolean }) | (FallbackUser & Partial<User>);

interface ShareholderAccessInfo {
  shareholderId: string;
  email: string;
  name?: string;
  active: boolean;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  isAdmin: boolean;
  isPlatformOwner: boolean;
  isShareholder: boolean;
  shareholderAccess: ShareholderAccessInfo | null;
  logout: () => Promise<void>;
  isGcpIdentityToolkitBlocked: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  isAdmin: false,
  isPlatformOwner: false,
  isShareholder: false,
  shareholderAccess: null,
  logout: async () => {},
  isGcpIdentityToolkitBlocked: false,
});

export const useAuth = () => useContext(AuthContext);

const PLATFORM_OWNER_EMAIL = 'jopocmg9399@gmail.com';

const resolveNormalizedUserEmail = (nextUser: AuthUser | null): string => {
  if (!nextUser) return '';
  const directEmail = typeof nextUser.email === 'string' ? nextUser.email : '';
  const providerEmail = Array.isArray(nextUser.providerData)
    ? nextUser.providerData.find((p) => typeof p?.email === 'string' && p.email.trim())?.email || ''
    : '';
  return (directEmail || providerEmail).toLowerCase().trim();
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(() => getLocalSessionUser() as AuthUser | null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [isPlatformOwner, setIsPlatformOwner] = useState<boolean>(false);
  const [isShareholder, setIsShareholder] = useState<boolean>(false);
  const [shareholderAccess, setShareholderAccess] = useState<ShareholderAccessInfo | null>(null);
  const [isGcpIdentityToolkitBlocked, setIsGcpIdentityToolkitBlocked] = useState(false);

  const checkShareholderAccess = async (normalizedEmail: string, isOwner: boolean, isFallback: boolean) => {
    if (!normalizedEmail || isFallback) {
      setIsShareholder(false);
      setShareholderAccess(null);
      return;
    }
    try {
      const snap = await getDoc(doc(db, 'shareholder_access', normalizedEmail));
      if (snap.exists()) {
        const d = snap.data() as any;
        if (d?.active === true && d?.shareholderId) {
          setIsShareholder(true);
          setShareholderAccess({
            shareholderId: String(d.shareholderId),
            email: normalizedEmail,
            name: d.name ? String(d.name) : undefined,
            active: true,
          });
          return;
        }
      }
      setIsShareholder(isOwner ? false : false);
      setShareholderAccess(null);
    } catch {
      setIsShareholder(false);
      setShareholderAccess(null);
    }
  };

  const applyUserSession = (nextUser: AuthUser | null) => {
    setUser(nextUser);
    if (nextUser) {
      const isFallback = Boolean((nextUser as FallbackUser).isFallback);
      const normalizedEmail = resolveNormalizedUserEmail(nextUser);
      const isEmailVerified = (nextUser as User).emailVerified !== false;
      const isOwner = !isFallback && isEmailVerified && normalizedEmail === PLATFORM_OWNER_EMAIL;
      setIsPlatformOwner(isOwner);
      setIsAdmin(isOwner);
      setIsGcpIdentityToolkitBlocked(isFallback);
      if (!isFallback && isEmailVerified && normalizedEmail) {
        void checkShareholderAccess(normalizedEmail, isOwner, isFallback);
      } else {
        setIsShareholder(false);
        setShareholderAccess(null);
      }
    } else {
      setIsPlatformOwner(false);
      setIsAdmin(false);
      setIsShareholder(false);
      setShareholderAccess(null);
    }
  };

  useEffect(() => {
    const initialLocal = getLocalSessionUser();
    if (initialLocal) {
      applyUserSession(initialLocal as AuthUser);
      setLoading(false);
    }

    const handleLocalSessionChange = (e: Event) => {
      const customEvent = e as CustomEvent<AuthUser | null>;
      const newUser = customEvent.detail ?? null;
      if (newUser) {
        applyUserSession(newUser);
      } else {
        applyUserSession(auth.currentUser ? (auth.currentUser as AuthUser) : null);
      }
    };
    window.addEventListener('pati_auth_changed', handleLocalSessionChange);

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        clearLocalSessionStorage();
        applyUserSession(firebaseUser);
      } else {
        const currentLocal = getLocalSessionUser();
        applyUserSession(currentLocal ? (currentLocal as AuthUser) : null);
      }
      setLoading(false);
    });

    return () => {
      window.removeEventListener('pati_auth_changed', handleLocalSessionChange);
      unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    await firebaseLogout();
    applyUserSession(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAdmin,
        isPlatformOwner,
        isShareholder,
        shareholderAccess,
        logout: handleLogout,
        isGcpIdentityToolkitBlocked,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
