"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  onAuthStateChanged,
  signOut,
  type User,
} from "firebase/auth";
import {
  createAuthFailure,
  logSafeAuthError,
  type AuthFailure,
} from "@/features/auth/auth-diagnostics";
import { getUserProfile } from "@/features/auth/firestore-profiles";
import type { UserProfile } from "@/features/auth/profile-types";
import {
  clearOneSignalIdentity,
  logSafeOneSignalClientError,
} from "@/features/notifications/onesignal-client";
import { getFirebaseClientAuth } from "@/lib/firebase/client";

type AuthContextValue = {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  error: AuthFailure | null;
  refreshProfile: (options?: {
    throwOnError?: boolean;
  }) => Promise<UserProfile | null>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<AuthFailure | null>(null);
  const observation = useRef(0);

  const refreshProfile = useCallback(async (options?: {
    throwOnError?: boolean;
  }) => {
    const currentUser = getFirebaseClientAuth().currentUser;
    const currentObservation = ++observation.current;
    setLoading(true);

    if (!currentUser) {
      setUser(null);
      setProfile(null);
      setLoading(false);
      return null;
    }

    setUser(currentUser);

    try {
      const nextProfile = await getUserProfile(
        currentUser.uid,
        currentUser.isAnonymous ? "patient" : undefined,
      );
      if (currentObservation === observation.current) {
        setProfile(nextProfile);
        setError(null);
      }
      return nextProfile;
    } catch (profileError) {
      const failure = createAuthFailure(profileError, "loading session");
      logSafeAuthError(failure);
      if (currentObservation === observation.current) {
        setProfile(null);
        setError(failure);
      }
      if (options?.throwOnError) {
        throw profileError;
      }
      return null;
    } finally {
      if (currentObservation === observation.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    let unsubscribe = () => {};

    try {
      const auth = getFirebaseClientAuth();
      unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
        const currentObservation = ++observation.current;
        setLoading(true);
        setUser(nextUser);
        setError(null);

        if (!nextUser) {
          setProfile(null);
          setLoading(false);
          return;
        }

        try {
          const nextProfile = await getUserProfile(
            nextUser.uid,
            nextUser.isAnonymous ? "patient" : undefined,
          );
          if (currentObservation === observation.current) {
            setProfile(nextProfile);
          }
        } catch (profileError) {
          const failure = createAuthFailure(profileError, "loading session");
          logSafeAuthError(failure);
          if (currentObservation === observation.current) {
            setProfile(null);
            setError(failure);
          }
        } finally {
          if (currentObservation === observation.current) {
            setLoading(false);
          }
        }
      });
    } catch (initializationError) {
      const failure = createAuthFailure(initializationError, "initializing");
      logSafeAuthError(failure);
      queueMicrotask(() => {
        setError(failure);
        setLoading(false);
      });
    }

    return () => {
      observation.current += 1;
      unsubscribe();
    };
  }, []);

  const logout = useCallback(async () => {
    try {
      await clearOneSignalIdentity();
    } catch (oneSignalError) {
      logSafeOneSignalClientError("logging out identity", oneSignalError);
    }
    await signOut(getFirebaseClientAuth());
    setProfile(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      profile,
      loading,
      error,
      refreshProfile,
      logout,
    }),
    [error, loading, logout, profile, refreshProfile, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
}
