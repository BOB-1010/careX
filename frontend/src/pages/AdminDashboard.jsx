import React, { useEffect, useState } from "react";
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler } from "chart.js";
import { Line, Doughnut, Bar } from "react-chartjs-2";
import toast from "react-hot-toast";
import { adminAPI } from "../services/api";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler);

const chartDefaults = {
  responsive: true, maintainAspectRatio: false,
  plugins: { legend: { labels: { color: "rgba(248,250,252,0.7)", font: { family: "Inter" } } } },
  scales: {
    x: { grid: { color: "rgba(255,255,255,0.05)" }, ticks: { color: "rgba(248,250,252,0.5)" } },
    y: { grid: { color: "rgba(255,255,255,0.05)" }, ticks: { color: "rgba(248,250,252,0.5)" } },
  },
};

function StatCard({ icon, label, value, color, change }) {
  return (
    <div className="glass-card" style={{ padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 12, color: "rgba(248,250,252,0.4)", textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 8 }}>{label}</div>
          <div style={{ fontSize: 32, fontWeight: 800, color }}>{value}</div>
          {change && <div style={{ fontSize: 12, color: "#10B981", marginTop: 6 }}>? {change}% this week</div>}
        </div>
        <div style={{ fontSize: 36, opacity: 0.8 }}>{icon}</div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([adminAPI.getStats(), adminAPI.getUsers()])
      .then(([statsRes, usersRes]) => {
        setStats(statsRes.data);
        setUsers(usersRes.data.users || usersRes.data || []);
      })
      .catch(() => toast.error("Failed to load admin data"))
      .finally(() => setLoading(false));
  }, []);

  const changeRole = async (userId, role) => {
    try {
      await adminAPI.updateUserRole(userId, role);
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role } : u));
      toast.success("Role updated!");
    } catch { toast.error("Failed to update role"); }
  };

  const days = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
  const ordersData = {
    labels: days,
    datasets: [{
      label: "Orders", fill: true,
      data: stats?.orders_per_day || [12,19,8,25,22,30,28],
      borderColor: "#00D4FF", backgroundColor: "rgba(0,212,255,0.08)",
      pointBackgroundColor: "#00D4FF", tension: 0.4,
    }],
  };

  const statusData = {
    labels: ["Pending","Confirmed","Dispensing","Delivered","Cancelled"],
    datasets: [{
      data: stats?.status_distribution || [30,20,15,25,10],
      backgroundColor: ["rgba(245,158,11,0.8)","rgba(0,212,255,0.8)","rgba(124,58,237,0.8)","rgba(16,185,129,0.8)","rgba(239,68,68,0.8)"],
      borderColor: "rgba(255,255,255,0.1)", borderWidth: 1,
    }],
  };

  const revenueData = {
    labels: ["Antibiotics","Painkillers","Vitamins","Cardiology","Gastro","Antidiabetic"],
    datasets: [{
      label: "Revenue (?)",
      data: stats?.revenue_by_category || [4500,3200,2800,6100,1900,5300],
      backgroundColor: "rgba(124,58,237,0.7)", borderColor: "#7C3AED", borderWidth: 1, borderRadius: 6,
    }],
  };

  if (loading) return <div style={{ textAlign: "center", padding: "80px 0", fontSize: 18 }}>Loading admin data...</div>;

  return (
    <div style={{ minHeight: "100vh", padding: "40px 24px", maxWidth: 1400, margin: "0 auto" }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>Admin <span className="gradient-text">Dashboard</span></h1>
        <p style={{ color: "rgba(248,250,252,0.5)" }}>Complete platform analytics and management</p>
      </div>

      {/* Stat Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 20, marginBottom: 32 }}>
        <StatCard icon="??" label="Total Orders" value={stats?.total_orders || 0} color="#00D4FF" change={12} />
        <StatCard icon="??" label="Total Revenue" value={`?${(stats?.total_revenue || 0).toLocaleString()}`} color="#10B981" change={8} />
        <StatCard icon="??" label="Total Users" value={stats?.total_users || 0} color="#7C3AED" change={5} />
        <StatCard icon="??" label="Active Medicines" value={stats?.active_medicines || 0} color="#F59E0B" />
      </div>

      {/* Charts Row */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20, marginBottom: 32 }}>
        <div className="glass-card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20, color: "rgba(248,250,252,0.8)" }}>?? Orders — Last 7 Days</h3>
          <div style={{ height: 260 }}><Line data={ordersData} options={chartDefaults} /></div>
        </div>
        <div className="glass-card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20, color: "rgba(248,250,252,0.8)" }}>?? Order Status</h3>
          <div style={{ height: 260 }}><Doughnut data={statusData} options={{ ...chartDefaults, scales: undefined }} /></div>
        </div>
      </div>

      <div className="glass-card" style={{ padding: 24, marginBottom: 32 }}>
        <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20, color: "rgba(248,250,252,0.8)" }}>?? Revenue by Category</h3>
        <div style={{ height: 240 }}><Bar data={revenueData} options={chartDefaults} /></div>
      </div>

      {/* Users Table */}
      <div className="glass-card" style={{ padding: 24 }}>
        <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20, color: "rgba(248,250,252,0.8)" }}>?? User Management</h3>
        <div style={{ overflowX: "auto" }}>
          <table className="data-table">
            <thead>
              <tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Change Role</th></tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td style={{ fontWeight: 500 }}>{u.name}</td>
                  <td style={{ color: "rgba(248,250,252,0.6)" }}>{u.email}</td>
                  <td style={{ color: "rgba(248,250,252,0.4)" }}>{u.phone || "—"}</td>
                  <td><span style={{ color: u.role==="admin" ? "#F59E0B" : u.role==="doctor" ? "#00D4FF" : "#10B981", fontWeight: 600, fontSize: 13 }}>{u.role}</span></td>
                  <td>
                    <select value={u.role} onChange={e => changeRole(u.id, e.target.value)} className="input-field" style={{ padding: "4px 10px", fontSize: 12, maxWidth: 140 }}>
                      <option value="customer">customer</option>
                      <option value="doctor">doctor</option>
                      <option value="pharmacist">pharmacist</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
