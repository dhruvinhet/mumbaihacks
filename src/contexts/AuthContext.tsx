import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import type { User } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { getUserProfile, type UserProfile } from '../lib/api';

// Dev mode user type
interface DevUser {
  uid: string;
  email: string;
  displayName: string;
}

interface AuthContextType {
  user: User | DevUser | null;
  profile: UserProfile | null;
  loading: boolean;
  isDevMode: boolean;
  refreshProfile: () => Promise<void>;
  devLogin: (user: { name: string; email: string; role: string }) => void;
  devLogout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
  isDevMode: false,
  refreshProfile: async () => {},
  devLogin: () => {},
  devLogout: () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | DevUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDevMode, setIsDevMode] = useState(false);

  const refreshProfile = async () => {
    if (user && !isDevMode) {
      const userProfile = await getUserProfile();
      setProfile(userProfile);
    }
  };

  // Dev mode login - bypasses Firebase auth
  const devLogin = (devUser: { name: string; email: string; role: string }) => {
    const mockUser: DevUser = {
      uid: `dev-${devUser.email.replace('@', '-').replace('.', '-')}`,
      email: devUser.email,
      displayName: devUser.name,
    };
    
    const mockProfile: UserProfile = {
      uid: mockUser.uid,
      email: devUser.email,
      displayName: devUser.name,
      phone: '+919876543210',
      businessName: `${devUser.name}'s Business`,
      sector: devUser.role,
      onboardingComplete: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    setUser(mockUser);
    setProfile(mockProfile);
    setIsDevMode(true);
    setLoading(false);
    
    // Store in localStorage for persistence
    localStorage.setItem('devUser', JSON.stringify({ user: mockUser, profile: mockProfile }));
  };

  const devLogout = () => {
    setUser(null);
    setProfile(null);
    setIsDevMode(false);
    localStorage.removeItem('devUser');
  };

  useEffect(() => {
    // Check for dev mode session
    const storedDevUser = localStorage.getItem('devUser');
    if (storedDevUser) {
      try {
        const { user: devUser, profile: devProfile } = JSON.parse(storedDevUser);
        setUser(devUser);
        setProfile(devProfile);
        setIsDevMode(true);
        setLoading(false);
        return;
      } catch (e) {
        localStorage.removeItem('devUser');
      }
    }

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      
      if (currentUser) {
        try {
          const userProfile = await getUserProfile();
          setProfile(userProfile);
        } catch (error) {
          console.error('Error fetching user profile:', error);
          setProfile(null);
        }
      } else {
        setProfile(null);
      }
      
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    user,
    profile,
    loading,
    isDevMode,
    refreshProfile,
    devLogin,
    devLogout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
