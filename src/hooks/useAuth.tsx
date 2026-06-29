'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/services/dbService';

export interface UserPreferences {
  budget_range: [number, number]; // [min, max]
  preferred_weather: 'warm' | 'cool' | 'any';
  beach_vs_mountains: number; // 0-100 (0: beach, 100: mountains)
  luxury_level: number; // 1-5
  hotel_style: 'boutique' | 'luxury' | 'budget' | 'hostel' | 'resort';
  favorite_airlines: string[];
  favorite_hotel_chains: string[];
  interests: {
    coffee: boolean;
    hiking: boolean;
    museums: boolean;
    foodie: boolean;
    nightlife: boolean;
    family_travel: boolean;
    couples_travel: boolean;
    solo_travel: boolean;
  };
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  avatar_url?: string;
  preferences: UserPreferences;
  travel_personality: string;
}

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  isDemoMode: boolean;
  toggleDemoMode: () => void;
  login: (email: string, password?: string) => Promise<UserProfile>;
  signup: (email: string, password?: string, fullName?: string) => Promise<UserProfile>;
  logout: () => Promise<void>;
  updateProfile: (fullName: string, avatarUrl?: string) => Promise<UserProfile>;
  updatePreferences: (preferences: UserPreferences) => Promise<UserProfile>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const LOCAL_USERS_KEY = 'travel_connect_auth_users';
const LOCAL_SESSION_KEY = 'travel_connect_auth_session';

const client = supabase;

export const defaultPreferences: UserPreferences = {
  budget_range: [1500, 6000],
  preferred_weather: 'warm',
  beach_vs_mountains: 30, // Leans beach
  luxury_level: 3,
  hotel_style: 'boutique',
  favorite_airlines: ['Air France', 'ANA', 'Delta'],
  favorite_hotel_chains: ['Aman', 'Four Seasons', 'Trunk'],
  interests: {
    coffee: true,
    hiking: false,
    museums: true,
    foodie: true,
    nightlife: true,
    family_travel: false,
    couples_travel: true,
    solo_travel: false
  }
};

export const calculateTravelPersonality = (prefs: UserPreferences): string => {
  if (prefs.luxury_level >= 4 && prefs.beach_vs_mountains <= 40) {
    return "Luxury Beach Traveler";
  }
  if (prefs.interests.hiking && prefs.beach_vs_mountains >= 60) {
    return "Adventure Explorer";
  }
  if (prefs.interests.foodie && prefs.luxury_level >= 3) {
    return "Food & Wine Enthusiast";
  }
  if (prefs.interests.solo_travel && (prefs.hotel_style === 'hostel' || prefs.hotel_style === 'budget')) {
    return "Digital Nomad";
  }
  if (prefs.beach_vs_mountains <= 30 && prefs.hotel_style === 'resort') {
    return "Relaxation Expert";
  }
  // Default fallback
  return "Hidden Gem Hunter";
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(true); // default true for demo presentation

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('travel_connect_demo_mode');
      if (stored !== null) {
        setIsDemoMode(stored === 'true');
      }
    }
  }, []);

  const toggleDemoMode = () => {
    setIsDemoMode(prev => {
      const newVal = !prev;
      localStorage.setItem('travel_connect_demo_mode', String(newVal));
      return newVal;
    });
  };

  // Parse details from db profile response
  const formatProfile = (sessionUser: any, profileDb: any): UserProfile => {
    let prefs = defaultPreferences;
    if (profileDb?.preferences) {
      try {
        prefs = typeof profileDb.preferences === 'string'
          ? JSON.parse(profileDb.preferences)
          : profileDb.preferences;
      } catch (e) {
        console.error('Failed parsing preferences:', e);
      }
    }
    return {
      id: sessionUser.id,
      email: sessionUser.email || '',
      full_name: profileDb?.full_name || sessionUser.user_metadata?.full_name || 'Traveler',
      avatar_url: profileDb?.avatar_url || '',
      preferences: prefs,
      travel_personality: calculateTravelPersonality(prefs)
    };
  };

  useEffect(() => {
    // 1. Check live Supabase session
    if (client) {
      client.auth.getSession().then(({ data: { session } }) => {
        if (session?.user) {
          // Fetch profile
          client
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single()
            .then(({ data }) => {
              setUser(formatProfile(session.user, data));
              setLoading(false);
            });
        } else {
          setLoading(false);
        }
      });

      // Listen to auth changes
      const { data: { subscription } } = client.auth.onAuthStateChange(async (event, session) => {
        if (session?.user) {
          client
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single()
            .then(({ data }) => {
              setUser(formatProfile(session.user, data));
            });
        } else {
          setUser(null);
        }
        setLoading(false);
      });

      return () => {
        subscription.unsubscribe();
      };
    } else {
      // 2. Local Storage Mock Mode
      const storedSession = localStorage.getItem(LOCAL_SESSION_KEY);
      if (storedSession) {
        setUser(JSON.parse(storedSession));
      }
      setLoading(false);
    }
  }, []);

  const login = async (email: string, password?: string): Promise<UserProfile> => {
    setLoading(true);
    if (client) {
      try {
        const { data, error } = await client.auth.signInWithPassword({
          email,
          password: password || 'password123'
        });
        if (error) throw error;
        if (data.user) {
          const { data: profile } = await client
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();

          const loggedInUser = formatProfile(data.user, profile);
          setUser(loggedInUser);
          setLoading(false);
          return loggedInUser;
        }
      } catch (err) {
        setLoading(false);
        throw err;
      }
    }

    // Mock Login
    const usersRaw = localStorage.getItem(LOCAL_USERS_KEY);
    const users: UserProfile[] = usersRaw ? JSON.parse(usersRaw) : [];
    
    let matchedUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!matchedUser) {
      matchedUser = {
        id: crypto.randomUUID(),
        email: email.toLowerCase(),
        full_name: email.split('@')[0].toUpperCase(),
        preferences: defaultPreferences,
        travel_personality: calculateTravelPersonality(defaultPreferences)
      };
      users.push(matchedUser);
      localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
    }

    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(matchedUser));
    setUser(matchedUser);
    setLoading(false);
    return matchedUser;
  };

  const signup = async (email: string, password?: string, fullName?: string): Promise<UserProfile> => {
    setLoading(true);
    const resolvedName = fullName || email.split('@')[0].toUpperCase();

    if (client) {
      try {
        const { data, error } = await client.auth.signUp({
          email,
          password: password || 'password123',
          options: {
            data: { full_name: resolvedName }
          }
        });
        if (error) throw error;
        if (data.user) {
          const newProfile = {
            id: data.user.id,
            email: data.user.email,
            full_name: resolvedName,
            preferences: defaultPreferences,
            created_at: new Date().toISOString()
          };
          
          await client.from('profiles').insert(newProfile);

          const formatted = formatProfile(data.user, newProfile);
          setUser(formatted);
          setLoading(false);
          return formatted;
        }
      } catch (err) {
        setLoading(false);
        throw err;
      }
    }

    // Mock Signup
    const usersRaw = localStorage.getItem(LOCAL_USERS_KEY);
    const users: UserProfile[] = usersRaw ? JSON.parse(usersRaw) : [];

    const exists = users.some(u => u.email.toLowerCase() === email.toLowerCase());
    if (exists) {
      setLoading(false);
      throw new Error('User already exists');
    }

    const newUser: UserProfile = {
      id: crypto.randomUUID(),
      email: email.toLowerCase(),
      full_name: resolvedName,
      preferences: defaultPreferences,
      travel_personality: calculateTravelPersonality(defaultPreferences)
    };

    users.push(newUser);
    localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(newUser));
    setUser(newUser);
    setLoading(false);
    return newUser;
  };

  const logout = async () => {
    setLoading(true);
    if (client) {
      await client.auth.signOut();
    } else {
      localStorage.removeItem(LOCAL_SESSION_KEY);
    }
    setUser(null);
    setLoading(false);
  };

  const updateProfile = async (fullName: string, avatarUrl?: string): Promise<UserProfile> => {
    if (!user) throw new Error('Not authenticated');

    const updatedUser = {
      ...user,
      full_name: fullName,
      avatar_url: avatarUrl || user.avatar_url
    };

    if (client) {
      const { error } = await client
        .from('profiles')
        .update({
          full_name: fullName,
          avatar_url: avatarUrl
        })
        .eq('id', user.id);
      
      if (error) throw error;
    } else {
      const usersRaw = localStorage.getItem(LOCAL_USERS_KEY);
      const users: UserProfile[] = usersRaw ? JSON.parse(usersRaw) : [];
      const updatedUsers = users.map(u => u.id === user.id ? updatedUser : u);
      
      localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(updatedUsers));
      localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(updatedUser));
    }

    setUser(updatedUser);
    return updatedUser;
  };

  const updatePreferences = async (preferences: UserPreferences): Promise<UserProfile> => {
    if (!user) throw new Error('Not authenticated');

    const updatedUser: UserProfile = {
      ...user,
      preferences,
      travel_personality: calculateTravelPersonality(preferences)
    };

    if (client) {
      const { error } = await client
        .from('profiles')
        .update({
          preferences: preferences
        })
        .eq('id', user.id);
      
      if (error) throw error;
    } else {
      const usersRaw = localStorage.getItem(LOCAL_USERS_KEY);
      const users: UserProfile[] = usersRaw ? JSON.parse(usersRaw) : [];
      const updatedUsers = users.map(u => u.id === user.id ? updatedUser : u);
      
      localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(updatedUsers));
      localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(updatedUser));
    }

    setUser(updatedUser);
    return updatedUser;
  };

  return (
    <AuthContext.Provider value={{ user, loading, isDemoMode, toggleDemoMode, login, signup, logout, updateProfile, updatePreferences }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
