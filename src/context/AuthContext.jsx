"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { createClient } from "@/lib/supabase/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [supabase] = useState(() => createClient());

  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    let requestVersion = 0;

    async function updateUser(session) {
      const version = ++requestVersion;

      if (!active) return;

      const currentUser = session?.user ?? null;

      setUser(currentUser);
      setIsAdmin(false);

      if (currentUser) {
        const { data } = await supabase.rpc("is_admin");

        if (!active || version !== requestVersion) {
          return;
        }

        setIsAdmin(data === true);
      }

      if (active) setLoading(false);
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== "TOKEN_REFRESHED") {
        setTimeout(() => updateUser(session), 0);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  async function logout() {
    const { error } = await supabase.auth.signOut({
      scope: "local",
    });

    if (error) throw error;

    setUser(null);
    setIsAdmin(false);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin,
        loading,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("AuthProvider belum tersedia.");
  }

  return context;
}