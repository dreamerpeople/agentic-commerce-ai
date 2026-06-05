import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { fetchAuthStatus, authStatus$ } from "../services/api";
import { Shield, Lock, ArrowRight, Zap, Sparkles, BarChart3 } from "lucide-react";

export function Login() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || "/";

  // Always force light theme on the login page
  useEffect(() => {
    const html = document.documentElement;
    const wasDark = html.classList.contains("dark");
    html.classList.remove("dark");
    return () => {
      if (wasDark) html.classList.add("dark");
    };
  }, []);

  useEffect(() => {
    const sub = authStatus$.subscribe((status: boolean) => {
      if (status) navigate(from, { replace: true });
    });
    return () => sub.unsubscribe();
  }, [navigate, from]);

  const handleAuthenticate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const isAuth = await fetchAuthStatus();
      if (isAuth) {
        navigate(from, { replace: true });
      } else {
        setError("Unable to authenticate. Please check your connection or service status.");
      }
    } catch (err) {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* Top branding bar */}
      <div className="login-topbar">
        <div className="login-brand">
          <div className="login-brand-icon">
            <BarChart3 size={16} />
          </div>
          <span className="login-brand-name">SmartQuery<span>AI</span></span>
        </div>
      </div>

      {/* Main card */}
      <main className="login-container">
        <div className="login-card">
          <div className="login-header">
            <div className="login-logo">
              <Shield size={30} className="logo-icon" />
            </div>
            <h1 className="login-title">Welcome Back</h1>
            <p className="login-subtitle">Connect to your AI-powered analytics workspace</p>
          </div>

          <form onSubmit={handleAuthenticate}>
            <div className="auth-feature-list">
              <div className="feature-item">
                <div className="feature-icon"><Zap size={14} /></div>
                <span>Real-time Data Insights</span>
              </div>
              <div className="feature-item">
                <div className="feature-icon"><Sparkles size={14} /></div>
                <span>Advanced AI Visualizations</span>
              </div>
            </div>

            {error && <div className="login-error">{error}</div>}

            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? (
                <div className="spinner" style={{ width: 18, height: 18 }} />
              ) : (
                <>
                  Verify Connection <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <div className="login-footer">
            <div className="lock-info">
              <Lock size={11} />
              <span>End-to-end encrypted connection</span>
            </div>
          </div>
        </div>
      </main>

      {/* Background blobs */}
      <div className="login-bg-blobs">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
      </div>
    </div>
  );
}
