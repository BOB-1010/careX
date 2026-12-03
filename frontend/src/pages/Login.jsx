import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowRight, Lock } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { authAPI } from "../services/api";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);
    try {
      const res = await authAPI.login(form);
      const payload = res.data?.data || res.data;
      if (!payload?.token || !payload?.user) {
        throw new Error("Invalid server response");
      }
      login(payload.token, payload.user);
      toast.success(`Welcome back, ${payload.user.name}!`);
      navigate(payload.user.role === "admin" ? "/admin" : "/dashboard");
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || "Login failed. Check your credentials.";
      setErrorMsg(msg);
      toast.error(msg);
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
        {errorMsg && (
          <div style={{ marginBottom: 16, padding: "10px 14px", borderRadius: 10, background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.35)", color: "#FCA5A5", fontSize: 13 }}>
            {errorMsg}
          </div>
        )}
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div>
            <label style={{ display: "block", fontSize: 13, color: "rgba(248,250,252,0.7)", marginBottom: 6, fontWeight: 500 }}>Email Address</label>
            <input className="input-field" type="email" placeholder="you@example.com" required value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 13, color: "rgba(248,250,252,0.7)", marginBottom: 6, fontWeight: 500 }}>Password</label>
            <input className="input-field" type="password" placeholder="Enter your password" required value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })} />
          </div>
          <button type="submit" className="btn-primary" disabled={loading} style={{ width: "100%", justifyContent: "center", marginTop: 8, opacity: loading ? 0.7 : 1 }}>
            {loading ? "Signing in..." : <>Sign In <ArrowRight size={16} /></>}
          </button>
        </form>
        <p style={{ textAlign: "center", marginTop: 24, fontSize: 14, color: "rgba(248,250,252,0.5)" }}>
          No account?{" "}<Link to="/register" style={{ color: "#00D4FF", textDecoration: "none", fontWeight: 600 }}>Create one free</Link>
        </p>
        <div style={{ marginTop: 20, padding: "12px 16px", background: "rgba(0,212,255,0.05)", border: "1px solid rgba(0,212,255,0.15)", borderRadius: 10, fontSize: 12, color: "rgba(248,250,252,0.65)", display: "flex", alignItems: "center", gap: 8 }}>
          <Lock size={14} color="#00D4FF" /> Demo: admin@carex.com / Admin@123
        </div>
      </div>
    </div>
  );
}