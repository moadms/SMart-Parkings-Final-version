"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import toast from "react-hot-toast";

const API = "http://localhost:8081/api";

const THEME = {
  bg: "linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)",
  surface: "#1e293b",
  border: "rgba(255,255,255,0.06)",
  text: "#f8fafc",
  muted: "#94a3b8",
  faint: "#64748b",
  accent: "#3b82f6",
  green: "#10b981",
  red: "#ef4444",
  cardRadius: "16px",
  btnRadius: "10px",
  inputBg: "rgba(255,255,255,0.04)",
  inputBorder: "#334155",
};

const VEHICULE_TYPES = [
  { value: "STANDARD", label: "Standard" },
  { value: "HANDICAP", label: "Handicap" },
  { value: "ELECTRIQUE", label: "Électrique" },
  { value: "VIP", label: "VIP" },
  { value: "MOTO", label: "Moto" },
];

function IconArrowLeft({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
    </svg>
  );
}
function IconLayers({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" />
    </svg>
  );
}
function IconTag({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" /><line x1="7" y1="7" x2="7.01" y2="7" />
    </svg>
  );
}
function IconPlus({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}
function IconSave({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" /><polyline points="17 21 17 13 7 13 7 21" /><polyline points="7 3 7 8 15 8" />
    </svg>
  );
}
function IconTrash({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  );
}

export default function TarifsPage() {
  const { id } = useParams();
  const router = useRouter();
  const [parking, setParking] = useState(null);
  const [tarifs, setTarifs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    typeVehicule: "STANDARD",
    prixHeure: "",
    prixJour: "",
    prixMois: "",
    reduction: "",
  });

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : "";

  const fetchData = async () => {
    try {
      const [pRes, tRes] = await Promise.all([
        fetch(`${API}/parkings/${id}`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API}/tarifs/parking/${id}`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      if (pRes.ok) setParking(await pRes.json());
      if (tRes.ok) setTarifs(await tRes.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!id) return;
    fetchData();
  }, [id, token]);

  const resetForm = () => {
    setForm({ typeVehicule: "STANDARD", prixHeure: "", prixJour: "", prixMois: "", reduction: "" });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.prixHeure || !form.prixJour || !form.prixMois) {
      toast.error("Les 3 prix sont obligatoires");
      return;
    }

    if (!editingId && tarifs.some((t) => t.typeVehicule === form.typeVehicule)) {
      toast.error("Un tarif pour ce type de véhicule existe déjà");
      return;
    }

    setSaving(true);
    const payload = {
      parkingId: Number(id),
      typeVehicule: form.typeVehicule,
      prixHeure: Number(form.prixHeure),
      prixJour: Number(form.prixJour),
      prixMois: Number(form.prixMois),
      reduction: form.reduction ? Number(form.reduction) : null,
    };

    try {
      const url = editingId ? `${API}/tarifs/${editingId}` : `${API}/tarifs`;
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        toast.success(editingId ? "Tarif mis à jour" : "Tarif créé");
        resetForm();
        await fetchData();
      } else {
        const err = await res.text();
        toast.error(`Erreur: ${err || res.status}`);
      }
    } catch (e) {
      toast.error("Erreur réseau");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (tarifId) => {
    if (!confirm("Supprimer ce tarif ?")) return;
    try {
      const res = await fetch(`${API}/tarifs/${tarifId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        toast.success("Tarif supprimé");
        setTarifs((prev) => prev.filter((t) => t.id !== tarifId));
      } else {
        toast.error("Erreur suppression");
      }
    } catch (e) {
      toast.error("Erreur réseau");
    }
  };

  const startEdit = (t) => {
    setEditingId(t.id);
    setForm({
      typeVehicule: t.typeVehicule || "STANDARD",
      prixHeure: t.prixHeure ?? "",
      prixJour: t.prixJour ?? "",
      prixMois: t.prixMois ?? "",
      reduction: t.reduction ?? "",
    });
  };

  const logout = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      localStorage.removeItem("userId");
      window.location.href = "/login";
    }
  };

  if (loading) {
    return (
      <main style={{ minHeight: "100vh", color: THEME.text, position: "relative", paddingTop: "5rem", fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif" }}>
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: "url('/images/hero-illustration.png') center/cover no-repeat", zIndex: -2 }} />
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(11,17,32,0.88)', zIndex: -1 }} />
        <HeaderSimple logout={logout} id={id} />
        <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "3rem 2rem", color: THEME.muted }}>Chargement...</div>
      </main>
    );
  }

  return (
    <main style={{ minHeight: "100vh", color: THEME.text, position: "relative", paddingTop: "5rem", paddingBottom: "3rem", fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif" }}>
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: "url('/images/hero-illustration.png') center/cover no-repeat", zIndex: -2 }} />
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(11,17,32,0.88)', zIndex: -1 }} />
      <HeaderSimple logout={logout} id={id} />

      <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "2rem" }}>
        {/* Breadcrumb */}
        <div style={{ marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.8rem", color: THEME.faint }}>
          <Link href="/admin/dashboard" style={{ color: THEME.muted, textDecoration: "none" }}>Tableau de bord</Link>
          <span>/</span>
          <Link href={`/admin/parking/${id}`} style={{ color: THEME.muted, textDecoration: "none" }}>{parking?.nom || "Parking"}</Link>
          <span>/</span>
          <span style={{ color: THEME.text }}>Tarifs</span>
        </div>

        {/* Title */}
        <div style={{ marginBottom: "2rem" }}>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 800, color: THEME.text, marginBottom: "0.25rem" }}>Tarifs — {parking?.nom}</h1>
          <div style={{ fontSize: "0.9rem", color: THEME.muted }}>Gérez les tarifs par type de véhicule</div>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: "0.5rem", marginBottom: "2rem", borderBottom: `1px solid ${THEME.border}`, paddingBottom: "0.5rem" }}>
          <Link href={`/admin/parking/${id}`} style={{ textDecoration: "none" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.6rem 1.2rem", borderRadius: "8px", color: THEME.muted, fontSize: "0.85rem", fontWeight: 600, cursor: "pointer" }}>
              <IconLayers size={18} /> Étages
            </div>
          </Link>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.6rem 1.2rem", borderRadius: "8px", background: "rgba(59,130,246,0.15)", color: "#60a5fa", fontSize: "0.85rem", fontWeight: 600 }}>
            <IconTag size={18} /> Tarifs
          </div>
        </div>

        {/* Content Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "380px 1fr", gap: "2rem" }}>
          {/* Form Card */}
          <div style={{ background: THEME.surface, borderRadius: THEME.cardRadius, border: `1px solid ${THEME.border}`, padding: "1.5rem", height: "fit-content" }}>
            <h3 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "1.25rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <IconTag size={18} color={THEME.accent} />
              {editingId ? "Modifier le tarif" : "Nouveau tarif"}
            </h3>
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, color: THEME.muted, marginBottom: "0.35rem" }}>Type de véhicule</label>
                <select
                  value={form.typeVehicule}
                  onChange={(e) => setForm((f) => ({ ...f, typeVehicule: e.target.value }))}
                  style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "8px", border: `1px solid ${THEME.inputBorder}`, background: THEME.inputBg, color: "#111", fontSize: "0.85rem", outline: "none" }}
                >
                  {VEHICULE_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, color: THEME.muted, marginBottom: "0.35rem" }}>Prix Heure (MAD)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.prixHeure}
                  onChange={(e) => setForm((f) => ({ ...f, prixHeure: e.target.value }))}
                  style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "8px", border: `1px solid ${THEME.inputBorder}`, background: THEME.inputBg, color: "#111", fontSize: "0.85rem", outline: "none" }}
                  required
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, color: THEME.muted, marginBottom: "0.35rem" }}>Prix Jour (MAD)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.prixJour}
                  onChange={(e) => setForm((f) => ({ ...f, prixJour: e.target.value }))}
                  style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "8px", border: `1px solid ${THEME.inputBorder}`, background: THEME.inputBg, color: "#111", fontSize: "0.85rem", outline: "none" }}
                  required
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, color: THEME.muted, marginBottom: "0.35rem" }}>Prix Mois (MAD)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.prixMois}
                  onChange={(e) => setForm((f) => ({ ...f, prixMois: e.target.value }))}
                  style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "8px", border: `1px solid ${THEME.inputBorder}`, background: THEME.inputBg, color: "#111", fontSize: "0.85rem", outline: "none" }}
                  required
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, color: THEME.muted, marginBottom: "0.35rem" }}>Réduction (%)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  value={form.reduction}
                  onChange={(e) => setForm((f) => ({ ...f, reduction: e.target.value }))}
                  style={{ width: "100%", padding: "0.55rem 0.75rem", borderRadius: "8px", border: `1px solid ${THEME.inputBorder}`, background: THEME.inputBg, color: "#111", fontSize: "0.85rem", outline: "none" }}
                  placeholder="0"
                />
              </div>
              <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.5rem" }}>
                <button
                  type="submit"
                  disabled={saving}
                  style={{ flex: 1, padding: "0.65rem", border: "none", borderRadius: THEME.btnRadius, background: THEME.accent, color: "#fff", fontWeight: 600, fontSize: "0.85rem", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", opacity: saving ? 0.6 : 1 }}
                >
                  <IconSave size={16} /> {saving ? "Enregistrement..." : (editingId ? "Mettre à jour" : "Créer")}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    style={{ padding: "0.65rem 1rem", border: `1px solid ${THEME.border}`, borderRadius: THEME.btnRadius, background: "transparent", color: THEME.muted, fontWeight: 600, fontSize: "0.85rem", cursor: "pointer" }}
                  >
                    Annuler
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* List Card */}
          <div style={{ background: THEME.surface, borderRadius: THEME.cardRadius, border: `1px solid ${THEME.border}`, padding: "1.5rem" }}>
            <h3 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "1.25rem" }}>Tarifs existants ({tarifs.length})</h3>
            {tarifs.length === 0 ? (
              <div style={{ textAlign: "center", padding: "3rem 1rem", color: THEME.faint }}>
                Aucun tarif configuré pour ce parking.
                <div style={{ fontSize: "0.8rem", marginTop: "0.5rem" }}>Créez votre premier tarif à gauche.</div>
              </div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
                  <thead>
                    <tr style={{ borderBottom: `1px solid ${THEME.border}` }}>
                      <th style={{ textAlign: "left", padding: "0.75rem 0.5rem", color: THEME.muted, fontWeight: 600 }}>Type</th>
                      <th style={{ textAlign: "right", padding: "0.75rem 0.5rem", color: THEME.muted, fontWeight: 600 }}>Heure</th>
                      <th style={{ textAlign: "right", padding: "0.75rem 0.5rem", color: THEME.muted, fontWeight: 600 }}>Jour</th>
                      <th style={{ textAlign: "right", padding: "0.75rem 0.5rem", color: THEME.muted, fontWeight: 600 }}>Mois</th>
                      <th style={{ textAlign: "right", padding: "0.75rem 0.5rem", color: THEME.muted, fontWeight: 600 }}>Réduc.</th>
                      <th style={{ textAlign: "center", padding: "0.75rem 0.5rem", color: THEME.muted, fontWeight: 600 }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {tarifs.map((t) => (
                      <tr key={t.id} style={{ borderBottom: `1px solid ${THEME.border}` }}>
                        <td style={{ padding: "0.75rem 0.5rem", fontWeight: 600 }}>{t.typeVehicule}</td>
                        <td style={{ padding: "0.75rem 0.5rem", textAlign: "right", color: THEME.muted }}>{t.prixHeure?.toFixed(2)} MAD</td>
                        <td style={{ padding: "0.75rem 0.5rem", textAlign: "right", color: THEME.muted }}>{t.prixJour?.toFixed(2)} MAD</td>
                        <td style={{ padding: "0.75rem 0.5rem", textAlign: "right", color: THEME.muted }}>{t.prixMois?.toFixed(2)} MAD</td>
                        <td style={{ padding: "0.75rem 0.5rem", textAlign: "right", color: t.reduction ? THEME.green : THEME.muted }}>
                          {t.reduction ? `${t.reduction}%` : "—"}
                        </td>
                        <td style={{ padding: "0.75rem 0.5rem", textAlign: "center" }}>
                          <div style={{ display: "flex", gap: "0.4rem", justifyContent: "center" }}>
                            <button
                              onClick={() => startEdit(t)}
                              style={{ padding: "0.35rem 0.6rem", border: `1px solid ${THEME.inputBorder}`, borderRadius: "6px", background: "transparent", color: THEME.accent, fontSize: "0.75rem", fontWeight: 600, cursor: "pointer" }}
                            >
                              Modifier
                            </button>
                            <button
                              onClick={() => handleDelete(t.id)}
                              style={{ padding: "0.35rem 0.6rem", border: "none", borderRadius: "6px", background: "rgba(239,68,68,0.1)", color: THEME.red, fontSize: "0.75rem", fontWeight: 600, cursor: "pointer" }}
                            >
                              <IconTrash size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

function HeaderSimple({ logout, id }) {
  return (
    <header style={{ position: "fixed", top: 0, left: 0, width: "100%", zIndex: 200, padding: "0 2rem", display: "flex", alignItems: "center", justifyContent: "space-between", height: "64px", background: "rgba(15,23,42,0.85)", backdropFilter: "blur(16px)", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
        <Image src="/images/logo.png" alt="Smart Parking" width={36} height={32} priority />
        <span style={{ fontWeight: 700, fontSize: "1.05rem", color: "#f8fafc" }}>Smart Parking</span>
      </div>
      <nav style={{ display: "flex", gap: "2rem", alignItems: "center" }}>
        <Link href="/" style={{ color: "#94a3b8", textDecoration: "none", fontSize: "0.875rem", fontWeight: 500 }}>Accueil</Link>
        <Link href="/admin/dashboard" style={{ color: "#94a3b8", textDecoration: "none", fontSize: "0.875rem", fontWeight: 500 }}>Tableau de bord</Link>
        <Link href={`/admin/parking/${id}`} style={{ color: "#94a3b8", textDecoration: "none", fontSize: "0.875rem", fontWeight: 500 }}>Parking</Link>
        <button onClick={logout} style={{ padding: "0.4rem 1rem", border: "1px solid rgba(255,255,255,0.15)", borderRadius: "6px", color: "#f8fafc", background: "none", fontSize: "0.8rem", fontWeight: 600, cursor: "pointer" }}>Déconnexion</button>
      </nav>
    </header>
  );
}
