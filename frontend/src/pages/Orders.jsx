import React, { useState, useEffect, useRef } from "react";
import toast from "react-hot-toast";
import { io } from "socket.io-client";
import { Package, Upload, ArrowRight, Trash2 } from "lucide-react";
import { orderAPI, medicineAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";

const STATUS_OPTIONS = ["pending", "confirmed", "dispensing", "out_for_delivery", "delivered", "cancelled"];

const STATUS_CONFIG = {
  pending:          { color: "#F59E0B", label: "Pending" },
  confirmed:        { color: "#00D4FF", label: "Confirmed" },
  dispensing:       { color: "#7C3AED", label: "Dispensing" },
  out_for_delivery: { color: "#10B981", label: "Out for Delivery" },
  delivered:        { color: "#10B981", label: "Delivered" },
  cancelled:        { color: "#EF4444", label: "Cancelled" },
};

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || { color: "#666", label: status };
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "4px 12px", borderRadius: 20, background: `${cfg.color}18`, border: `1px solid ${cfg.color}40`, color: cfg.color, fontSize: 12, fontWeight: 600 }}>
      {cfg.label}
    </span>
  );
}

export default function Orders() {
  const { user, token } = useAuth();
  const isStaff = user?.role === "admin" || user?.role === "pharmacist";
  const [orders, setOrders] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem("carex_cart") || "[]"); } catch { return []; }
  });
  const [selectedMedId, setSelectedMedId] = useState("");
  const [loading, setLoading] = useState(true);
  const [file, setFile] = useState(null);
  const [notes, setNotes] = useState("");
  const [address, setAddress] = useState("");
  const [uploading, setUploading] = useState(false);
  const socketRef = useRef(null);

  const fetchOrders = () => {
    const req = isStaff ? orderAPI.getAll() : orderAPI.getMyOrders();
    req.then(r => setOrders(r.data?.data || r.data?.orders || []))
      .catch(() => toast.error("Failed to load orders"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrders();
    medicineAPI.getAll({ limit: 50 }).then(r => {
      const list = r.data?.data || [];
      setMedicines(list);
      if (list.length) setSelectedMedId(list[0].id);
    }).catch(() => {});

    const socketUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";
    socketRef.current = io(socketUrl, { auth: { token } });
    socketRef.current.on("connect", () => {
      if (user?.id) socketRef.current.emit("join", user.id);
      if (isStaff) socketRef.current.emit("join:admin");
    });
    socketRef.current.on("order:status_update", ({ orderId, status, message }) => {
      toast.success(`Order ${String(orderId).slice(0, 8)}: ${message || status}`, { duration: 5000 });
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
    });
    return () => socketRef.current?.disconnect();
  }, []);

  const clearCartItem = (id) => {
    const next = cart.filter(i => i.medicine_id !== id);
    setCart(next);
    localStorage.setItem("carex_cart", JSON.stringify(next));
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!address.trim()) return toast.error("Delivery address is required");
    const itemsToOrder = cart.length > 0
      ? cart.map(i => ({ medicine_id: i.medicine_id, quantity: i.quantity }))
      : (selectedMedId ? [{ medicine_id: selectedMedId, quantity: 1 }] : []);
    if (itemsToOrder.length === 0 && !file) {
      return toast.error("Select a medicine or upload a prescription");
    }

    setUploading(true);
    const fd = new FormData();
    fd.append("delivery_address", address);
    fd.append("notes", notes);
    if (itemsToOrder.length > 0) fd.append("items", JSON.stringify(itemsToOrder));
    if (file) fd.append("prescription", file);
    try {
      await orderAPI.place(fd);
      toast.success("Order placed successfully!");
      setFile(null); setNotes(""); setAddress("");
      setCart([]);
      localStorage.removeItem("carex_cart");
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to place order");
    } finally { setUploading(false); }
  };

  const handleStatusChange = async (orderId, status) => {
    try {
      await orderAPI.updateStatus(orderId, { status });
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
      toast.success(`Updated order status to ${status}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update status");
    }
  };

  return (
    <div style={{ minHeight: "100vh", padding: "40px 24px", maxWidth: 1280, margin: "0 auto" }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>{isStaff ? "Manage" : "My"} <span className="gradient-text">Orders</span></h1>
      <p style={{ color: "rgba(248,250,252,0.5)", marginBottom: 32 }}>Real-time order tracking with Socket.io live updates</p>

      {(user?.role === "customer" || user?.role === "doctor" || user?.role === "admin") && (
        <div className="glass-card" style={{ padding: 28, marginBottom: 32 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>Place New Order</h2>
          {cart.length > 0 && (
            <div style={{ marginBottom: 16, padding: 14, borderRadius: 10, background: "rgba(0,212,255,0.06)", border: "1px solid rgba(0,212,255,0.2)" }}>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8, color: "#00D4FF" }}>Cart Items</div>
              {cart.map(item => (
                <div key={item.medicine_id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13, padding: "4px 0" }}>
                  <span>{item.name} × {item.quantity} (₹{(item.price * item.quantity).toFixed(2)})</span>
                  <button type="button" onClick={() => clearCartItem(item.medicine_id)} style={{ background: "none", border: "none", color: "#EF4444", cursor: "pointer" }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
          <form onSubmit={handlePlaceOrder} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            {cart.length === 0 && (
              <div style={{ gridColumn: "1/-1" }}>
                <label style={{ display: "block", fontSize: 13, color: "rgba(248,250,252,0.7)", marginBottom: 6 }}>Select Medicine</label>
                <select className="input-field" value={selectedMedId} onChange={e => setSelectedMedId(e.target.value)} style={{ backgroundColor: "#141422" }}>
                  {medicines.map(m => (
                    <option key={m.id} value={m.id}>{m.name} ({m.brand}) — ₹{m.price}</option>
                  ))}
                </select>
              </div>
            )}
            <div style={{ gridColumn: "1/-1" }}>
              <label style={{ display: "block", fontSize: 13, color: "rgba(248,250,252,0.7)", marginBottom: 6 }}>Delivery Address *</label>
              <input className="input-field" placeholder="Full delivery address" value={address} onChange={e => setAddress(e.target.value)} required />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13, color: "rgba(248,250,252,0.7)", marginBottom: 6 }}>Prescription (optional)</label>
              <div style={{ border: "2px dashed rgba(0,212,255,0.3)", borderRadius: 10, padding: 20, textAlign: "center", cursor: "pointer", background: file ? "rgba(0,212,255,0.05)" : "transparent" }}
                onClick={() => document.getElementById("presc-upload").click()}>
                <input id="presc-upload" type="file" accept="image/*,application/pdf" style={{ display: "none" }} onChange={e => setFile(e.target.files[0])} />
                <Upload size={22} color="#00D4FF" style={{ marginBottom: 8 }} />
                <div style={{ fontSize: 13, color: file ? "#00D4FF" : "rgba(248,250,252,0.45)" }}>{file ? file.name : "Click to upload prescription (JPG/PNG/PDF)"}</div>
              </div>
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13, color: "rgba(248,250,252,0.7)", marginBottom: 6 }}>Notes (optional)</label>
              <textarea className="input-field" placeholder="Special instructions for pharmacist..." value={notes} onChange={e => setNotes(e.target.value)} style={{ height: 100, resize: "vertical" }} />
            </div>
            <div style={{ gridColumn: "1/-1" }}>
              <button type="submit" className="btn-primary" disabled={uploading} style={{ opacity: uploading ? 0.7 : 1 }}>
                {uploading ? "Placing order..." : <>Place Order <ArrowRight size={16} /></>}
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {[...Array(3)].map((_, i) => <div key={i} className="skeleton" style={{ height: 120, borderRadius: 16 }} />)}
        </div>
      ) : orders.length === 0 ? (
        <div style={{ textAlign: "center", padding: "80px 0", color: "rgba(248,250,252,0.4)" }}>
          <Package size={48} style={{ marginBottom: 16, opacity: 0.5 }} />
          <p style={{ fontSize: 18 }}>No orders yet</p>
          <p style={{ fontSize: 14, marginTop: 8 }}>Place your first order above</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {orders.map(order => (
            <div key={order.id} className="glass-card" style={{ padding: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8, flexWrap: "wrap" }}>
                    <span style={{ fontSize: 16, fontWeight: 700 }}>Order #{String(order.id).slice(0, 8)}</span>
                    <StatusBadge status={order.status} />
                    {order.customer_name && <span style={{ fontSize: 13, color: "rgba(248,250,252,0.55)" }}>{order.customer_name}</span>}
                  </div>
                  <div style={{ fontSize: 13, color: "rgba(248,250,252,0.5)" }}>
                    {order.delivery_address} • {new Date(order.created_at).toLocaleString()}
                  </div>
                  {order.notes && <div style={{ fontSize: 12, color: "rgba(248,250,252,0.4)", marginTop: 4 }}>Note: {order.notes}</div>}
                </div>
                <div style={{ textAlign: "right", display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
                  {order.total_amount !== null && order.total_amount !== undefined && (
                    <div style={{ fontSize: 18, fontWeight: 700, color: "#10B981" }}>₹{order.total_amount}</div>
                  )}
                  {order.prescription_url && <div style={{ fontSize: 12, color: "#00D4FF" }}>Prescription attached</div>}
                  {isStaff && (
                    <select className="input-field" value={order.status} onChange={e => handleStatusChange(order.id, e.target.value)}
                      style={{ padding: "4px 10px", fontSize: 12, width: 160, backgroundColor: "#141422" }}>
                      {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}