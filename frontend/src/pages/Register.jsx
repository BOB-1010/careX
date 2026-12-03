import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { authAPI } from "../services/api";

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "", role: "customer" });
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);
    try {
      const payloadToSend = { ...form };
      if (!payloadToSend.phone.trim()) delete payloadToSend.phone;
      const res = await authAPI.register(payloadToSend);
      const payload = res.data?.data || res.data;
      if (!payload?.token || !payload?.user) {
        throw new Error("Invalid server response");
      }
      login(payload.token, payload.user);
      toast.success("Account created successfully!");
      navigate("/dashboard");
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || "Registration failed. Try again.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "48px 24px", background: "radial-gradient(ellipse at center,rgba(124,58,237,0.05) 0%,#0A0A0F 70%)" }}>
      <div className="glass-card fade-in" style={{ width: "100%", maxWidth: 440, padding: 40 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ width: 56, height: 56, borderRadius: 14, background: "linear-gradient(135deg,#00D4FF,#7C3AED)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, fontWeight: 800, color: "#fff", margin: "0 auto 16px" }}>+</div>
          <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 6 }}>Create Account</h1>
          <p style={{ color: "rgba(248,250,252,0.5)", fontSize: 14 }}>Join CareX for smarter healthcare</p>
        </div>
        {errorMsg && (
          <div style={{ marginBottom: 16, padding: "10px 14px", borderRadius: 10, background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.35)", color: "#FCA5A5", fontSize: 13 }}>
            {errorMsg}
          </div>
        )}
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {[
            { label: "Full Name", key: "name", type: "text", placeholder: "John Doe" },
            { label: "Email Address", key: "email", type: "email", placeholder: "you@example.com" },
            { label: "Password", key: "password", type: "password", placeholder: "Min 6 characters" },
            { label: "Phone Number", key: "phone", type: "tel", placeholder: "+919876543210" },
          ].map(({ label, key, type, placeholder }) => (
            <div key={key}>
              <label style={{ display: "block", fontSize: 13, color: "rgba(248,250,252,0.7)", marginBottom: 6, fontWeight: 500 }}>{label}</label>
              <input className="input-field" type={type} placeholder={placeholder} required={key !== "phone"}
                value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} />
            </div>
          ))}
          <div>
            <label style={{ display: "block", fontSize: 13, color: "rgba(248,250,252,0.7)", marginBottom: 6, fontWeight: 500 }}>Account Type</label>
            <select className="input-field" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} style={{ backgroundColor: "#141422" }}>
              <option value="customer">Customer - Order medicines</option>
              <option value="doctor">Doctor - Upload prescriptions</option>
            </select>
          </div>
          <button type="submit" className="btn-primary" disabled={loading} style={{ width: "100%", justifyContent: "center", marginTop: 8, opacity: loading ? 0.7 : 1 }}>
            {loading ? "Creating account..." : <>Create Account <ArrowRight size={16} /></>}
          </button>
        </form>
        <p style={{ textAlign: "center", marginTop: 24, fontSize: 14, color: "rgba(248,250,252,0.5)" }}>
          Already have an account?{" "}<Link to="/login" style={{ color: "#00D4FF", textDecoration: "none", fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}