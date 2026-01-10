import { createContext, useEffect, useState } from "react";
import axios from "axios";
import { BASE_URL } from "../config";
export const AuthContext = createContext();

const axiosInstance = axios.create({
  baseURL: `${BASE_URL}/users`,
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  // -------------------- Load from LocalStorage --------------------
useEffect(() => {
  const storedUser = localStorage.getItem("user");
  const storedAdmin = localStorage.getItem("admin");
  const token = localStorage.getItem("token");

  if (storedUser && token) setUser(JSON.parse(storedUser));
  if (storedAdmin && token) setAdmin(JSON.parse(storedAdmin));

  setLoading(false);
}, []);

  // -------------------- Signup --------------------
  const signup = async ({ username, email, password, phone }) => {
    try {
      const res = await axiosInstance.post("/register", {
        username,
        email,
        password,
        phone,
      });

      localStorage.setItem("user", JSON.stringify(res.data.user));
      if (res.data.token) localStorage.setItem("token", res.data.token);

      setUser(res.data.user);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.error || "Signup failed",
      };
    }
  };

  // -------------------- User Login --------------------
  const login = async (email, password) => {
    try {
      const res = await axiosInstance.post("/login", { email, password });

      localStorage.setItem("user", JSON.stringify(res.data.user));
      if (res.data.token) localStorage.setItem("token", res.data.token);

      setUser(res.data.user);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.error || "Login failed",
      };
    }
  };

  // -------------------- User Logout --------------------
  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
  };

  // -------------------- ✅ Admin Login (FIXED) --------------------
  const adminLogin = async (email, password) => {
  try {
    const res = await axios.post(
      `${BASE_URL}/admin/login`,
      { email, password }
    );

    const adminData = { email, role: "admin" };

    // ✅ ONE TOKEN ONLY
    localStorage.setItem("token", res.data.token);
    localStorage.setItem("admin", JSON.stringify(adminData));

    setAdmin(adminData);

    return { success: true };
  } catch (error) {
    return {
      success: false,
      message:
        error.response?.data?.message || "Admin login failed",
    };
  }
};


  // -------------------- ✅ Admin Logout (FIXED) --------------------
  const adminLogout = () => {
    localStorage.removeItem("admin");
    localStorage.removeItem("token"); // ✅ FIX
    setAdmin(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        admin,
        loading,
        signup,
        login,
        logout,
        adminLogin,
        adminLogout,
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
}
