import React, { useState } from "react";
import toast from "react-hot-toast";
import { KeyRound } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { authAPI } from "../services/api";

export default function Profile() {
  const { user, login, token } = useAuth();
  const [form, setForm] = useState({ name: user?.name || "", phone: user?.phone || "" });
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [saving, setSaving] = useState(false);
  const [changingPw, setChangingPw] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await authAPI.updateProfile(form);
      const updated = res.data?.data || res.data?.user || {};
      login(token, { ...user, ...updated });
      toast.success("Profile updated!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update profile");
    } finally { setSaving(false); }
  };

  const handleChangePw = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) return toast.error("Passwords don't match");
    if (pwForm.newPassword.length < 6) return toast.error("Password must be at least 6 characters");
    setChangingPw(true);
    try {
      await authAPI.updateProfile({ password: pwForm.newPassword, currentPassword: pwForm.currentPassword });
      toast.success("Password changed successfully!");
      setPwForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to change password. Check current password.");
    } finally { setChangingPw(false); }
  };

  return (
    <div style={{ minHeight: "100vh", padding: "40px 24px", maxWidth: 800, margin: "0 auto" }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>My <span className="gradient-text">Profile</span></h1>
      <p style={{ color: "rgba(248,250,252,0.5)", marginBottom: 32 }}>Manage your account details</p>

      <div className="glass-card" style={{ padding: 28, marginBottom: 24, display: "flex", alignItems: "center", gap: 20 }}>
        <div style={{ width: 72, height: 72, borderRadius: "50%", background: "linear-gradient(135deg,#00D4FF,#7C3AED)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 800, color: "#fff", flexShrink: 0 }}>
          {user?.name?.[0]?.toUpperCase()}
        </div>
        <div>
          <div style={{ fontSize: 20, fontWeight: 700 }}>{user?.name}</div>
          <div style={{ color: "rgba(248,250,252,0.5)", fontSize: 14 }}>{user?.email}</div>
          <span style={{ display: "inline-block", marginTop: 8, padding: "3px 12px", background: "rgba(0,212,255,0.1)", border: "1px solid rgba(0,212,255,0.3)", borderRadius: 20, fontSize: 12, color: "#00D4FF", fontWeight: 600 }}>
            {user?.role?.toUpperCase()}
          </span>
        </div>
      </div>

      <div className="glass-card" style={{ padding: 28, marginBottom: 24 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>Edit Profile</h2>
        <form onSubmit={handleSaveProfile} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div>
            <label style={{ display: "block", fontSize: 13, color: "rgba(248,250,252,0.7)", marginBottom: 6 }}>Full Name</label>
            <input className="input-field" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 13, color: "rgba(248,250,252,0.7)", marginBottom: 6 }}>Phone Number</label>
            <input className="input-field" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+91 9876543210" />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 13, color: "rgba(248,250,252,0.7)", marginBottom: 6 }}>Email (read-only)</label>
            <input className="input-field" value={user?.email || ""} readOnly style={{ opacity: 0.5, cursor: "not-allowed" }} />
          </div>
          <button type="submit" className="btn-primary" disabled={saving} style={{ alignSelf: "flex-start", opacity: saving ? 0.7 : 1 }}>
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>

      <div className="glass-card" style={{ padding: 28 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20, display: "flex", alignItems: "center", gap: 8 }}>
          <KeyRound size={18} color="#00D4FF" /> Change Password
        </h2>
        <form onSubmit={handleChangePw} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {[
            { label: "Current Password", key: "currentPassword" },
            { label: "New Password", key: "newPassword" },
            { label: "Confirm New Password", key: "confirmPassword" },
          ].map(({ label, key }) => (
            <div key={key}>
              <label style={{ display: "block", fontSize: 13, color: "rgba(248,250,252,0.7)", marginBottom: 6 }}>{label}</label>
              <input className="input-field" type="password" placeholder="Enter password" value={pwForm[key]} onChange={e => setPwForm({ ...pwForm, [key]: e.target.value })} required />
            </div>
          ))}
          <button type="submit" className="btn-secondary" disabled={changingPw} style={{ alignSelf: "flex-start", opacity: changingPw ? 0.7 : 1 }}>
            {changingPw ? "Changing..." : "Change Password"}
          </button>
        </form>
      </div>
    </div>
  );
}