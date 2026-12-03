import React from "react";
import { Link } from "react-router-dom";
import { Pill, ClipboardList, User, BarChart3, Package, FileText } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const roleContent = {
  customer: {
    title: "Your Health Hub",
    subtitle: "Manage orders and discover medicines",
    actions: [
      { Icon: Pill, label: "Browse Medicines", to: "/medicines", color: "#00D4FF" },
      { Icon: ClipboardList, label: "My Orders", to: "/orders", color: "#7C3AED" },
      { Icon: User, label: "My Profile", to: "/profile", color: "#10B981" },
    ],
  },
  doctor: {
    title: "Doctor Dashboard",
    subtitle: "Manage prescriptions and patients",
    actions: [
      { Icon: FileText, label: "Issue Prescription", to: "/orders", color: "#00D4FF" },
      { Icon: Pill, label: "Medicine Lookup", to: "/medicines", color: "#7C3AED" },
      { Icon: User, label: "Profile", to: "/profile", color: "#10B981" },
    ],
  },
  pharmacist: {
    title: "Pharmacist Panel",
    subtitle: "Process and dispatch orders",
    actions: [
      { Icon: Package, label: "Pending Orders", to: "/orders", color: "#F59E0B" },
      { Icon: Pill, label: "Manage Medicines", to: "/medicines", color: "#00D4FF" },
      { Icon: User, label: "Profile", to: "/profile", color: "#10B981" },
    ],
  },
  admin: {
    title: "Admin Console",
    subtitle: "Full platform control",
    actions: [
      { Icon: BarChart3, label: "Analytics Dashboard", to: "/admin", color: "#00D4FF" },
      { Icon: Pill, label: "Medicines", to: "/medicines", color: "#7C3AED" },
      { Icon: Package, label: "All Orders", to: "/orders", color: "#F59E0B" },
    ],
  },
};

export default function Dashboard() {
  const { user } = useAuth();
  const role = user?.role || "customer";
  const content = roleContent[role] || roleContent.customer;

  return (
    <div style={{ minHeight: "100vh", padding: "40px 24px", maxWidth: 1280, margin: "0 auto" }}>
      <div className="glass-card fade-in" style={{
        padding: "36px 40px", marginBottom: 32,
        background: "linear-gradient(135deg,rgba(0,212,255,0.08),rgba(124,58,237,0.08))",
        borderColor: "rgba(0,212,255,0.2)", position: "relative", overflow: "hidden"
      }}>
        <div style={{ position: "absolute", top: -40, right: -40, width: 200, height: 200, borderRadius: "50%", background: "radial-gradient(circle,rgba(0,212,255,0.08),transparent)", pointerEvents: "none" }} />
        <div style={{ fontSize: 12, color: "#00D4FF", fontWeight: 600, textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>
          {role.toUpperCase()} PORTAL
        </div>
        <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 8 }}>
          Welcome back, <span className="gradient-text">{user?.name?.split(" ")[0]}</span>
        </h1>
        <p style={{ color: "rgba(248,250,252,0.6)" }}>{content.subtitle}</p>
      </div>

      <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 20, color: "rgba(248,250,252,0.8)" }}>Quick Actions</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 16, marginBottom: 40 }}>
        {content.actions.map((action, i) => {
          const IconComp = action.Icon;
          return (
            <Link key={i} to={action.to} style={{ textDecoration: "none" }}>
              <div className="glass-card" style={{ padding: 28, cursor: "pointer", textAlign: "center" }}>
                <div style={{ display: "flex", justifyContent: "center", marginBottom: 14, color: action.color }}>
                  <IconComp size={36} />
                </div>
                <div style={{ fontSize: 15, fontWeight: 600, color: action.color }}>{action.label}</div>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="glass-card" style={{ padding: 24 }}>
        <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16, color: "rgba(248,250,252,0.7)" }}>Account Overview</h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 16 }}>
          {[
            { label: "Name", value: user?.name },
            { label: "Email", value: user?.email },
            { label: "Role", value: user?.role },
            { label: "Phone", value: user?.phone || "Not set" },
          ].map((item, i) => (
            <div key={i}>
              <div style={{ fontSize: 12, color: "rgba(248,250,252,0.4)", marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.8 }}>{item.label}</div>
              <div style={{ fontSize: 15, fontWeight: 500 }}>{item.value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}