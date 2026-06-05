import React from "react";
import { Route, Routes, Navigate } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { LanguageProvider } from "./context/LanguageContext";
import { Dashboard } from "./pages/Dashboard";
import { Home } from "./pages/Home";
import { Analytics } from "./pages/Analytics";
import { SettingsPage } from "./pages/Settings";
import { Login } from "./pages/Login";
import { AuthGuard } from "./components/AuthGuard";

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <Routes>
        <Route path="/login" element={<Login />} />
        
        {/* Protected Routes */}
        <Route 
          path="/" 
          element={
            <AuthGuard>
              <Home />
            </AuthGuard>
          } 
        />
        <Route 
          path="/query" 
          element={
            <AuthGuard>
              <Dashboard />
            </AuthGuard>
          } 
        />
        <Route 
          path="/analytics" 
          element={
            <AuthGuard>
              <Analytics />
            </AuthGuard>
          } 
        />
        <Route 
          path="/reports" 
          element={
            <AuthGuard>
              <Dashboard />
            </AuthGuard>
          } 
        />
        <Route 
          path="/settings" 
          element={
            <AuthGuard>
              <SettingsPage />
            </AuthGuard>
          } 
        />
        
        {/* Redirect unknown routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </LanguageProvider>
    </ThemeProvider>
  );
}
