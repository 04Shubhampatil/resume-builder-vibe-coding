import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { USER_API_END_POINT } from "../api";

export type User = {
  name?: string;
  email: string;
  joinDate?: string;
  accountType?: string;
  avatar?: string;
};

type UserContextType = {
  user: User | null;
  isLoading: boolean;
  login: (user: User) => void;
  logout: () => Promise<void>;
  updateUser: (userData: Partial<User>) => void;
  refreshUser: () => Promise<void>;
};

const UserContext = createContext<UserContextType | undefined>(undefined);

const enrichUser = (user: User): User => ({
  joinDate: "June 2026",
  accountType: "Pro Member",
  ...user,
});

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem("user");
    if (!savedUser) return null;

    try {
      return enrichUser(JSON.parse(savedUser));
    } catch {
      return null;
    }
  });
  const [isLoading, setIsLoading] = useState(true);

  const persistUser = (userData: User | null) => {
    setUser(userData);
    if (userData) {
      localStorage.setItem("user", JSON.stringify(userData));
    } else {
      localStorage.removeItem("user");
    }
  };

  const refreshUser = async () => {
    try {
      const response = await fetch(`${USER_API_END_POINT}/me`, {
        credentials: "include",
      });

      if (!response.ok) {
        if (!localStorage.getItem("user")) {
          persistUser(null);
        }
        return;
      }

      const data = (await response.json()) as { success?: boolean; user?: User };

      if (data.success && data.user) {
        persistUser(enrichUser(data.user));
      }
    } catch {
      if (!localStorage.getItem("user")) {
        persistUser(null);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void refreshUser();
  }, []);

  const login = (userData: User) => {
    persistUser(enrichUser(userData));
  };

  const logout = async () => {
    try {
      await fetch(`${USER_API_END_POINT}/logout`, {
        method: "GET",
        credentials: "include",
      });
    } catch {
      // Clear local state even if the server is unreachable.
    } finally {
      persistUser(null);
    }
  };

  const updateUser = (userData: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return null;
      const updated = enrichUser({ ...prev, ...userData });
      localStorage.setItem("user", JSON.stringify(updated));
      return updated;
    });
  };

  return (
    <UserContext.Provider value={{ user, isLoading, login, logout, updateUser, refreshUser }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
};
