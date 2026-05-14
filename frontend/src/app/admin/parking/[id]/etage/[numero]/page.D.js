"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import toast from "react-hot-toast";

const API = "http://localhost:8080/api";

const COLORS = {
  bg: "#0f172a",
  surface: "#1e293b",
  card: "#1e293b",
  border: "rgba(255,255,255,0.06)",
  text: "#94a3b8",
  muted: "#64748b",
  heading: "#f8fafc",
  accent: "#3b82f6",
  accent2: "#10b981",
  green: "#10b981",
  yellow: "#f59e0b",
  red: "#ef4444",
  gray: "#475569",
  purple: "#8b5cf6",
  cyan: "#06b6d4",
  orange: "#f97316",
};

const STATUT_COLORS = {
  LIBRE: COLORS.green,
  RESERVEE: COLORS.yellow,
  OCCUPEE: COLORS.red,
  BLOQUEE: COLORS.gray,
};

const TYPE_SHORT = {
  STANDARD: "S",
  HANDICAP: "H",
  ELECTRIQUE: "E",
  VIP: "V",
  MOTO: "M",
};

const TYPE_BORDER = {
  STANDARD: "rgba(255,255,255,.75)",
  HANDICAP: "#c4b5fd",
  ELECTRIQUE: "#67e8f9",
  VIP: "#fdba74",
  MOTO: "#ddd6fe",
};

export default function EtageEditorPage() {
  const { id, numero } = useParams();
  const router = useRouter();
  const [parking, setParking] = useState(null);
  const [places, setPlaces] = useState([]);
  const [imagePlan, setImagePlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedKey, setSelectedKey] = useState(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [tool, setTool] = useState("select"); // select, draw, move
  const [zoom, setZoom] = useState(1);
  const [showLabels, setShowLabels] = useState(true);
  const [rowMode, setRowMode] = useState(false);
  const [rowClick1, setRowClick1] = useState(null);
  const [rowCount, setRowCount] = useState(10);
  const [rowGap, setRowGap] = useState(0);
  const [rowOrientation, setRowOrientation] = useState("horizontal"); // horizontal | vertical
  const containerRef = useRef(null);
  const dragRef = useRef(null);
  const [previewEl, setPreviewEl] = useState(null);

  // Mode simple vs avancé
  const [advancedMode, setAdvancedMode] = useState(false);
  const [simpleRowOpen, setSimpleRowOpen] = useState(false);
  const [simpleRowCount, setSimpleRowCount] = useState(10);
  const [simpleRowOrientation, setSimpleRowOrientation] = useState("horizontal");

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : "";
  const bloc = String(numero);

  const getKey = (p) => (p.id != null ? `db-${p.id}` : `tmp-${p._tmpId}`);

  const selectedPlace = useMemo(() => {
    if (!selectedKey) return null;
    return places.find((p) => getKey(p) === selectedKey) || null;
  }, [places, selectedKey]);

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  const relPt = (e) => {
    if (!containerRef.current) return { x: 0, y: 0 };
    const rc = containerRef.current.getBoundingClientRect();
    return {
      x: clamp((e.clientX - rc.left) / rc.width, 0, 1),
      y: clamp((e.clientY - rc.top) / rc.height, 0, 1),
    };
  };

  useEffect(() => {
    if (!id || !numero) return;
    setError(null);
    fetch(`${API}/parkings/${id}`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((data) => {
        setParking(data);
        if (data.planId) {
          fetch(`${API}/image-plans/plan/${data.planId}`, { headers: { Authorization: `Bearer ${token}` } })
            .then((r) => r.json())
            .then((imgs) => {
              const img = imgs.find((i) => i.etage === Number(numero));
              setImagePlan(img || null);
            });
        }
        fetch(`${API}/places/parking/${id}`, { headers: { Authorization: `Bearer ${token}` } })
          .then((r) => r.json())
          .then((allPlaces) => {
            const filtered = allPlaces.filter((p) => {
              if (p?.bloc != null) return String(p.bloc) === String(numero);
              return p?.numeroEtage === Number(numero);
            });
            setPlaces(filtered.map((p) => ({ ...p, _tmpId: null })));
            setDirty(false);
            setSelectedKey(null);
            setLoading(false);
          })
          .catch(() => { setLoading(false); });
      })
      .catch(() => { setError("Erreur lors du chargement"); setLoading(false); });
  }, [id, numero, token]);

  const addPlaceAtPct = (x, y, w = 6, h = 6) => {
    const tmpId = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const place = {
      id: null,
      _tmpId: tmpId,
      numero: `${places.length + 1}`,
      type: "STANDARD",
      statut: "LIBRE",
      bloc,
      reduction: null,
      posX: clamp(x, 0, 100 - w),
      posY: clamp(y, 0, 100 - h),
      posW: w,
      posH: h,
      posR: 0,
      parkingId: Number(id),
      numeroEtage: Number(numero),
    };
    setPlaces((prev) => [...prev, place]);
    setSelectedKey(getKey(place));
    setDirty(true);
  };

  const updatePlaceByKey = (key, updater) => {
    setPlaces((prev) => prev.map((p) => (getKey(p) === key ? updater(p) : p)));
    setDirty(true);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (!selectedKey) return;
      if (e.target.tagName === "INPUT" || e.target.tagName === "SELECT" || e.target.tagName === "TEXTAREA") return;
      const delta = e.shiftKey ? 45 : 15;
      if (e.key === "ArrowLeft" || e.key === "q" || e.key === "Q") {
        e.preventDefault();
        updatePlaceByKey(selectedKey, (p) => ({ ...p, posR: ((p.posR || 0) - delta + 360) % 360 }));
      } else if (e.key === "ArrowRight" || e.key === "e" || e.key === "E") {
        e.preventDefault();
        updatePlaceByKey(selectedKey, (p) => ({ ...p, posR: ((p.posR || 0) + delta) % 360 }));
      } else if (e.key === "r" || e.key === "R") {
        e.preventDefault();
        updatePlaceByKey(selectedKey, (p) => ({ ...p, posR: 0 }));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedKey]);

  const beginDrag = (e, key) => {
    e.stopPropagation();
    setSelectedKey(key);
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const p = places.find((x) => getKey(x) === key);
    if (!p) return;
    const mouseX = ((e.clientX - rect.left) / rect.width) * 100;
    const mouseY = ((e.clientY - rect.top) / rect.height) * 100;
    dragRef.current = {
      key, mode: "move",
      offsetX: mouseX - (p.posX || 0),
      offsetY: mouseY - (p.posY || 0),
    };
  };

  const beginResize = (e, key) => {
    e.stopPropagation();
    setSelectedKey(key);
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const p = places.find((x) => getKey(x) === key);
    if (!p) return;
    const mouseX = ((e.clientX - rect.left) / rect.width) * 100;
    const mouseY = ((e.clientY - rect.top) / rect.height) * 100;
    dragRef.current = {
      key, mode: "resize",
      startMouseX: mouseX, startMouseY: mouseY,
      startW: p.posW || 6, startH: p.posH || 6,
    };
  };

  useEffect(() => {
    const onMove = (e) => {
      if (!dragRef.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const mouseX = ((e.clientX - rect.left) / rect.width) * 100;
      const mouseY = ((e.clientY - rect.top) / rect.height) * 100;
      const { key, mode } = dragRef.current;
      if (mode === "move") {
        updatePlaceByKey(key, (p) => ({
          ...p,
          posX: clamp(mouseX - dragRef.current.offsetX, 0, 100 - (p.posW || 6)),
          posY: clamp(mouseY - dragRef.current.offsetY, 0, 100 - (p.posH || 6)),
        }));
      } else if (mode === "resize") {
        const dx = mouseX - dragRef.current.startMouseX;
        const dy = mouseY - dragRef.current.startMouseY;
        updatePlaceByKey(key, (p) => ({
          ...p,
          posW: clamp((dragRef.current.startW || 6) + dx, 2, 100 - (p.posX || 0)),
          posH: clamp((dragRef.current.startH || 6) + dy, 2, 100 - (p.posY || 0)),
        }));
      }
    };
    const onUp = () => { dragRef.current = null; };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => { window.removeEventListener("mousemove", onMove); window.removeEventListener("mouseup", onUp); };
  }, [places]);

  // Row mode preview on mousemove
  const handleOverlayMouseMove = (e) => {
    if (!rowMode || !rowClick1 || !previewEl) return;
    const pt = relPt(e);
    const x = Math.min(rowClick1.x, pt.x);
    const y = Math.min(rowClick1.y, pt.y);
    const w = Math.abs(pt.x - rowClick1.x);
    const h = Math.abs(pt.y - rowClick1.y);
    previewEl.style.cssText = `position:absolute;left:${x * 100}%;top:${y * 100}%;width:${w * 100}%;height:${h * 100}%;border:2px dashed #3b82f6;background:rgba(59,130,246,.08);pointer-events:none;z-index:30;border-radius:4px`;
  };

  const handleOverlayClick = (e) => {
    if (e.target !== containerRef.current && !e.target.classList.contains("board-image")) return;

    if (rowMode) {
      e.stopPropagation();
      const pt = relPt(e);
      if (!rowClick1) {
        setRowClick1(pt);
        const el = document.createElement("div");
        el.style.cssText = `position:absolute;left:${pt.x * 100}%;top:${pt.y * 100}%;width:0;height:0;border:2px dashed #3b82f6;background:rgba(59,130,246,.08);pointer-events:none;z-index:30;border-radius:4px`;
        containerRef.current.appendChild(el);
        setPreviewEl(el);
        return;
      }
      // Second click
      const x1 = Math.min(rowClick1.x, pt.x);
      const y1 = Math.min(rowClick1.y, pt.y);
      const x2 = Math.max(rowClick1.x, pt.x);
      const y2 = Math.max(rowClick1.y, pt.y);
      const W = x2 - x1;
      const H = y2 - y1;
      if (W < 0.03 || H < 0.02) {
        toast("Zone trop petite, recommencez");
        setRowClick1(null);
        if (previewEl) { previewEl.remove(); setPreviewEl(null); }
        return;
      }
      const count = parseInt(rowCount) || 10;
      const gapPct = (parseFloat(rowGap) || 0) / 100;
      if (rowOrientation === "vertical") {
        // Vertical: places stacked top-to-bottom, full width of selection
        if (gapPct > 0) {
          const gapStart = y1 + H * (0.5 - gapPct / 2);
          const gapEnd = y1 + H * (0.5 + gapPct / 2);
          const topH = gapStart - y1;
          const botH = y2 - gapEnd;
          const tCount = Math.round(count * topH / (topH + botH)) || 1;
          const bCount = count - tCount;
          const sh = topH / tCount;
          for (let i = 0; i < tCount; i++) addPlaceAtPct(x1 * 100, (y1 + i * sh) * 100, W * 100, (sh) * 100);
          const sh2 = botH / bCount;
          for (let i = 0; i < bCount; i++) addPlaceAtPct(x1 * 100, (gapEnd + i * sh2) * 100, W * 100, (sh2) * 100);
        } else {
          const sh = H / count;
          for (let i = 0; i < count; i++) addPlaceAtPct(x1 * 100, (y1 + i * sh) * 100, W * 100, (sh) * 100);
        }
      } else {
        // Horizontal: places stacked left-to-right, full height of selection
        if (gapPct > 0) {
          const gapStart = x1 + W * (0.5 - gapPct / 2);
          const gapEnd = x1 + W * (0.5 + gapPct / 2);
          const leftW = gapStart - x1;
          const rightW = x2 - gapEnd;
          const lCount = Math.round(count * leftW / (leftW + rightW)) || 1;
          const rCount = count - lCount;
          const sw = leftW / lCount;
          for (let i = 0; i < lCount; i++) addPlaceAtPct((x1 + i * sw) * 100, y1 * 100, (sw) * 100, H * 100);
          const sw2 = rightW / rCount;
          for (let i = 0; i < rCount; i++) addPlaceAtPct((gapEnd + i * sw2) * 100, y1 * 100, (sw2) * 100, H * 100);
        } else {
          const sw = W / count;
          for (let i = 0; i < count; i++) addPlaceAtPct((x1 + i * sw) * 100, y1 * 100, (sw) * 100, H * 100);
        }
      }
      if (previewEl) { previewEl.remove(); }
      setPreviewEl(null);
      setRowClick1(null);
      toast(`${count} places ajoutees !`, { icon: "✅" });
      return;
    }

    if (tool === "draw") {
      const pt = relPt(e);
      addPlaceAtPct(pt.x * 100, pt.y * 100, 6, 6);
      toast("Place ajoutée");
      return;
    }
    // select tool: clear selection on empty click
    if (tool === "select") {
      setSelectedKey(null);
    }
  };

  const deleteSelected = () => {
    if (!selectedPlace) return;
    if (!confirm("Supprimer cette place ?")) return;
    const key = selectedKey;
    setPlaces((prev) => prev.filter((p) => getKey(p) !== key));
    setSelectedKey(null);
    setDirty(true);
  };

  const renumber = () => {
    const sorted = [...places].sort((a, b) => (a.posY - b.posY) || (a.posX - b.posX));
    sorted.forEach((p, i) => { p.numero = String(i + 1); });
    setPlaces([...places]);
    setDirty(true);
    toast("Places renumerotees");
  };

  const saveAll = async () => {
    if (!parking) return;
    setSaving(true);
    setError(null);
    try {
      const payload = {
        parkingId: Number(id),
        bloc,
        places: places.map((p) => ({
          id: p.id ?? null,
          numero: p.numero,
          type: p.type,
          statut: p.statut,
          reduction: p.reduction ?? null,
          posX: p.posX,
          posY: p.posY,
          posW: p.posW,
          posH: p.posH,
          posR: p.posR ?? 0,
        })),
      };
      const res = await fetch(`${API}/places/batch`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Erreur lors de l'enregistrement");
      const saved = await res.json();
      setPlaces(saved.map((p) => ({ ...p, _tmpId: null })));
      setDirty(false);
      setSelectedKey(null);
      toast.success("Plan sauvegarde !");
    } catch (e) {
      setError(e?.message || "Erreur");
      toast.error("Erreur lors de la sauvegarde");
    } finally {
      setSaving(false);
    }
  };

  const applyBulk = (field, value) => {
    if (!value) return;
    setPlaces((prev) => prev.map((p) => ({ ...p, [field]: value })));
    setDirty(true);
    toast(`Applique a ${places.length} places`);
  };

  const clearAll = () => {
    if (!confirm("Supprimer TOUTES les places ?")) return;
    setPlaces([]);
    setSelectedKey(null);
    setDirty(true);
    toast("Toutes les places supprimees");
  };

  const stats = useMemo(() => {
    return {
      total: places.length,
      libre: places.filter((p) => p.statut === "LIBRE").length,
      reservee: places.filter((p) => p.statut === "RESERVEE").length,
      occupee: places.filter((p) => p.statut === "OCCUPEE").length,
    };
  }, [places]);

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", background: COLORS.bg, color: COLORS.text, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ width: 40, height: 40, border: `3px solid ${COLORS.border}`, borderTopColor: COLORS.accent, borderRadius: "50%", animation: "spin 1s linear infinite", margin: "0 auto 1rem" }} />
          <p style={{ color: COLORS.muted }}>Chargement du plan...</p>
        </div>
        <style jsx global>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: COLORS.bg, color: COLORS.text, fontFamily: "'Segoe UI',system-ui,sans-serif" }}>
      {/* Header — unified with other admin pages */}
      <header style={{ position: "fixed", top: 0, left: 0, width: "100%", zIndex: 200, padding: "0 2rem", display: "flex", alignItems: "center", justifyContent: "space-between", height: "64px", background: "rgba(15,23,42,0.85)", backdropFilter: "blur(16px)", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <Image src="/images/logo.png" alt="Smart Parking" width={36} height={32} priority />
          <span style={{ fontWeight: 700, fontSize: "1.05rem", color: "#f8fafc" }}>Smart Parking</span>
        </div>
        <nav style={{ display: "flex", gap: "2rem", alignItems: "center" }}>
          <Link href="/" style={{ color: "#94a3b8", textDecoration: "none", fontSize: "0.875rem", fontWeight: 500 }}>Accueil</Link>
          <Link href="/admin/dashboard" style={{ color: "#94a3b8", textDecoration: "none", fontSize: "0.875rem", fontWeight: 500 }}>Tableau de bord</Link>
          <button onClick={() => { localStorage.removeItem("token"); localStorage.removeItem("role"); localStorage.removeItem("userId"); window.location.href = "/login"; }} style={{ padding: "0.4rem 1rem", border: "1px solid rgba(255,255,255,0.15)", borderRadius: "6px", color: "#f8fafc", background: "none", fontSize: "0.8rem", fontWeight: 600, cursor: "pointer" }}>Déconnexion</button>
        </nav>
      </header>

      {/* Title bar */}
      <div style={{ maxWidth: 1900, margin: "0 auto", padding: "5rem 1.5rem .5rem" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: ".5rem" }}>
          <div style={{ fontSize: "1.3rem", fontWeight: 700, color: COLORS.heading }}>{parking?.nom || "Parking"} — <span style={{ color: COLORS.accent }}>Étage {numero}</span></div>
          <div style={{ display: "flex", alignItems: "center", gap: ".6rem" }}>
            <Link href={`/admin/parking/${id}`} style={{ textDecoration: "none" }}>
              <button style={{ background: "transparent", border: `1px solid ${COLORS.border}`, color: COLORS.text, padding: ".45rem .9rem", borderRadius: 8, fontFamily: "inherit", fontSize: ".82rem", fontWeight: 600, cursor: "pointer" }}>← Retour aux étages</button>
            </Link>
            <button
              onClick={saveAll}
              disabled={saving}
              style={{ background: COLORS.green, border: `1px solid ${COLORS.green}`, color: "#fff", padding: ".45rem .9rem", borderRadius: 8, fontFamily: "inherit", fontSize: ".82rem", fontWeight: 600, cursor: saving ? "not-allowed" : "pointer", opacity: saving ? 0.7 : 1 }}
            >
              {saving ? "Sauvegarde..." : "💾 Sauvegarder"}
            </button>
            {dirty && <span style={{ color: COLORS.yellow, fontSize: ".75rem", fontWeight: 600 }}>● Non enregistré</span>}
          </div>
        </div>
        {error && <div style={{ color: COLORS.red, fontSize: ".85rem", marginTop: ".5rem" }}>{error}</div>}
      </div>

      {/* Main layout */}
      <main style={{ maxWidth: 1900, margin: "0 auto", display: "grid", gridTemplateColumns: advancedMode ? "260px 1fr 280px" : "220px 1fr", gap: "1rem", padding: "0 1.5rem 2rem", alignItems: "start" }}>

        {/* LEFT PANEL */}
        <aside>
          {advancedMode ? (
            <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 14, overflow: "hidden", marginBottom: ".8rem" }}>
              <div style={{ padding: "1rem 1.1rem", borderBottom: `1px solid ${COLORS.border}` }}>
                <div style={{ fontSize: ".7rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".1em", color: COLORS.muted, marginBottom: ".8rem" }}>Outils</div>

                {/* Row mode */}
                <div style={{ background: "rgba(59,130,246,.07)", border: "1px solid rgba(59,130,246,.2)", borderRadius: 12, padding: "1rem", marginBottom: ".8rem" }}>
                  <div style={{ fontSize: ".85rem", fontWeight: 700, color: "#60a5fa", marginBottom: ".4rem" }}>📐 Mode rangée</div>
                  <div style={{ fontSize: ".78rem", color: COLORS.muted, lineHeight: 1.5, marginBottom: ".6rem" }}>
                    1. Entrez le nombre de places<br />2. Cliquez <b style={{ color: "#60a5fa" }}>coin haut-gauche</b><br />3. Cliquez <b style={{ color: "#60a5fa" }}>coin bas-droite</b>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: ".5rem", marginBottom: ".5rem" }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: ".2rem" }}>
                      <label style={{ fontSize: ".64rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".06em", color: COLORS.muted }}>Nb places</label>
                      <input type="number" value={rowCount} onChange={(e) => setRowCount(e.target.value)} min={1} max={60} style={{ padding: ".45rem .6rem", borderRadius: 7, background: "rgba(255,255,255,.05)", border: `1px solid ${COLORS.border}`, color: COLORS.text, fontFamily: "inherit", fontSize: ".83rem", outline: "none", width: "100%" }} />
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: ".2rem" }}>
                      <label style={{ fontSize: ".64rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".06em", color: COLORS.muted }}>Gap (%)</label>
                      <input type="number" value={rowGap} onChange={(e) => setRowGap(e.target.value)} min={0} max={60} style={{ padding: ".45rem .6rem", borderRadius: 7, background: "rgba(255,255,255,.05)", border: `1px solid ${COLORS.border}`, color: COLORS.text, fontFamily: "inherit", fontSize: ".83rem", outline: "none", width: "100%" }} />
                    </div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: ".2rem", marginBottom: ".5rem" }}>
                    <label style={{ fontSize: ".64rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".06em", color: COLORS.muted }}>Orientation</label>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: ".4rem" }}>
                      <button onClick={() => setRowOrientation("horizontal")} style={{ padding: ".5rem", border: `1px solid ${COLORS.border}`, borderRadius: 7, background: rowOrientation === "horizontal" ? COLORS.accent : "rgba(255,255,255,.05)", color: rowOrientation === "horizontal" ? "#fff" : COLORS.text, fontFamily: "inherit", fontSize: ".75rem", fontWeight: 700, cursor: "pointer", outline: "none", width: "100%" }}>↔ Horizontal</button>
                      <button onClick={() => setRowOrientation("vertical")} style={{ padding: ".5rem", border: `1px solid ${COLORS.border}`, borderRadius: 7, background: rowOrientation === "vertical" ? COLORS.accent : "rgba(255,255,255,.05)", color: rowOrientation === "vertical" ? "#fff" : COLORS.text, fontFamily: "inherit", fontSize: ".75rem", fontWeight: 700, cursor: "pointer", outline: "none", width: "100%" }}>↕ Vertical</button>
                    </div>
                  </div>
                  <button onClick={() => { if (!imagePlan) { toast("Chargez un plan d'abord"); return; } setRowMode((v) => !v); setRowClick1(null); if (previewEl) { previewEl.remove(); setPreviewEl(null); } }} style={{ width: "100%", border: 0, borderRadius: 9, padding: ".65rem 1rem", fontFamily: "inherit", fontSize: ".85rem", fontWeight: 700, cursor: "pointer", background: rowMode ? "rgba(239,68,68,.8)" : "linear-gradient(135deg,#3b82f6,#10b981)", color: "#fff", letterSpacing: ".02em" }}>{rowMode ? "❌ Désactiver mode rangée" : "📐 Activer mode rangée"}</button>
                </div>
                <div style={{ display: "flex", gap: ".5rem", flexWrap: "wrap", marginTop: ".7rem" }}>
                  <button onClick={() => setTool("draw")} style={{ flex: 1, border: 0, borderRadius: 9, padding: ".65rem 1rem", fontFamily: "inherit", fontSize: ".85rem", fontWeight: 700, cursor: "pointer", background: tool === "draw" ? COLORS.accent : "rgba(255,255,255,.06)", color: "#fff" }}>✏️ Dessin</button>
                  <button onClick={clearAll} style={{ flex: 1, border: 0, borderRadius: 9, padding: ".65rem 1rem", fontFamily: "inherit", fontSize: ".85rem", fontWeight: 700, cursor: "pointer", background: "rgba(239,68,68,.12)", color: "#fca5a5" }}>🗑 Effacer</button>
                </div>
              </div>
              <div style={{ padding: "1rem 1.1rem" }}>
                <div style={{ fontSize: ".7rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".1em", color: COLORS.muted, marginBottom: ".8rem" }}>Légende</div>
                <div style={{ display: "flex", flexDirection: "column", gap: ".45rem" }}>
                  {Object.entries(STATUT_COLORS).map(([s, c]) => (
                    <div key={s} style={{ display: "flex", alignItems: "center", gap: ".55rem", fontSize: ".82rem", color: COLORS.text }}>
                      <span style={{ width: 11, height: 11, borderRadius: 3, background: c, flexShrink: 0 }} />{s.charAt(0) + s.slice(1).toLowerCase()}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 14, overflow: "hidden", marginBottom: ".8rem" }}>
              <div style={{ padding: "1rem 1.1rem", borderBottom: `1px solid ${COLORS.border}` }}>
                <div style={{ fontSize: ".7rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".1em", color: COLORS.muted, marginBottom: ".8rem" }}>Actions rapides</div>

                <div style={{ display: "flex", flexDirection: "column", gap: ".55rem" }}>
                  <button onClick={() => { if (!imagePlan) { toast("Chargez un plan d'abord"); return; } setSimpleRowOpen((v) => !v); }} style={{ width: "100%", border: 0, borderRadius: 10, padding: ".75rem 1rem", fontFamily: "inherit", fontSize: ".88rem", fontWeight: 700, cursor: "pointer", background: simpleRowOpen ? "rgba(239,68,68,.8)" : "linear-gradient(135deg,#3b82f6,#10b981)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: ".4rem" }}>
                    {simpleRowOpen ? "❌ Annuler rangée" : "📐 Dessiner une rangée"}
                  </button>
                  <button onClick={() => { setTool("draw"); toast("Cliquez sur le plan pour ajouter une place"); }} style={{ width: "100%", border: 0, borderRadius: 10, padding: ".75rem 1rem", fontFamily: "inherit", fontSize: ".88rem", fontWeight: 700, cursor: "pointer", background: tool === "draw" ? COLORS.accent : "rgba(255,255,255,.06)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: ".4rem" }}>
                    ✏️ Ajouter une place
                  </button>
                  <button onClick={saveAll} disabled={saving} style={{ width: "100%", border: 0, borderRadius: 10, padding: ".75rem 1rem", fontFamily: "inherit", fontSize: ".88rem", fontWeight: 700, cursor: saving ? "not-allowed" : "pointer", background: COLORS.green, color: "#fff", opacity: saving ? 0.7 : 1, display: "flex", alignItems: "center", justifyContent: "center", gap: ".4rem" }}>
                    {saving ? "Sauvegarde..." : "💾 Enregistrer"}
                  </button>
                  <button onClick={() => setAdvancedMode(true)} style={{ width: "100%", border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: ".75rem 1rem", fontFamily: "inherit", fontSize: ".88rem", fontWeight: 700, cursor: "pointer", background: "rgba(255,255,255,.04)", color: COLORS.text, display: "flex", alignItems: "center", justifyContent: "center", gap: ".4rem" }}>
                    ⚙️ Mode avancé
                  </button>
                </div>

                {places.length > 0 && (
                  <button onClick={renumber} style={{ width: "100%", marginTop: ".6rem", border: 0, borderRadius: 10, padding: ".65rem 1rem", fontFamily: "inherit", fontSize: ".85rem", fontWeight: 700, cursor: "pointer", background: "rgba(59,130,246,.12)", color: "#60a5fa", display: "flex", alignItems: "center", justifyContent: "center", gap: ".4rem" }}>
                    🔢 Numéroter auto (haut → bas)
                  </button>
                )}

                {simpleRowOpen && (
                  <div style={{ background: "rgba(59,130,246,.07)", border: "1px solid rgba(59,130,246,.2)", borderRadius: 12, padding: "1rem", marginTop: ".8rem" }}>
                    <div style={{ fontSize: ".78rem", color: COLORS.muted, lineHeight: 1.5, marginBottom: ".6rem" }}>
                      1. Réglez les options<br />2. Cliquez <b style={{ color: "#60a5fa" }}>coin haut-gauche</b><br />3. Cliquez <b style={{ color: "#60a5fa" }}>coin bas-droite</b>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: ".3rem", marginBottom: ".5rem" }}>
                      <label style={{ fontSize: ".64rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".06em", color: COLORS.muted }}>Nombre de places</label>
                      <input type="number" value={simpleRowCount} onChange={(e) => setSimpleRowCount(e.target.value)} min={1} max={60} style={{ padding: ".45rem .6rem", borderRadius: 7, background: "rgba(255,255,255,.05)", border: `1px solid ${COLORS.border}`, color: COLORS.text, fontFamily: "inherit", fontSize: ".83rem", outline: "none", width: "100%" }} />
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: ".3rem", marginBottom: ".5rem" }}>
                      <label style={{ fontSize: ".64rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".06em", color: COLORS.muted }}>Disposition</label>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: ".4rem" }}>
                        <button onClick={() => setSimpleRowOrientation("horizontal")} style={{ padding: ".5rem", border: `1px solid ${COLORS.border}`, borderRadius: 7, background: simpleRowOrientation === "horizontal" ? COLORS.accent : "rgba(255,255,255,.05)", color: simpleRowOrientation === "horizontal" ? "#fff" : COLORS.text, fontFamily: "inherit", fontSize: ".75rem", fontWeight: 700, cursor: "pointer", outline: "none", width: "100%" }}>↔ Horizontal</button>
                        <button onClick={() => setSimpleRowOrientation("vertical")} style={{ padding: ".5rem", border: `1px solid ${COLORS.border}`, borderRadius: 7, background: simpleRowOrientation === "vertical" ? COLORS.accent : "rgba(255,255,255,.05)", color: simpleRowOrientation === "vertical" ? "#fff" : COLORS.text, fontFamily: "inherit", fontSize: ".75rem", fontWeight: 700, cursor: "pointer", outline: "none", width: "100%" }}>↕ Vertical</button>
                      </div>
                    </div>
                    <button onClick={() => { setRowCount(simpleRowCount); setRowOrientation(simpleRowOrientation); setRowMode(true); setRowClick1(null); if (previewEl) { previewEl.remove(); setPreviewEl(null); } setSimpleRowOpen(false); toast("Cliquez deux coins sur le plan"); }} style={{ width: "100%", border: 0, borderRadius: 9, padding: ".6rem 1rem", fontFamily: "inherit", fontSize: ".82rem", fontWeight: 700, cursor: "pointer", background: "linear-gradient(135deg,#3b82f6,#10b981)", color: "#fff" }}>▶ Commencer le dessin</button>
                  </div>
                )}

                {rowMode && (
                  <div style={{ marginTop: ".8rem", padding: ".8rem", borderRadius: 10, background: "rgba(245,158,11,.1)", border: "1px solid rgba(245,158,11,.3)", color: COLORS.yellow, fontSize: ".78rem", fontWeight: 600, textAlign: "center" }}>
                    Mode rangée actif : cliquez 2 coins
                  </div>
                )}
              </div>

              <div style={{ padding: "1rem 1.1rem" }}>
                <div style={{ fontSize: ".7rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".1em", color: COLORS.muted, marginBottom: ".8rem" }}>Légende</div>
                <div style={{ display: "flex", flexDirection: "column", gap: ".45rem" }}>
                  {Object.entries(STATUT_COLORS).map(([s, c]) => (
                    <div key={s} style={{ display: "flex", alignItems: "center", gap: ".55rem", fontSize: ".82rem", color: COLORS.text }}>
                      <span style={{ width: 11, height: 11, borderRadius: 3, background: c, flexShrink: 0 }} />{s.charAt(0) + s.slice(1).toLowerCase()}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </aside>

        {/* CENTER WORKSPACE */}
        <div style={{ display: "flex", flexDirection: "column", gap: ".8rem" }}>
          <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: ".85rem 1.1rem", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap" }}>
            <div>
              <div style={{ fontSize: ".95rem", fontWeight: 700, color: COLORS.heading }}>Éditeur de plan interactif</div>
              <div style={{ fontSize: ".78rem", color: COLORS.muted, marginTop: ".15rem" }}>
                {imagePlan ? `${places.length} place(s) — Zoom ${Math.round(zoom * 100)}%` : "Aucun plan chargé"}
              </div>
            </div>
            <div style={{ display: "flex", gap: ".5rem" }}>
              <button onClick={() => setZoom((z) => Math.min(z + 0.25, 3))} style={{ padding: ".4rem .8rem", borderRadius: 7, background: "rgba(255,255,255,.05)", color: COLORS.text, fontFamily: "inherit", fontSize: ".78rem", fontWeight: 700, border: `1px solid ${COLORS.border}`, cursor: "pointer" }}>+</button>
              <button onClick={() => setZoom((z) => Math.max(z - 0.25, 0.4))} style={{ padding: ".4rem .8rem", borderRadius: 7, background: "rgba(255,255,255,.05)", color: COLORS.text, fontFamily: "inherit", fontSize: ".78rem", fontWeight: 700, border: `1px solid ${COLORS.border}`, cursor: "pointer" }}>−</button>
              <button onClick={() => setZoom(1)} style={{ padding: ".4rem .8rem", borderRadius: 7, background: "rgba(255,255,255,.05)", color: COLORS.text, fontFamily: "inherit", fontSize: ".78rem", fontWeight: 700, border: `1px solid ${COLORS.border}`, cursor: "pointer" }}>100%</button>
              <button onClick={renumber} style={{ padding: ".4rem .8rem", borderRadius: 7, background: "rgba(255,255,255,.05)", color: COLORS.text, fontFamily: "inherit", fontSize: ".78rem", fontWeight: 700, border: `1px solid ${COLORS.border}`, cursor: "pointer" }}>🔢 Renuméroter</button>
              <button onClick={() => setShowLabels((v) => !v)} style={{ padding: ".4rem .8rem", borderRadius: 7, background: showLabels ? COLORS.accent : "rgba(255,255,255,.05)", color: "#fff", fontFamily: "inherit", fontSize: ".78rem", fontWeight: 700, border: `1px solid ${showLabels ? COLORS.accent : COLORS.border}`, cursor: "pointer" }}>🏷 Labels</button>
            </div>
          </div>

          <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 14, overflow: "hidden" }}>
            {/* Toolbar */}
            {advancedMode ? (
              <div style={{ padding: ".75rem 1rem", borderBottom: `1px solid ${COLORS.border}`, display: "flex", alignItems: "center", gap: ".6rem", flexWrap: "wrap" }}>
                <span style={{ fontSize: ".7rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".06em", color: COLORS.muted, marginRight: ".2rem" }}>Mode</span>
                {["select", "draw", "move"].map((t) => (
                  <button key={t} onClick={() => setTool(t)} style={{ padding: ".4rem .8rem", borderRadius: 7, background: tool === t ? COLORS.accent : "rgba(255,255,255,.05)", color: tool === t ? "#fff" : COLORS.text, fontFamily: "inherit", fontSize: ".78rem", fontWeight: 700, border: `1px solid ${tool === t ? COLORS.accent : COLORS.border}`, cursor: "pointer", transition: "all .15s" }}>
                    {t === "select" ? "↖ Sélection" : t === "draw" ? "✏ Dessin" : "✥ Déplacer"}
                  </button>
                ))}
                <div style={{ width: 1, height: 20, background: COLORS.border }} />
                <span style={{ fontSize: ".7rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".06em", color: COLORS.muted, marginRight: ".2rem" }}>Outils</span>
                <button onClick={deleteSelected} disabled={!selectedPlace} style={{ padding: ".4rem .8rem", borderRadius: 7, background: selectedPlace ? "rgba(239,68,68,.12)" : "rgba(255,255,255,.05)", color: selectedPlace ? "#fca5a5" : COLORS.muted, fontFamily: "inherit", fontSize: ".78rem", fontWeight: 700, border: `1px solid ${selectedPlace ? "rgba(239,68,68,.3)" : COLORS.border}`, cursor: selectedPlace ? "pointer" : "not-allowed" }}>🗑 Supprimer</button>
              </div>
            ) : (
              <div style={{ padding: ".6rem 1rem", borderBottom: `1px solid ${COLORS.border}`, display: "flex", alignItems: "center", gap: ".6rem" }}>
                <span style={{ fontSize: ".72rem", color: COLORS.muted }}>💡 Cliquez sur le plan pour ajouter ou sélectionner une place</span>
              </div>
            )}

            {/* Canvas */}
            <div style={{ position: "relative", minHeight: 550, display: "flex", alignItems: "center", justifyContent: "center", background: "#050810", overflow: "auto" }}>
              {!imagePlan ? (
                <div style={{ textAlign: "center", color: COLORS.muted, padding: "3rem 1.5rem", maxWidth: 400 }}>
                  <div style={{ fontSize: "3rem", marginBottom: ".8rem", opacity: 0.35 }}>🅿️</div>
                  <div style={{ fontSize: ".9rem", lineHeight: 1.7 }}>Aucun plan pour cet étage.<br />Retournez à la page du parking pour importer une image.</div>
                </div>
              ) : (
                <div
                  ref={containerRef}
                  style={{ position: "relative", display: "inline-block", borderRadius: 10, overflow: "hidden", transform: `scale(${zoom})`, transformOrigin: "top left", cursor: rowMode ? "crosshair" : tool === "draw" ? "crosshair" : tool === "move" ? "grab" : "default", margin: "1rem" }}
                  onClick={handleOverlayClick}
                  onMouseMove={handleOverlayMouseMove}
                >
                  <img
                    src={`http://localhost:8080${imagePlan.url}`}
                    alt={`Plan étage ${numero}`}
                    draggable={false}
                    style={{ display: "block", width: "100%", height: "auto", userSelect: "none" }}
                    className="board-image"
                  />
                  {places.map((place) => {
                    const key = getKey(place);
                    const isSel = key === selectedKey;
                    const bg = STATUT_COLORS[place.statut] || COLORS.gray;
                    const border = TYPE_BORDER[place.type] || "rgba(255,255,255,.75)";
                    return (
                      <div
                        key={key}
                        data-place="1"
                        onMouseDown={(e) => {
                          if (tool === "move" || tool === "select") beginDrag(e, key);
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!rowMode && tool !== "draw") setSelectedKey(key);
                        }}
                        title={`#${place.numero} — ${place.type} — ${place.statut}`}
                        style={{
                          position: "absolute",
                          left: `${place.posX}%`,
                          top: `${place.posY}%`,
                          width: `${place.posW}%`,
                          height: `${place.posH}%`,
                          borderRadius: 5,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "clamp(.48rem,1.1vw,.72rem)",
                          fontWeight: 600,
                          color: "#fff",
                          textShadow: "0 1px 3px rgba(0,0,0,.7)",
                          cursor: tool === "move" ? "grab" : "pointer",
                          border: `1.5px solid ${border}`,
                          background: bg,
                          backdropFilter: "blur(2px)",
                          transition: "box-shadow .15s,transform .1s",
                          userSelect: "none",
                          boxShadow: isSel ? `0 0 0 2px #fff,0 0 0 4px ${COLORS.accent}` : "none",
                          zIndex: isSel ? 10 : 2,
                          transform: `${isSel ? "scale(1.05) " : ""}rotate(${place.posR || 0}deg)`,
                          transformOrigin: "center center",
                        }}
                      >
                        {showLabels ? (place.numero || "") : ""}
                        {isSel && (
                          <div
                            data-place="1"
                            onMouseDown={(e) => beginResize(e, key)}
                            style={{ position: "absolute", right: 0, bottom: 0, width: 10, height: 10, background: "#fff", border: "1px solid #475569", cursor: "se-resize", borderRadius: "2px 0 0 0" }}
                          />
                        )}
                      </div>
                    );
                  })}

                  {/* Simple mode popup on selected place */}
                  {!advancedMode && selectedPlace && (
                    <div style={{ position: "absolute", left: `${selectedPlace.posX}%`, top: `${selectedPlace.posY + selectedPlace.posH}%`, zIndex: 20, marginTop: 4 }}>
                      <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: ".7rem", boxShadow: "0 8px 32px rgba(0,0,0,.4)", minWidth: 150 }}>
                        <div style={{ fontSize: ".7rem", fontWeight: 700, color: COLORS.muted, marginBottom: ".4rem", textTransform: "uppercase", letterSpacing: ".05em" }}>Place #{selectedPlace.numero}</div>
                        <div style={{ display: "flex", flexDirection: "column", gap: ".35rem" }}>
                          <select value={selectedPlace.type} onChange={(e) => updatePlaceByKey(getKey(selectedPlace), (p) => ({ ...p, type: e.target.value }))} style={{ padding: ".35rem .5rem", borderRadius: 6, background: "rgba(255,255,255,.05)", border: `1px solid ${COLORS.border}`, color: COLORS.text, fontFamily: "inherit", fontSize: ".78rem", outline: "none" }}>
                            <option value="STANDARD">🚗 Standard</option>
                            <option value="HANDICAP">♿ Handicap</option>
                            <option value="ELECTRIQUE">🔌 Électrique</option>
                            <option value="VIP">⭐ VIP</option>
                            <option value="MOTO">🏍 Moto</option>
                          </select>
                          <select value={selectedPlace.statut} onChange={(e) => updatePlaceByKey(getKey(selectedPlace), (p) => ({ ...p, statut: e.target.value }))} style={{ padding: ".35rem .5rem", borderRadius: 6, background: "rgba(255,255,255,.05)", border: `1px solid ${COLORS.border}`, color: COLORS.text, fontFamily: "inherit", fontSize: ".78rem", outline: "none" }}>
                            <option value="LIBRE">🟢 Libre</option>
                            <option value="RESERVEE">🟡 Réservée</option>
                            <option value="OCCUPEE">🔴 Occupée</option>
                            <option value="BLOQUEE">⚪ Bloquée</option>
                          </select>
                          <button onClick={deleteSelected} style={{ padding: ".35rem .5rem", borderRadius: 6, background: "rgba(239,68,68,.15)", border: "1px solid rgba(239,68,68,.3)", color: "#fca5a5", fontFamily: "inherit", fontSize: ".78rem", fontWeight: 700, cursor: "pointer" }}>🗑 Supprimer</button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Stats bar */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: ".6rem", padding: ".9rem 1rem", borderTop: `1px solid ${COLORS.border}` }}>
              <div style={{ textAlign: "center" }}><div style={{ fontSize: "1.3rem", fontWeight: 600, color: COLORS.heading }}>{stats.total}</div><div style={{ fontSize: ".68rem", textTransform: "uppercase", letterSpacing: ".07em", color: COLORS.muted, marginTop: ".15rem" }}>Total</div></div>
              <div style={{ textAlign: "center" }}><div style={{ fontSize: "1.3rem", fontWeight: 600, color: COLORS.green }}>{stats.libre}</div><div style={{ fontSize: ".68rem", textTransform: "uppercase", letterSpacing: ".07em", color: COLORS.muted, marginTop: ".15rem" }}>Libres</div></div>
              <div style={{ textAlign: "center" }}><div style={{ fontSize: "1.3rem", fontWeight: 600, color: COLORS.yellow }}>{stats.reservee}</div><div style={{ fontSize: ".68rem", textTransform: "uppercase", letterSpacing: ".07em", color: COLORS.muted, marginTop: ".15rem" }}>Réservées</div></div>
              <div style={{ textAlign: "center" }}><div style={{ fontSize: "1.3rem", fontWeight: 600, color: COLORS.red }}>{stats.occupee}</div><div style={{ fontSize: ".68rem", textTransform: "uppercase", letterSpacing: ".07em", color: COLORS.muted, marginTop: ".15rem" }}>Occupées</div></div>
            </div>
          </div>
        </div>

        {advancedMode && (
          <aside>
            <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 14, overflow: "hidden", marginBottom: ".8rem" }}>
              <div style={{ padding: "1rem 1.1rem", borderBottom: `1px solid ${COLORS.border}` }}>
                <div style={{ fontSize: ".7rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".1em", color: COLORS.muted, marginBottom: ".8rem" }}>Place sélectionnée</div>
                <div style={{ background: "rgba(59,130,246,.06)", border: "1px solid rgba(59,130,246,.18)", borderRadius: 11, padding: ".9rem" }}>
                  <div style={{ fontSize: ".75rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".07em", color: "#60a5fa", marginBottom: ".7rem" }}>
                    {selectedPlace ? `Place #${selectedPlace.numero}` : "Aucune place sélectionnée"}
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: ".3rem", marginBottom: ".7rem" }}>
                    <label style={{ fontSize: ".68rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".07em", color: COLORS.muted }}>Numéro</label>
                    <input
                      type="text"
                      value={selectedPlace?.numero || ""}
                      onChange={(e) => { if (selectedPlace) { updatePlaceByKey(getKey(selectedPlace), (p) => ({ ...p, numero: e.target.value })); } }}
                      disabled={!selectedPlace}
                      style={{ width: "100%", padding: ".6rem .85rem", background: "rgba(255,255,255,.04)", border: `1px solid ${COLORS.border}`, borderRadius: 9, color: COLORS.text, fontFamily: "inherit", fontSize: ".88rem", outline: "none" }}
                    />
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: ".3rem", marginBottom: ".7rem" }}>
                    <label style={{ fontSize: ".68rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".07em", color: COLORS.muted }}>Type</label>
                    <select
                      value={selectedPlace?.type || "STANDARD"}
                      onChange={(e) => { if (selectedPlace) { updatePlaceByKey(getKey(selectedPlace), (p) => ({ ...p, type: e.target.value })); } }}
                      disabled={!selectedPlace}
                      style={{ width: "100%", padding: ".6rem .85rem", background: "rgba(255,255,255,.04)", border: `1px solid ${COLORS.border}`, borderRadius: 9, color: COLORS.text, fontFamily: "inherit", fontSize: ".88rem", outline: "none" }}
                    >
                      <option value="STANDARD">Standard</option>
                      <option value="HANDICAP">Handicap</option>
                      <option value="ELECTRIQUE">Électrique</option>
                      <option value="VIP">VIP</option>
                      <option value="MOTO">Moto</option>
                    </select>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: ".3rem", marginBottom: ".7rem" }}>
                    <label style={{ fontSize: ".68rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".07em", color: COLORS.muted }}>Statut</label>
                    <select
                      value={selectedPlace?.statut || "LIBRE"}
                      onChange={(e) => { if (selectedPlace) { updatePlaceByKey(getKey(selectedPlace), (p) => ({ ...p, statut: e.target.value })); } }}
                      disabled={!selectedPlace}
                      style={{ width: "100%", padding: ".6rem .85rem", background: "rgba(255,255,255,.04)", border: `1px solid ${COLORS.border}`, borderRadius: 9, color: COLORS.text, fontFamily: "inherit", fontSize: ".88rem", outline: "none" }}
                    >
                      <option value="LIBRE">Libre</option>
                      <option value="RESERVEE">Réservée</option>
                      <option value="OCCUPEE">Occupée</option>
                      <option value="BLOQUEE">Bloquée</option>
                    </select>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: ".3rem", marginBottom: ".7rem" }}>
                    <label style={{ fontSize: ".68rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".07em", color: COLORS.muted }}>Rotation (°)</label>
                    <input
                      type="number"
                      value={selectedPlace?.posR ?? 0}
                      onChange={(e) => { if (selectedPlace) { const v = Number(e.target.value) || 0; updatePlaceByKey(getKey(selectedPlace), (p) => ({ ...p, posR: v })); setDirty(true); } }}
                      disabled={!selectedPlace}
                      style={{ width: "100%", padding: ".6rem .85rem", background: "rgba(255,255,255,.04)", border: `1px solid ${COLORS.border}`, borderRadius: 9, color: COLORS.text, fontFamily: "inherit", fontSize: ".88rem", outline: "none" }}
                    />
                    <div style={{ display: "flex", gap: ".4rem" }}>
                      <button onClick={() => { if (selectedPlace) { const v = ((selectedPlace.posR || 0) - 15 + 360) % 360; updatePlaceByKey(getKey(selectedPlace), (p) => ({ ...p, posR: v })); setDirty(true); } }} disabled={!selectedPlace} style={{ flex: 1, border: 0, borderRadius: 7, padding: ".35rem", fontFamily: "inherit", fontSize: ".75rem", fontWeight: 700, cursor: selectedPlace ? "pointer" : "not-allowed", background: "rgba(255,255,255,.06)", color: COLORS.text, opacity: selectedPlace ? 1 : 0.4 }}>↺ -15°</button>
                      <button onClick={() => { if (selectedPlace) { const v = ((selectedPlace.posR || 0) + 15) % 360; updatePlaceByKey(getKey(selectedPlace), (p) => ({ ...p, posR: v })); setDirty(true); } }} disabled={!selectedPlace} style={{ flex: 1, border: 0, borderRadius: 7, padding: ".35rem", fontFamily: "inherit", fontSize: ".75rem", fontWeight: 700, cursor: selectedPlace ? "pointer" : "not-allowed", background: "rgba(255,255,255,.06)", color: COLORS.text, opacity: selectedPlace ? 1 : 0.4 }}>↻ +15°</button>
                      <button onClick={() => { if (selectedPlace) { updatePlaceByKey(getKey(selectedPlace), (p) => ({ ...p, posR: 0 })); setDirty(true); } }} disabled={!selectedPlace} style={{ flex: 1, border: 0, borderRadius: 7, padding: ".35rem", fontFamily: "inherit", fontSize: ".75rem", fontWeight: 700, cursor: selectedPlace ? "pointer" : "not-allowed", background: "rgba(255,255,255,.06)", color: COLORS.text, opacity: selectedPlace ? 1 : 0.4 }}>0°</button>
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: ".5rem", marginTop: ".9rem" }}>
                  <button onClick={() => { if (selectedPlace) { toast.success(`Place ${selectedPlace.numero} mise a jour`); } }} disabled={!selectedPlace} style={{ flex: 1, border: 0, borderRadius: 9, padding: ".65rem 1rem", fontFamily: "inherit", fontSize: ".85rem", fontWeight: 700, cursor: selectedPlace ? "pointer" : "not-allowed", background: COLORS.green, color: "#fff", opacity: selectedPlace ? 1 : 0.4 }}>💾 Sauvegarder</button>
                  <button onClick={deleteSelected} disabled={!selectedPlace} style={{ flex: 1, border: 0, borderRadius: 9, padding: ".65rem 1rem", fontFamily: "inherit", fontSize: ".85rem", fontWeight: 700, cursor: selectedPlace ? "pointer" : "not-allowed", background: "rgba(239,68,68,.12)", color: "#fca5a5", opacity: selectedPlace ? 1 : 0.4 }}>🗑 Supprimer</button>
                </div>
              </div>

              <div style={{ padding: "1rem 1.1rem" }}>
                <div style={{ fontSize: ".7rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".1em", color: COLORS.muted, marginBottom: ".8rem" }}>Modifier toutes</div>
                <div style={{ display: "flex", flexDirection: "column", gap: ".3rem", marginBottom: ".7rem" }}>
                  <label style={{ fontSize: ".68rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".07em", color: COLORS.muted }}>Changer le type</label>
                  <select onChange={(e) => applyBulk("type", e.target.value)} style={{ width: "100%", padding: ".6rem .85rem", background: "rgba(255,255,255,.04)", border: `1px solid ${COLORS.border}`, borderRadius: 9, color: COLORS.text, fontFamily: "inherit", fontSize: ".88rem", outline: "none" }}>
                    <option value="">-- Sélectionner --</option>
                    <option value="STANDARD">Standard</option>
                    <option value="HANDICAP">Handicap</option>
                    <option value="ELECTRIQUE">Électrique</option>
                    <option value="VIP">VIP</option>
                    <option value="MOTO">Moto</option>
                  </select>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: ".3rem", marginBottom: ".7rem" }}>
                  <label style={{ fontSize: ".68rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".07em", color: COLORS.muted }}>Changer le statut</label>
                  <select onChange={(e) => applyBulk("statut", e.target.value)} style={{ width: "100%", padding: ".6rem .85rem", background: "rgba(255,255,255,.04)", border: `1px solid ${COLORS.border}`, borderRadius: 9, color: COLORS.text, fontFamily: "inherit", fontSize: ".88rem", outline: "none" }}>
                    <option value="">-- Sélectionner --</option>
                    <option value="LIBRE">Libre</option>
                    <option value="RESERVEE">Réservée</option>
                    <option value="OCCUPEE">Occupée</option>
                    <option value="BLOQUEE">Bloquée</option>
                  </select>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: ".3rem", marginBottom: ".7rem" }}>
                  <label style={{ fontSize: ".68rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".07em", color: COLORS.muted }}>Rotation globale</label>
                  <div style={{ display: "flex", gap: ".4rem" }}>
                    <button onClick={() => { setPlaces((prev) => prev.map((p) => ({ ...p, posR: ((p.posR || 0) - 15 + 360) % 360 }))); setDirty(true); toast("Rotation -15° sur toutes"); }} style={{ flex: 1, border: 0, borderRadius: 7, padding: ".45rem", fontFamily: "inherit", fontSize: ".75rem", fontWeight: 700, cursor: "pointer", background: "rgba(255,255,255,.06)", color: COLORS.text }}>↺ -15°</button>
                    <button onClick={() => { setPlaces((prev) => prev.map((p) => ({ ...p, posR: ((p.posR || 0) + 15) % 360 }))); setDirty(true); toast("Rotation +15° sur toutes"); }} style={{ flex: 1, border: 0, borderRadius: 7, padding: ".45rem", fontFamily: "inherit", fontSize: ".75rem", fontWeight: 700, cursor: "pointer", background: "rgba(255,255,255,.06)", color: COLORS.text }}>↻ +15°</button>
                    <button onClick={() => { setPlaces((prev) => prev.map((p) => ({ ...p, posR: 0 }))); setDirty(true); toast("Rotation reinitialisee"); }} style={{ flex: 1, border: 0, borderRadius: 7, padding: ".45rem", fontFamily: "inherit", fontSize: ".75rem", fontWeight: 700, cursor: "pointer", background: "rgba(255,255,255,.06)", color: COLORS.text }}>0°</button>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 14, overflow: "hidden" }}>
              <div style={{ padding: "1rem 1.1rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: ".8rem" }}>
                  <div style={{ fontSize: ".7rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".1em", color: COLORS.muted }}>Liste des places</div>
                  <span style={{ color: COLORS.accent, fontSize: ".75rem", fontWeight: 700 }}>{places.length} places</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: ".45rem", maxHeight: 400, overflowY: "auto" }}>
                  {places.length === 0 && <div style={{ textAlign: "center", color: COLORS.muted, fontSize: ".82rem", padding: ".8rem 0" }}>Aucune place définie</div>}
                  {places.map((p) => {
                    const key = getKey(p);
                    const isAct = key === selectedKey;
                    return (
                      <div
                        key={key}
                        onClick={() => setSelectedKey(key)}
                        style={{
                          background: isAct ? "rgba(59,130,246,.1)" : "rgba(255,255,255,.03)",
                          border: `1px solid ${isAct ? "rgba(59,130,246,.4)" : "rgba(255,255,255,0.06)"}`,
                          borderRadius: 9, padding: ".65rem .9rem", cursor: "pointer", transition: "all .15s",
                          display: "flex", alignItems: "center", justifyContent: "space-between", gap: ".5rem",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: ".5rem" }}>
                          <span style={{ width: 7, height: 7, borderRadius: "50%", flexShrink: 0, background: STATUT_COLORS[p.statut] || COLORS.gray }} />
                          <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: ".9rem", fontWeight: 600, color: COLORS.heading }}>{p.numero}</span>
                        </div>
                        <span style={{ fontSize: ".72rem", color: COLORS.muted }}>{p.type}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </aside>
        )}
      </main>

      <style jsx global>{`
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-thumb { background: rgba(90,112,144,.4); border-radius: 99px; }
      `}</style>
    </div>
  );
}
