import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { authAPI } from "../services/api";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authAPI.login(form);
      login(data.token, data.user);
      toast.success(`Welcome back, ${data.user.name}!`);
      navigate(data.user.role === "admin" ? "/admin" : "/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed. Check your credentials.");
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, background: "radial-gradient(ellipse at center,rgba(0,212,255,0.05) 0%,#0A0A0F 70%)" }}>
      <div className="glass-card fade-in" style={{ width: "100%", maxWidth: 420, padding: 40 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ width: 56, height: 56, borderRadius: 14, background: "linear-gradient(135deg,#00D4FF,#7C3AED)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, fontWeight: 800, color: "#fff", margin: "0 auto 16px" }}>+</div>
          <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 6 }}>Welcome Back</h1>
          <p style={{ color: "rgba(248,250,252,0.5)", fontSize: 14 }}>Sign in to your CareX account</p>
        </div>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div>
            <label style={{ display: "block", fontSize: 13, color: "rgba(248,250,252,0.7)", marginBottom: 6, fontWeight: 500 }}>Email Address</label>
            <input className="input-field" type="email" placeholder="you@example.com" required value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 13, color: "rgba(248,250,252,0.7)", marginBottom: 6, fontWeight: 500 }}>Password</label>
            <input className="input-field" type="password" placeholder="••••••••" required value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })} />
          </div>
          <button type="submit" className="btn-primary" disabled={loading} style={{ width: "100%", justifyContent: "center", marginTop: 8, opacity: loading ? 0.7 : 1 }}>
            {loading ? "Signing in..." : "Sign In ?"}
          </button>
        </form>
        <p style={{ textAlign: "center", marginTop: 24, fontSize: 14, color: "rgba(248,250,252,0.5)" }}>
          No account?{" "}<Link to="/register" style={{ color: "#00D4FF", textDecoration: "none", fontWeight: 600 }}>Create one free</Link>
        </p>
        <div style={{ marginTop: 20, padding: "12px 16px", background: "rgba(0,212,255,0.05)", border: "1px solid rgba(0,212,255,0.15)", borderRadius: 10, fontSize: 12, color: "rgba(248,250,252,0.5)" }}>
          ?? Demo — admin@carex.com / Admin@123
        </div>
      </div>
    </div>
  );
}
