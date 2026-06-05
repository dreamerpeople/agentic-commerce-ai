import React, { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { authStatus$, fetchAuthStatus } from "../services/api";

interface AuthGuardProps {
  children: React.ReactNode;
}

export const AuthGuard: React.FC<AuthGuardProps> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const location = useLocation();

  useEffect(() => {
    // Initial check
    fetchAuthStatus().then((status) => {
      setIsAuthenticated(status);
    });

    // Subscribe to changes
    const subscription = authStatus$.subscribe((status) => {
      setIsAuthenticated(status);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (isAuthenticated === null) {
    return (
      <div className="app-shell" style={{ alignItems: "center", justifyContent: "center" }}>
        <div className="spinner" style={{ width: 40, height: 40, borderWidth: 3 }} />
      </div>
    );
  }

  if (!isAuthenticated) {
    // Redirect to login but save the current location they were trying to go to
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};
