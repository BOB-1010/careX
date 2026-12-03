import React from "react";
import { Link } from "react-router-dom";
import { Bot, Radio, FileText, ArrowRight, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const features = [
  { Icon: Bot, title: "AI Medicine Advisor", desc: "Get instant generic alternatives for any branded medicine and save up to 70% on costs." },
  { Icon: Radio, title: "Real-time Tracking", desc: "Track your order live from pharmacy to doorstep with Socket.io powered updates." },
  { Icon: FileText, title: "Prescription Upload", desc: "Securely upload prescriptions. Our pharmacists verify and dispatch with care." },
];

const stats = [
  { value: "10K+", label: "Medicines Listed" },
  { value: "50K+", label: "Happy Customers" },
  { value: "100+", label: "Partner Pharmacies" },
  { value: "24/7", label: "Support Available" },
];

export default function Home() {
  const { isAuthenticated } = useAuth();
  return (
    <div style={{ minHeight: "100vh", background: "#0A0A0F" }}>
      <section style={{ maxWidth: 1280, margin: "0 auto", padding: "100px 24px 80px", textAlign: "center" }}>
        <div className="fade-in">
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 18px", background: "rgba(0,212,255,0.1)", border: "1px solid rgba(0,212,255,0.3)", borderRadius: 20, fontSize: 13, color: "#00D4FF", marginBottom: 24 }}>
            <Sparkles size={14} /> Smart Healthcare Delivery Platform
          </span>
          <h1 style={{ fontSize: "clamp(36px,6vw,72px)", fontWeight: 800, lineHeight: 1.1, marginBottom: 24 }}>
            Your Health,{" "}
            <span className="gradient-text-animated">Delivered Smart</span>
          </h1>
          <p style={{ fontSize: "clamp(16px,2vw,20px)", color: "rgba(248,250,252,0.6)", maxWidth: 600, margin: "0 auto 40px", lineHeight: 1.7 }}>
            CareX brings your medicines to your doorstep with AI-powered recommendations, real-time tracking, and verified pharmacists.
          </p>
          <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
            <Link to={isAuthenticated ? "/medicines" : "/register"} className="btn-primary" style={{ fontSize: 16, padding: "14px 32px" }}>
              Get Started <ArrowRight size={18} />
            </Link>
            <Link to="/medicines" className="btn-secondary" style={{ fontSize: 16, padding: "14px 32px" }}>
              Browse Medicines
            </Link>
          </div>
        </div>
      </section>

      <section style={{ background: "rgba(255,255,255,0.02)", borderTop: "1px solid rgba(255,255,255,0.05)", borderBottom: "1px solid rgba(255,255,255,0.05)", padding: "40px 24px" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 24, textAlign: "center" }}>
          {stats.map((s, i) => (
            <div key={i}>
              <div style={{ fontSize: 36, fontWeight: 800, background: "linear-gradient(135deg,#00D4FF,#7C3AED)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{s.value}</div>
              <div style={{ fontSize: 14, color: "rgba(248,250,252,0.5)", marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section style={{ maxWidth: 1280, margin: "0 auto", padding: "80px 24px" }}>
        <h2 style={{ textAlign: "center", fontSize: 36, fontWeight: 700, marginBottom: 12 }}>Why Choose <span className="gradient-text">CareX?</span></h2>
        <p style={{ textAlign: "center", color: "rgba(248,250,252,0.5)", marginBottom: 56 }}>Everything you need for smart healthcare delivery</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 24 }}>
          {features.map((f, i) => {
            const IconComp = f.Icon;
            return (
              <div key={i} className="glass-card fade-in" style={{ padding: 32 }}>
                <div style={{ width: 52, height: 52, borderRadius: 14, background: "rgba(0,212,255,0.1)", border: "1px solid rgba(0,212,255,0.25)", display: "flex", alignItems: "center", justifyContent: "center", color: "#00D4FF", marginBottom: 20 }}>
                  <IconComp size={26} />
                </div>
                <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 12, color: "#00D4FF" }}>{f.title}</h3>
                <p style={{ color: "rgba(248,250,252,0.6)", lineHeight: 1.7 }}>{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section style={{ maxWidth: 1280, margin: "0 auto", padding: "0 24px 80px" }}>
        <div style={{ background: "linear-gradient(135deg,rgba(0,212,255,0.1),rgba(124,58,237,0.1))", border: "1px solid rgba(0,212,255,0.2)", borderRadius: 24, padding: "60px 40px", textAlign: "center" }}>
          <h2 style={{ fontSize: 32, fontWeight: 700, marginBottom: 16 }}>Ready to get started?</h2>
          <p style={{ color: "rgba(248,250,252,0.6)", marginBottom: 32 }}>Join thousands of customers who trust CareX for their healthcare needs.</p>
          <Link to="/register" className="btn-primary" style={{ fontSize: 16, padding: "14px 40px" }}>Create Free Account</Link>
        </div>
      </section>

      <footer style={{ borderTop: "1px solid rgba(255,255,255,0.05)", padding: "24px", textAlign: "center", color: "rgba(248,250,252,0.4)", fontSize: 13 }}>
        © 2026 CareX Healthcare. All rights reserved. Built for better health.
      </footer>
    </div>
  );
}