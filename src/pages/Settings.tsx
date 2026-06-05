import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { ThemeToggle } from "../components/ThemeToggle";

export function SettingsPage() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-title-group">
          <div className="app-logo">⚙️</div>
          <div>
            <h1 className="app-title">Settings</h1>
          </div>
        </div>
        <div className="header-actions">
          <ThemeToggle />
        </div>
      </header>
      <div className="page-wrap">
        <div
          className="empty-icon-wrap"
          style={{ width: 64, height: 64, fontSize: 28 }}
        >
          ⚙️
        </div>
        <p className="empty-heading">Settings coming soon</p>
        <p className="empty-sub">
          This page is under construction. Head back to start querying your
          data.
        </p>
        <Link to="/" className="back-btn">
          <ArrowLeft size={15} /> Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
