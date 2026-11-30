import React, { useState, useEffect, useRef } from "react";
import toast from "react-hot-toast";
import { io } from "socket.io-client";
import { orderAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";

const STATUS_CONFIG = {
  pending:          { color: "#F59E0B", label: "Pending",           icon: "?" },
  confirmed:        { color: "#00D4FF", label: "Confirmed",         icon: "?" },
  dispensing:       { color: "#7C3AED", label: "Dispensing",        icon: "??" },
  out_for_delivery: { color: "#10B981", label: "Out for Delivery",  icon: "??" },
  delivered:        { color: "#10B981", label: "Delivered",         icon: "??" },
  cancelled:        { color: "#EF4444", label: "Cancelled",         icon: "?" },
};

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || { color: "#666", label: status, icon: "•" };
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "4px 12px", borderRadius: 20, background: `${cfg.color}18`, border: `1px solid ${cfg.color}40`, color: cfg.color, fontSize: 12, fontWeight: 600 }}>
      {cfg.icon} {cfg.label}
    </span>
  );
}

export default function Orders() {
  const { user, token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [file, setFile] = useState(null);
  const [notes, setNotes] = useState("");
  const [address, setAddress] = useState("");
  const [uploading, setUploading] = useState(false);
  const socketRef = useRef(null);

  useEffect(() => {
    fetchOrders();
    socketRef.current = io(import.meta.env.VITE_API_URL || "http://localhost:5000", { auth: { token } });
    socketRef.current.on("connect", () => console.log("Socket connected"));
    socketRef.current.on("order:status_update", ({ orderId, status, message }) => {
      toast.success(`Order #${orderId}: ${message || status}`, { duration: 5000 });
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
    });
    return () => socketRef.current?.disconnect();
  }, []);

  const fetchOrders = () => {
    orderAPI.getMyOrders()
      .then(r => setOrders(r.data.orders || r.data || []))
      .catch(() => toast.error("Failed to load orders"))
      .finally(() => setLoading(false));
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!address) return toast.error("Delivery address is required");
    setUploading(true);
    const fd = new FormData();
    fd.append("delivery_address", address);
    fd.append("notes", notes);
    if (file) fd.append("prescription", file);
    try {
      await orderAPI.place(fd);
      toast.success("Order placed successfully!");
      setFile(null); setNotes(""); setAddress("");
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to place order");
    } finally { setUploading(false); }
  };

  return (
    <div style={{ minHeight: "100vh", padding: "40px 24px", maxWidth: 1280, margin: "0 auto" }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>My <span className="gradient-text">Orders</span></h1>
      <p style={{ color: "rgba(248,250,252,0.5)", marginBottom: 32 }}>Real-time order tracking with live updates</p>

      {/* Place Order Form */}
      {(user?.role === "customer" || user?.role === "doctor") && (
        <div className="glass-card" style={{ padding: 28, marginBottom: 32 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>?? Place New Order</h2>
          <form onSubmit={handlePlaceOrder} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div style={{ gridColumn: "1/-1" }}>
              <label style={{ display: "block", fontSize: 13, color: "rgba(248,250,252,0.7)", marginBottom: 6 }}>Delivery Address *</label>
              <input className="input-field" placeholder="Full delivery address" value={address} onChange={e => setAddress(e.target.value)} required />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13, color: "rgba(248,250,252,0.7)", marginBottom: 6 }}>Prescription (optional)</label>
              <div style={{ border: "2px dashed rgba(0,212,255,0.3)", borderRadius: 10, padding: 20, textAlign: "center", cursor: "pointer", background: file ? "rgba(0,212,255,0.05)" : "transparent" }}
                onClick={() => document.getElementById("presc-upload").click()}>
                <input id="presc-upload" type="file" accept="image/*,application/pdf" style={{ display: "none" }} onChange={e => setFile(e.target.files[0])} />
                <div style={{ fontSize: 24, marginBottom: 8 }}>??</div>
                <div style={{ fontSize: 13, color: file ? "#00D4FF" : "rgba(248,250,252,0.3)" }}>{file ? file.name : "Click to upload prescription"}</div>
              </div>
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13, color: "rgba(248,250,252,0.7)", marginBottom: 6 }}>Notes (optional)</label>
              <textarea className="input-field" placeholder="Special instructions for pharmacist..." value={notes} onChange={e => setNotes(e.target.value)} style={{ height: 100, resize: "vertical" }} />
            </div>
            <div style={{ gridColumn: "1/-1" }}>
              <button type="submit" className="btn-primary" disabled={uploading} style={{ opacity: uploading ? 0.7 : 1 }}>
                {uploading ? "Placing order..." : "Place Order ?"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Orders List */}
      {loading ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {[...Array(3)].map((_, i) => <div key={i} className="skeleton" style={{ height: 120, borderRadius: 16 }} />)}
        </div>
      ) : orders.length === 0 ? (
        <div style={{ textAlign: "center", padding: "80px 0", color: "rgba(248,250,252,0.3)" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>??</div>
          <p style={{ fontSize: 18 }}>No orders yet</p>
          <p style={{ fontSize: 14, marginTop: 8 }}>Place your first order above</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {orders.map(order => (
            <div key={order.id} className="glass-card" style={{ padding: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
                    <span style={{ fontSize: 16, fontWeight: 700 }}>Order #{order.id}</span>
                    <StatusBadge status={order.status} />
                  </div>
                  <div style={{ fontSize: 13, color: "rgba(248,250,252,0.4)" }}>
                    ?? {order.delivery_address} &nbsp;•&nbsp; ?? {new Date(order.created_at).toLocaleDateString()}
                  </div>
                  {order.notes && <div style={{ fontSize: 12, color: "rgba(248,250,252,0.3)", marginTop: 4 }}>Note: {order.notes}</div>}
                </div>
                <div style={{ textAlign: "right" }}>
                  {order.total_amount && <div style={{ fontSize: 18, fontWeight: 700, color: "#10B981" }}>?{order.total_amount}</div>}
                  {order.prescription_url && <div style={{ fontSize: 12, color: "#00D4FF", marginTop: 4 }}>?? Prescription attached</div>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

