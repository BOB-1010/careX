import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Pill, Bot, ShoppingCart, Search, X, ArrowRight } from "lucide-react";
import { medicineAPI } from "../services/api";

const CATEGORIES = [
  "Allergy",
  "Antibiotics",
  "Antifungal",
  "Cardiovascular",
  "Diabetes",
  "Gastrointestinal",
  "Mental Health",
  "Pain Relief",
  "Topical",
];

function Badge({ children, color }) {
  return <span className="badge" style={{ background: `${color}18`, color, border: `1px solid ${color}40`, fontSize: 11 }}>{children}</span>;
}

function AlternativesModal({ medicine, onClose }) {
  const [alts, setAlts] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    medicineAPI.getAlternatives(medicine.id)
      .then(r => setAlts(r.data?.alternatives || r.data?.data || []))
      .catch(() => toast.error("Could not fetch alternatives"))
      .finally(() => setLoading(false));
  }, [medicine.id]);
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
          <div>
            <h3 style={{ fontSize: 18, fontWeight: 700 }}>Generic Alternatives</h3>
            <p style={{ color: "rgba(248,250,252,0.5)", fontSize: 13, marginTop: 4 }}>
              AI-recommended generics for <strong style={{ color: "#00D4FF" }}>{medicine.name}</strong>
            </p>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "rgba(248,250,252,0.6)", cursor: "pointer" }}>
            <X size={20} />
          </button>
        </div>
        {loading ? (
          <div style={{ textAlign: "center", padding: 40, color: "rgba(248,250,252,0.5)" }}>Analyzing generic equivalents...</div>
        ) : alts.length === 0 ? (
          <p style={{ color: "rgba(248,250,252,0.5)", textAlign: "center", padding: 40 }}>No generic alternatives found for this medicine.</p>
        ) : (
          alts.map((alt, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 0", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 15 }}>{alt.name}</div>
                <div style={{ color: "rgba(248,250,252,0.45)", fontSize: 12, marginTop: 2 }}>{alt.manufacturer}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontWeight: 700, color: "#10B981" }}>₹{alt.price}</div>
                <div style={{ fontSize: 11, color: "#F59E0B", marginTop: 2 }}>Save {alt.savings}%</div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function Medicines() {
  const navigate = useNavigate();
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [selected, setSelected] = useState(null);
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem("carex_cart") || "[]"); } catch { return []; }
  });

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (search) params.search = search;
    if (category) params.category = category;
    medicineAPI.getAll(params)
      .then(r => setMedicines(r.data?.data || r.data?.medicines || []))
      .catch(() => toast.error("Failed to load medicines"))
      .finally(() => setLoading(false));
  }, [search, category]);

  const addToCart = (med) => {
    setCart(prev => {
      const existing = prev.find(i => i.medicine_id === med.id);
      const next = existing
        ? prev.map(i => i.medicine_id === med.id ? { ...i, quantity: i.quantity + 1 } : i)
        : [...prev, { medicine_id: med.id, name: med.name, price: Number(med.price), quantity: 1 }];
      localStorage.setItem("carex_cart", JSON.stringify(next));
      return next;
    });
    toast.success(`Added ${med.name} to cart`);
  };

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div style={{ minHeight: "100vh", padding: "40px 24px", maxWidth: 1280, margin: "0 auto" }}>
      {selected && <AlternativesModal medicine={selected} onClose={() => setSelected(null)} />}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 16, marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>Medicine <span className="gradient-text">Catalog</span></h1>
          <p style={{ color: "rgba(248,250,252,0.5)" }}>Browse medicines with AI generic recommendations</p>
        </div>
        {cartCount > 0 && (
          <button className="btn-primary" onClick={() => navigate("/orders")} style={{ padding: "10px 20px", fontSize: 14 }}>
            <ShoppingCart size={16} /> Checkout ({cartCount}) <ArrowRight size={16} />
          </button>
        )}
      </div>

      <div style={{ display: "flex", gap: 12, marginBottom: 32, flexWrap: "wrap" }}>
        <div style={{ position: "relative", flex: "1 1 260px", maxWidth: 340 }}>
          <Search size={16} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "rgba(248,250,252,0.4)" }} />
          <input className="input-field" placeholder="Search medicines..." value={search}
            onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 40 }} />
        </div>
        <select className="input-field" value={category} onChange={e => setCategory(e.target.value)} style={{ maxWidth: 220, backgroundColor: "#141422" }}>
          <option value="">All Categories</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {loading ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 20 }}>
          {[...Array(8)].map((_, i) => <div key={i} className="skeleton" style={{ height: 220, borderRadius: 16 }} />)}
        </div>
      ) : medicines.length === 0 ? (
        <div style={{ textAlign: "center", padding: "80px 0", color: "rgba(248,250,252,0.4)" }}>
          <Pill size={48} style={{ marginBottom: 16, opacity: 0.5 }} />
          <p style={{ fontSize: 18 }}>No medicines found</p>
          <p style={{ fontSize: 14, marginTop: 8 }}>Try adjusting your search or category filter</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 20 }}>
          {medicines.map((m) => (
            <div key={m.id} className="glass-card" style={{ padding: 24, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                  <div style={{ width: 42, height: 42, borderRadius: 12, background: "rgba(0,212,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#00D4FF" }}>
                    <Pill size={22} />
                  </div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {Boolean(m.requires_prescription) && <Badge color="#F59E0B">Rx</Badge>}
                    {m.stock > 0 ? <Badge color="#10B981">In Stock</Badge> : <Badge color="#EF4444">Out of Stock</Badge>}
                  </div>
                </div>
                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>{m.name}</h3>
                <p style={{ fontSize: 13, color: "rgba(248,250,252,0.45)", marginBottom: 4 }}>{m.brand} • {m.category}</p>
                {m.generic_name && <p style={{ fontSize: 12, color: "#00D4FF", marginBottom: 12 }}>Generic: {m.generic_name}</p>}
              </div>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                  <span style={{ fontSize: 20, fontWeight: 700, color: "#10B981" }}>₹{m.price}</span>
                  <span style={{ fontSize: 12, color: "rgba(248,250,252,0.4)" }}>Stock: {m.stock}</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <button className="btn-primary" onClick={() => addToCart(m)} disabled={m.stock <= 0} style={{ width: "100%", justifyContent: "center", padding: "8px 14px", fontSize: 13 }}>
                    <ShoppingCart size={15} /> Add to Cart
                  </button>
                  <button className="btn-secondary" onClick={() => setSelected(m)} style={{ width: "100%", justifyContent: "center", padding: "8px 14px", fontSize: 13 }}>
                    <Bot size={15} /> Generic Alternatives
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}