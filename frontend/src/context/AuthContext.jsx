import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {

  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const login = (accessToken) => {
    setToken(accessToken);
  };

  const logout = async () => {
    await fetch("http://localhost:3500/auth/logout", {
      method: "POST",
      credentials: "include",
    });

    setToken(null);
  };

  useEffect(() => {

    const refreshToken = async () => {
      try {

        const response = await fetch(
          "http://localhost:3500/auth/refresh",
          {
            method: "GET",
            credentials: "include",
          }
        );

        const data = await response.json();

        if (response.ok) {
          setToken(data.accessToken);
        }

      } catch (err) {
        console.log(err);
      } finally {
        setLoading(false);
      }
    };

    refreshToken();

  }, []);

  return (
    <AuthContext.Provider
      value={{ token, login, logout, loading }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);