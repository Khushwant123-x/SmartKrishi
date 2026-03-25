import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { Layout } from "./components/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Home } from "./pages/Home";
import { Login, Signup } from "./pages/Auth";
import { FarmerDashboard } from "./pages/FarmerDashboard";
import { OwnerDashboard } from "./pages/OwnerDashboard";
import { EquipmentDetail } from "./pages/EquipmentDetail";
import { useAuth } from "./hooks/useAuth";
import { LanguageProvider } from "./contexts/LanguageContext";

export default function App() {
  const { profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="h-12 w-12 border-4 border-green-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <LanguageProvider>
      <Router>
        <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
        <Layout>
          <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          
          <Route
            path="/farmer-dashboard"
            element={
              <ProtectedRoute role="farmer">
                <FarmerDashboard />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/owner-dashboard"
            element={
              <ProtectedRoute role="owner">
                <OwnerDashboard />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/equipment/:id"
            element={<EquipmentDetail />}
          />

          {/* Redirect based on role if logged in */}
          <Route
            path="/dashboard"
            element={
              profile?.role === "farmer" ? (
                <Navigate to="/farmer-dashboard" replace />
              ) : profile?.role === "owner" ? (
                <Navigate to="/owner-dashboard" replace />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </Router>
  </LanguageProvider>
  );
}
