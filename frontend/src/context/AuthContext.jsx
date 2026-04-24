import React, { createContext, useState, useContext, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Configure axios
  const api = axios.create({
    baseURL: "http://localhost:5000/api",
    headers: {
      "Content-Type": "application/json",
    },
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      api.defaults.headers.common["x-auth-token"] = token;
      loadUser();
    } else {
      setLoading(false);
    }
  }, []);

  const loadUser = async () => {
    try {
      const res = await api.get("/auth/me");
      setUser(res.data);
    } catch (err) {
      console.error("Load user error:", err);
      localStorage.removeItem("token");
      delete api.defaults.headers.common["x-auth-token"];
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password) => {
    try {
      console.log("Attempting registration...", { name, email });

      const res = await api.post("/auth/register", {
        name,
        email,
        password,
      });

      console.log("Registration response:", res.data);

      const { token, user: userData } = res.data;

      // Store token
      localStorage.setItem("token", token);
      api.defaults.headers.common["x-auth-token"] = token;

      // Set user state
      setUser(userData);

      toast.success("🎉 Registration successful! Welcome aboard!");
      return true;
    } catch (err) {
      console.error("Registration error:", err);
      console.error("Error response:", err.response);

      // Display specific error message
      if (err.response) {
        const errorMsg =
          err.response.data?.msg ||
          err.response.data?.errors?.[0]?.msg ||
          "Registration failed";
        toast.error(errorMsg);
      } else if (err.request) {
        toast.error(
          "Cannot connect to server. Make sure backend is running on port 5000",
        );
      } else {
        toast.error("Registration failed: " + err.message);
      }

      return false;
    }
  };

  const login = async (email, password) => {
    try {
      console.log("Attempting login...", { email });

      const res = await api.post("/auth/login", {
        email,
        password,
      });

      console.log("Login response:", res.data);

      const { token, user: userData } = res.data;

      localStorage.setItem("token", token);
      api.defaults.headers.common["x-auth-token"] = token;
      setUser(userData);

      toast.success(`👋 Welcome back, ${userData.name}!`);
      return true;
    } catch (err) {
      console.error("Login error:", err);

      if (err.response) {
        toast.error(err.response.data?.msg || "Login failed");
      } else if (err.request) {
        toast.error("Cannot connect to server");
      } else {
        toast.error("Login failed: " + err.message);
      }

      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    delete api.defaults.headers.common["x-auth-token"];
    setUser(null);
    toast.success("Logged out successfully");
  };

  return (
    <AuthContext.Provider value={{ user, loading, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
