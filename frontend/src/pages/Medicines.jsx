import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { medicineAPI } from "../services/api";

function Badge({ children, color }) {
  return <span className="badge" style={{ background: `${color}18`, color, border: `1px solid ${color}40`, fontSize: 11 }}>{children}</span>;
}

function AlternativesModal({ medicine, onClose }) {
  const [alts, setAlts] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    medicineAPI.getAlternatives(medicine.id)
      .then(r => setAlts(r.data.alternatives || []))
      .catch(() => toast.error("Could not fetch alternatives"))
      .finally(() => setLoading(false));
  }, [medicine.id]);
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
          <div>
            <h3 style={{ fontSize: 18, fontWeight: 700 }}>Generic Alternatives</h3>
            <p style={{ color: "rgba(248,250,252,0.5)", fontSize: 13, marginTop: 4 }}>AI-recommended generics for <strong style={{ color: "#00D4FF" }}>{medicine.name}</strong></p>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "rgba(248,250,252,0.5)", fontSize: 20, cursor: "pointer" }}>?</button>
        </div>
        {loading ? <div style={{ textAlign: "center", padding: 40, color: "rgba(248,250,252,0.4)" }}>?? AI analyzing...</div> :
          alts.length === 0 ? <p style={{ color: "rgba(248,250,252,0.5)", textAlign: "center", padding: 40 }}>No alternatives found.</p> :
          alts.map((alt, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 0", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 15 }}>{alt.name}</div>
                <div style={{ color: "rgba(248,250,252,0.4)", fontSize: 12, marginTop: 2 }}>{alt.manufacturer}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontWeight: 700, color: "#10B981" }}>?{alt.price}</div>
                <div style={{ fontSize: 11, color: "#F59E0B", marginTop: 2 }}>Save {alt.savings}%</div>
              </div>
            </div>
          ))
        }
      </div>
    </div>
  );
}

export default function Medicines() {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [selected, setSelected] = useState(null);

  const fetchMedicines = () => {
    setLoading(true);
    medicineAPI.getAll({ search, category })
      .then(r => setMedicines(r.data.medicines || r.data || []))
      .catch(() => toast.error("Failed to load medicines"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchMedicines(); }, [search, category]);

  return (
    <div style={{ minHeight: "100vh", padding: "40px 24px", maxWidth: 1280, margin: "0 auto" }}>
      {selected && <AlternativesModal medicine={selected} onClose={() => setSelected(null)} />}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>Medicine <span className="gradient-text">Catalog</span></h1>
        <p style={{ color: "rgba(248,250,252,0.5)" }}>Browse 10,000+ medicines with AI generic recommendations</p>
      </div>
      {/* Filters */}
      <div style={{ display: "flex", gap: 12, marginBottom: 32, flexWrap: "wrap" }}>
        <input className="input-field" placeholder="?? Search medicines..." value={search}
          onChange={e => setSearch(e.target.value)} style={{ maxWidth: 320 }} />
        <select className="input-field" value={category} onChange={e => setCategory(e.target.value)} style={{ maxWidth: 200 }}>
          <option value="">All Categories</option>
          <option value="antibiotics">Antibiotics</option>
          <option value="painkillers">Painkillers</option>
          <option value="vitamins">Vitamins</option>
          <option value="antidiabetic">Antidiabetic</option>
          <option value="cardiology">Cardiology</option>
          <option value="gastro">Gastroenterology</option>
        </select>
      </div>
      {/* Grid */}
      {loading ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 20 }}>
          {[...Array(8)].map((_, i) => <div key={i} className="skeleton" style={{ height: 220, borderRadius: 16 }} />)}
        </div>
      ) : medicines.length === 0 ? (
        <div style={{ textAlign: "center", padding: "80px 0", color: "rgba(248,250,252,0.3)" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>??</div>
          <p style={{ fontSize: 18 }}>No medicines found</p>
          <p style={{ fontSize: 14, marginTop: 8 }}>Try adjusting your search</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 20 }}>
          {medicines.map((m) => (
            <div key={m.id} className="glass-card" style={{ padding: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                <div style={{ fontSize: 32 }}>??</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {m.requires_prescription && <Badge color="#F59E0B">Rx</Badge>}
                  {m.stock > 0 ? <Badge color="#10B981">In Stock</Badge> : <Badge color="#EF4444">Out of Stock</Badge>}
                </div>
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>{m.name}</h3>
              <p style={{ fontSize: 13, color: "rgba(248,250,252,0.4)", marginBottom: 4 }}>{m.brand}</p>
              {m.generic_name && <p style={{ fontSize: 12, color: "#00D4FF", marginBottom: 12 }}>Generic: {m.generic_name}</p>}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <span style={{ fontSize: 20, fontWeight: 700, color: "#10B981" }}>?{m.price}</span>
                <span style={{ fontSize: 12, color: "rgba(248,250,252,0.3)" }}>Stock: {m.stock}</span>
              </div>
              <button className="btn-secondary" onClick={() => setSelected(m)} style={{ width: "100%", justifyContent: "center", padding: "8px 16px", fontSize: 13 }}>
                ?? Generic Alternatives
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
