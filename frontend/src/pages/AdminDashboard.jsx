import React, { useEffect, useState } from "react";
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler } from "chart.js";
import { Line, Doughnut, Bar } from "react-chartjs-2";
import toast from "react-hot-toast";
import { Package, IndianRupee, Users, Pill } from "lucide-react";
import { adminAPI } from "../services/api";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler);

const chartDefaults = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { labels: { color: "rgba(248,250,252,0.7)", font: { family: "Inter" } } } },
  scales: {
    x: { grid: { color: "rgba(255,255,255,0.05)" }, ticks: { color: "rgba(248,250,252,0.5)" } },
    y: { grid: { color: "rgba(255,255,255,0.05)" }, ticks: { color: "rgba(248,250,252,0.5)" }, beginAtZero: true },
  },
};

function StatCard({ Icon, label, value, color }) {
  return (
    <div className="glass-card" style={{ padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 12, color: "rgba(248,250,252,0.5)", textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 8 }}>{label}</div>
          <div style={{ fontSize: 30, fontWeight: 800, color }}>{value}</div>
        </div>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: `${color}18`, display: "flex", alignItems: "center", justifyContent: "center", color }}>
          <Icon size={22} />
        </div>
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
        setStats(statsRes.data?.data || statsRes.data);
        setUsers(usersRes.data?.data || usersRes.data?.users || []);
      })
      .catch(() => toast.error("Failed to load admin data"))
      .finally(() => setLoading(false));
  }, []);

  const changeRole = async (userId, role) => {
    try {
      await adminAPI.updateUserRole(userId, role);
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role } : u));
      toast.success("Role updated!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update role");
    }
  };

  if (loading) return <div style={{ textAlign: "center", padding: "80px 0", fontSize: 18 }}>Loading admin data...</div>;

  const totalUsers = users.length || (stats?.usersByRole || []).reduce((sum, r) => sum + Number(r.count || 0), 0);

  const daysData = stats?.ordersLast7Days || [];
  const ordersData = {
    labels: daysData.length ? daysData.map(d => new Date(d.date).toLocaleDateString()) : ["No orders yet"],
    datasets: [{
      label: "Orders",
      fill: true,
      data: daysData.length ? daysData.map(d => Number(d.count)) : [0],
      borderColor: "#00D4FF",
      backgroundColor: "rgba(0,212,255,0.08)",
      pointBackgroundColor: "#00D4FF",
      tension: 0.4,
    }],
  };

  const statusRows = stats?.ordersByStatus || [];
  const statusData = {
    labels: statusRows.length ? statusRows.map(s => s.status) : ["No orders"],
    datasets: [{
      data: statusRows.length ? statusRows.map(s => Number(s.count)) : [1],
      backgroundColor: ["rgba(245,158,11,0.8)", "rgba(0,212,255,0.8)", "rgba(124,58,237,0.8)", "rgba(16,185,129,0.8)", "rgba(239,68,68,0.8)"],
      borderColor: "rgba(255,255,255,0.1)",
      borderWidth: 1,
    }],
  };

  const roleRows = stats?.usersByRole || [];
  const rolesChartData = {
    labels: roleRows.length ? roleRows.map(r => r.role) : ["admin"],
    datasets: [{
      label: "Users by Role",
      data: roleRows.length ? roleRows.map(r => Number(r.count)) : [1],
      backgroundColor: "rgba(124,58,237,0.7)",
      borderColor: "#7C3AED",
      borderWidth: 1,
      borderRadius: 6,
    }],
  };

  return (
    <div style={{ minHeight: "100vh", padding: "40px 24px", maxWidth: 1400, margin: "0 auto" }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>Admin <span className="gradient-text">Dashboard</span></h1>
        <p style={{ color: "rgba(248,250,252,0.5)" }}>Complete platform analytics and management</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 20, marginBottom: 32 }}>
        <StatCard Icon={Package} label="Total Orders" value={stats?.totalOrders ?? 0} color="#00D4FF" />
        <StatCard Icon={IndianRupee} label="Total Revenue" value={`₹${Number(stats?.totalRevenue ?? 0).toLocaleString()}`} color="#10B981" />
        <StatCard Icon={Users} label="Total Users" value={totalUsers} color="#7C3AED" />
        <StatCard Icon={Pill} label="Active Medicines" value={stats?.totalMedicines ?? 0} color="#F59E0B" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))", gap: 20, marginBottom: 32 }}>
        <div className="glass-card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20, color: "rgba(248,250,252,0.8)" }}>Orders - Last 7 Days</h3>
          <div style={{ height: 260 }}><Line data={ordersData} options={chartDefaults} /></div>
        </div>
        <div className="glass-card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20, color: "rgba(248,250,252,0.8)" }}>Order Status</h3>
          <div style={{ height: 260 }}><Doughnut data={statusData} options={{ ...chartDefaults, scales: undefined }} /></div>
        </div>
      </div>

      <div className="glass-card" style={{ padding: 24, marginBottom: 32 }}>
        <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20, color: "rgba(248,250,252,0.8)" }}>Users by Role</h3>
        <div style={{ height: 240 }}><Bar data={rolesChartData} options={chartDefaults} /></div>
      </div>

      <div className="glass-card" style={{ padding: 24 }}>
        <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20, color: "rgba(248,250,252,0.8)" }}>User Management</h3>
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
                  <td style={{ color: "rgba(248,250,252,0.45)" }}>{u.phone || "-"}</td>
                  <td><span style={{ color: u.role==="admin" ? "#F59E0B" : u.role==="doctor" ? "#00D4FF" : "#10B981", fontWeight: 600, fontSize: 13 }}>{u.role}</span></td>
                  <td>
                    <select value={u.role} onChange={e => changeRole(u.id, e.target.value)} className="input-field" style={{ padding: "4px 10px", fontSize: 12, maxWidth: 140, backgroundColor: "#141422" }}>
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