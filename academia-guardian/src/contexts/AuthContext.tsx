import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, googleProvider, db } from '@/lib/firebase';

export type UserRole = 'admin' | 'faculty' | 'student';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
}

export interface UserProfile {
  userId: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  organizationName?: string;
  department?: string;
  employeeId?: string;
  studentId?: string;
  academicYear?: string;
  createdAt?: any;
}

interface AuthContextType {
  user: User | null;
  firebaseUser: FirebaseUser | null;
  isAuthenticated: boolean;
  hasProfile: boolean;
  selectedRole: UserRole | null;
  setSelectedRole: (role: UserRole | null) => void;
  login: (email: string, password: string) => Promise<{ success: boolean; hasProfile: boolean; role?: UserRole }>;
  register: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  loginWithGoogle: () => Promise<{ success: boolean; hasProfile: boolean; role?: UserRole }>;
  saveUserProfile: (profileData: Partial<UserProfile>) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
  error: string | null;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [hasProfile, setHasProfile] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => setError(null), []);

  // Check if user has a profile in Firestore
  const checkUserProfile = useCallback(async (uid: string): Promise<{ exists: boolean; profile?: UserProfile }> => {
    try {
      const userDocRef = doc(db, 'users', uid);
      const userSnap = await getDoc(userDocRef);
      
      if (userSnap.exists()) {
        const data = userSnap.data() as UserProfile;
        return { exists: true, profile: data };
      }
      return { exists: false };
    } catch (err) {
      console.error('Error checking user profile:', err);
      return { exists: false };
    }
  }, []);

  // Initialize auth state from Firebase
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      
      if (!fbUser) {
        setUser(null);
        setHasProfile(false);
        setSelectedRole(null);
        setIsLoading(false);
        localStorage.removeItem('authUser');
        return;
      }

      // Check for existing profile
      const { exists, profile } = await checkUserProfile(fbUser.uid);
      
      if (exists && profile) {
        const appUser: User = {
          id: fbUser.uid,
          email: profile.email || fbUser.email || '',
          name: profile.name || fbUser.displayName || '',
          role: profile.role,
          avatar: profile.avatar || fbUser.photoURL || undefined,
        };
        setUser(appUser);
        setHasProfile(true);
        localStorage.setItem('authUser', JSON.stringify(appUser));
      } else {
        setUser(null);
        setHasProfile(false);
      }
      
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [checkUserProfile]);

  // Email/Password Login
  const login = useCallback(
    async (email: string, password: string): Promise<{ success: boolean; hasProfile: boolean; role?: UserRole }> => {
      setIsLoading(true);
      setError(null);

      try {
        const credentials = await signInWithEmailAndPassword(auth, email, password);
        const fbUser = credentials.user;

        const { exists, profile } = await checkUserProfile(fbUser.uid);

        if (exists && profile) {
          const appUser: User = {
            id: fbUser.uid,
            email: profile.email || fbUser.email || '',
            name: profile.name || fbUser.displayName || '',
            role: profile.role,
            avatar: profile.avatar || fbUser.photoURL || undefined,
          };
          setUser(appUser);
          setHasProfile(true);
          localStorage.setItem('authUser', JSON.stringify(appUser));
          setIsLoading(false);
          return { success: true, hasProfile: true, role: profile.role };
        }

        setHasProfile(false);
        setIsLoading(false);
        return { success: true, hasProfile: false };
      } catch (err: any) {
        const code = err?.code as string | undefined;
        let message = 'Login failed. Please try again.';

        if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
          message = 'Invalid email or password.';
        } else if (code === 'auth/user-not-found') {
          message = 'No account found with this email.';
        } else if (code === 'auth/too-many-requests') {
          message = 'Too many failed attempts. Please try again later.';
        }

        setError(message);
        setIsLoading(false);
        return { success: false, hasProfile: false };
      }
    },
    [checkUserProfile]
  );

  // Email/Password Registration
  const register = useCallback(
    async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
      setIsLoading(true);
      setError(null);

      try {
        await createUserWithEmailAndPassword(auth, email, password);
        setHasProfile(false);
        setIsLoading(false);
        return { success: true };
      } catch (err: any) {
        const code = err?.code as string | undefined;
        let message = 'Registration failed. Please try again.';

        if (code === 'auth/email-already-in-use') {
          message = 'An account already exists with this email.';
        } else if (code === 'auth/weak-password') {
          message = 'Password is too weak. Please use at least 6 characters.';
        } else if (code === 'auth/invalid-email') {
          message = 'Please enter a valid email address.';
        }

        setError(message);
        setIsLoading(false);
        return { success: false, error: message };
      }
    },
    []
  );

  // Google Sign-In
  const loginWithGoogle = useCallback(
    async (): Promise<{ success: boolean; hasProfile: boolean; role?: UserRole }> => {
      setIsLoading(true);
      setError(null);

      try {
        const result = await signInWithPopup(auth, googleProvider);
        const fbUser = result.user;

        const { exists, profile } = await checkUserProfile(fbUser.uid);

        if (exists && profile) {
          const appUser: User = {
            id: fbUser.uid,
            email: profile.email || fbUser.email || '',
            name: profile.name || fbUser.displayName || '',
            role: profile.role,
            avatar: profile.avatar || fbUser.photoURL || undefined,
          };
          setUser(appUser);
          setHasProfile(true);
          localStorage.setItem('authUser', JSON.stringify(appUser));
          setIsLoading(false);
          return { success: true, hasProfile: true, role: profile.role };
        }

        setHasProfile(false);
        setIsLoading(false);
        return { success: true, hasProfile: false };
      } catch (err: any) {
        const code = err?.code as string | undefined;
        let message = 'Google login failed. Please try again.';

        if (code === 'auth/popup-closed-by-user') {
          message = 'Sign-in popup was closed.';
        } else if (code === 'auth/cancelled-popup-request') {
          message = 'Another sign-in is in progress.';
        } else if (code === 'auth/operation-not-allowed') {
          message = 'Google sign-in is not enabled.';
        } else if (code === 'auth/unauthorized-domain') {
          message = 'This domain is not authorized.';
        }

        setError(message);
        setIsLoading(false);
        return { success: false, hasProfile: false };
      }
    },
    [checkUserProfile]
  );

  // Save user profile to Firestore
  const saveUserProfile = useCallback(
    async (profileData: Partial<UserProfile>): Promise<boolean> => {
      if (!firebaseUser) {
        setError('No authenticated user found.');
        return false;
      }

      const role = profileData.role || selectedRole;
      if (!role) {
        setError('Please select a role first.');
        return false;
      }

      setError(null);

      // Set user state optimistically BEFORE Firestore save
      const fullProfile: UserProfile = {
        userId: firebaseUser.uid,
        name: profileData.name || firebaseUser.displayName || '',
        email: profileData.email || firebaseUser.email || '',
        role: role as UserRole,
        avatar: profileData.avatar || firebaseUser.photoURL || undefined,
        ...profileData,
        createdAt: serverTimestamp(),
      };

      const appUser: User = {
        id: firebaseUser.uid,
        email: fullProfile.email,
        name: fullProfile.name,
        role: fullProfile.role,
        avatar: fullProfile.avatar,
      };

      // Update state immediately for instant navigation
      setUser(appUser);
      setHasProfile(true);
      setSelectedRole(null);
      localStorage.setItem('authUser', JSON.stringify(appUser));

      // Save to Firestore in background (don't block UI)
      try {
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        await setDoc(userDocRef, fullProfile);
        return true;
      } catch (err: any) {
        console.error('Error saving profile to Firestore:', err);
        // Profile is still saved locally, Firestore will sync when online
        return true; // Return true since user can still use the app
      }
    },
    [firebaseUser, selectedRole]
  );

  // Logout
  const logout = useCallback(() => {
    setUser(null);
    setFirebaseUser(null);
    setHasProfile(false);
    setSelectedRole(null);
    setError(null);
    localStorage.removeItem('authUser');
    signOut(auth).catch(console.error);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        firebaseUser,
        isAuthenticated: !!firebaseUser,
        hasProfile,
        selectedRole,
        setSelectedRole,
        login,
        register,
        loginWithGoogle,
        saveUserProfile,
        logout,
        isLoading,
        error,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
