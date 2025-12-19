import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

// Pages
import Landing from "./pages/Landing";
import Plans from "./pages/Plans";
import DTHRecharge from "./pages/DTHRecharge";
import DTHPlans from "./pages/DTHPlans";
import Payment from "./pages/Payment";
import Success from "./pages/Success";
import History from "./pages/RechargeHistory";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import AdminProtectedRoute from "./components/AdminProtectedRoute";

function App() {
  return (
    <AuthProvider>
      <Router>
        <Navbar />
<div className="pt-16"></div>
        <Routes>
          {/* 🌍 Public Routes */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />

          {/* 📱 Mobile Recharge */}
          <Route path="/plans" element={<Plans />} />

          {/* 📺 DTH Recharge */}
          <Route path="/dth-recharge" element={<DTHRecharge />} />
          <Route path="/dth-plans" element={<DTHPlans />} />

          {/* 🔐 Protected Routes */}
          <Route
            path="/payment"
            element={
              <ProtectedRoute>
                <Payment />
              </ProtectedRoute>
            }
          />

          <Route
            path="/success"
            element={
              <ProtectedRoute>
                <Success />
              </ProtectedRoute>
            }
          />

          <Route
            path="/recharge-history"
            element={
              <ProtectedRoute>
                <History />
              </ProtectedRoute>
            }
          />

          <Route
  path="/profile"
  element={
    <ProtectedRoute>
      <Profile />
    </ProtectedRoute>
  }
/>
<Route path="/admin-login" element={<AdminLogin />} />
<Route path="/admin" element={
 <AdminProtectedRoute>
      <AdminDashboard />
    </AdminProtectedRoute>
} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
