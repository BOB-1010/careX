import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { isAuthenticated, user, logout, hasRole } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const dropRef = useRef();

  useEffect(() => {
    const handler = (e) => { if (dropRef.current && !dropRef.current.contains(e.target)) setDropOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleLogout = () => { logout(); navigate("/"); };
  const isActive = (path) => location.pathname === path;

  const navLink = (to, label) => (
    <Link to={to} style={{
      color: isActive(to) ? "#00D4FF" : "rgba(248,250,252,0.7)",
      textDecoration: "none", fontWeight: 500, fontSize: 14,
      transition: "color 0.2s", padding: "6px 2px",
      borderBottom: isActive(to) ? "2px solid #00D4FF" : "2px solid transparent"
    }}>{label}</Link>
  );

  return (
    <nav style={{
      position: "sticky", top: 0, zIndex: 100,
      background: "rgba(10,10,15,0.85)", backdropFilter: "blur(20px)",
      borderBottom: "1px solid rgba(255,255,255,0.08)",
      padding: "0 24px", height: 64,
      display: "flex", alignItems: "center", justifyContent: "space-between"
    }}>
      {/* Logo */}
      <Link to="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{
          width: 36, height: 36, borderRadius: 10,
          background: "linear-gradient(135deg,#00D4FF,#7C3AED)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 18, fontWeight: 800, color: "#fff"
        }}>+</div>
        <span style={{
          fontSize: 20, fontWeight: 800,
          background: "linear-gradient(135deg,#00D4FF,#7C3AED)",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent"
        }}>CareX</span>
      </Link>

      {/* Desktop Nav */}
      <div style={{ display: "flex", alignItems: "center", gap: 28 }} className="desktop-nav">
        {navLink("/", "Home")}
        {isAuthenticated && navLink("/medicines", "Medicines")}
        {isAuthenticated && navLink("/orders", "Orders")}
        {isAuthenticated && hasRole("admin") && navLink("/admin", "Admin")}
      </div>

      {/* Auth Section */}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        {!isAuthenticated ? (
          <>
            <Link to="/login" className="btn-secondary" style={{ padding: "8px 20px", fontSize: 13 }}>Login</Link>
            <Link to="/register" className="btn-primary" style={{ padding: "8px 20px", fontSize: 13 }}>Sign Up</Link>
          </>
        ) : (
          <div ref={dropRef} style={{ position: "relative" }}>
            <button onClick={() => setDropOpen(!dropOpen)} style={{
              display: "flex", alignItems: "center", gap: 10,
              background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 10, padding: "6px 14px", cursor: "pointer", color: "#F8FAFC"
            }}>
              <div style={{
                width: 30, height: 30, borderRadius: "50%",
                background: "linear-gradient(135deg,#00D4FF,#7C3AED)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 13, fontWeight: 700, color: "#fff"
              }}>{user?.name?.[0]?.toUpperCase() || "U"}</div>
              <span style={{ fontSize: 13, fontWeight: 500 }}>{user?.name?.split(" ")[0]}</span>
              <span style={{ fontSize: 10, opacity: 0.6 }}>?</span>
            </button>
            {dropOpen && (
              <div style={{
                position: "absolute", right: 0, top: "calc(100% + 8px)",
                background: "#0F0F1A", border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 12, padding: 8, minWidth: 160,
                boxShadow: "0 20px 40px rgba(0,0,0,0.5)"
              }}>
                <div style={{ padding: "8px 12px", fontSize: 12, color: "rgba(248,250,252,0.4)", borderBottom: "1px solid rgba(255,255,255,0.05)", marginBottom: 4 }}>
                  {user?.role?.toUpperCase()}
                </div>
                <Link to="/profile" onClick={() => setDropOpen(false)} style={{ display: "block", padding: "10px 12px", color: "#F8FAFC", textDecoration: "none", fontSize: 14, borderRadius: 8, transition: "background 0.2s" }}
                  onMouseEnter={e=>e.target.style.background="rgba(255,255,255,0.05)"}
                  onMouseLeave={e=>e.target.style.background="transparent"}>?? Profile</Link>
                <button onClick={handleLogout} style={{ display: "block", width: "100%", padding: "10px 12px", color: "#EF4444", background: "none", border: "none", textAlign: "left", fontSize: 14, cursor: "pointer", borderRadius: 8 }}
                  onMouseEnter={e=>e.target.style.background="rgba(239,68,68,0.1)"}
                  onMouseLeave={e=>e.target.style.background="transparent"}>?? Logout</button>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
