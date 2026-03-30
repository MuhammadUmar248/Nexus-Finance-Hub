import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  balance: number;
  verified: boolean;
  joinedAt: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (updates: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

const MOCK_USERS: User[] = [
  {
    id: "user_001",
    name: "Alex Morgan",
    email: "alex@nexus.io",
    balance: 24850.75,
    verified: true,
    joinedAt: "2023-01-15",
  },
  {
    id: "user_002",
    name: "Jordan Lee",
    email: "jordan@nexus.io",
    balance: 8430.20,
    verified: false,
    joinedAt: "2023-06-22",
  },
];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadStoredUser();
  }, []);

  const loadStoredUser = async () => {
    try {
      const storedUser = await AsyncStorage.getItem("nexus_user");
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch {
      // ignore
    } finally {
      setIsLoading(false);
    }
  };

  const login = useCallback(async (email: string, _password: string) => {
    const found = MOCK_USERS.find(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    );
    const loggedIn = found || {
      id: `user_${Date.now()}`,
      name: email.split("@")[0]
        .split(".")
        .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
        .join(" "),
      email,
      balance: 12500.0,
      verified: true,
      joinedAt: new Date().toISOString().split("T")[0],
    };
    setUser(loggedIn);
    await AsyncStorage.setItem("nexus_user", JSON.stringify(loggedIn));
  }, []);

  const register = useCallback(
    async (name: string, email: string, _password: string) => {
      const newUser: User = {
        id: `user_${Date.now()}`,
        name,
        email,
        balance: 0,
        verified: false,
        joinedAt: new Date().toISOString().split("T")[0],
      };
      setUser(newUser);
      await AsyncStorage.setItem("nexus_user", JSON.stringify(newUser));
    },
    []
  );

  const logout = useCallback(async () => {
    setUser(null);
    await AsyncStorage.removeItem("nexus_user");
  }, []);

  const updateUser = useCallback((updates: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return null;
      const updated = { ...prev, ...updates };
      AsyncStorage.setItem("nexus_user", JSON.stringify(updated));
      return updated;
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
