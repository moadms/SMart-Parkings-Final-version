"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import toast from "react-hot-toast";

const API = "http://localhost:8080/api";

const STATUT_COLORS = {
  LIBRE: "#2d6a4f",
  RESERVEE: "#b5883a",
  OCCUPEE: "#9b2335",
  BLOQUEE: "#6b7280",
};

const TYPE_BORDER = {
  STANDARD: "#d1d5db",
  HANDICAP: "#a78bfa",
  ELECTRIQUE: "#67e8f9",
  VIP: "#fbbf24",
  MOTO: "#e5e7eb",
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

  const [tool, setTool] = useState("select");
  const [zoom, setZoom] = useState(1);
  const [showLabels, setShowLabels] = useState(true);

  // Row drawing
  const [rowMode, setRowMode] = useState(false);
  const [rowClick1, setRowClick1] = useState(null);
  const [rowCount, setRowCount] = useState(10);
  const [rowOrientation, setRowOrientation] = useState("horizontal");
  const [rowOpen, setRowOpen] = useState(false);
  const [previewEl, setPreviewEl] = useState(null);

  const containerRef = useRef(null);
  const dragRef = useRef(null);

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : "";
  const bloc = String(numero);

  const getKey = (p) => (p.id != null ? `db-${p.id}` : `tmp-${p._tmpId}`);

  const selectedPlace = useMemo(
    () => (selectedKey ? places.find((p) => getKey(p) === selectedKey) || null : null),
    [places, selectedKey]
  );

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  const relPt = (e) => {
    if (!containerRef.current) return { x: 0, y: 0 };
    const rc = containerRef.current.getBoundingClientRect();
    return {
      x: clamp((e.clientX - rc.left) / rc.width, 0, 1),
      y: clamp((e.clientY - rc.top) / rc.height, 0, 1),
    };
  };

  /* ── Chargement ── */
  useEffect(() => {
    if (!id || !numero) return;
    setError(null);
    fetch(`${API}/parkings/${id}`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((data) => {
        setParking(data);
        if (data.planId) {
          fetch(`${API}/images-plan/plan/${data.planId}`, { headers: { Authorization: `Bearer ${token}` } })
            .then((r) => r.json())
            .then((imgs) => {
              if (Array.isArray(imgs)) {
                setImagePlan(imgs.find((i) => i.etage === Number(numero)) || null);
              } else {
                setImagePlan(null);
              }
            });
        }
        fetch(`${API}/places/parking/${id}`, { headers: { Authorization: `Bearer ${token}` } })
          .then((r) => r.json())
          .then((allPlaces) => {
            const filtered = allPlaces.filter((p) =>
              p?.bloc != null ? String(p.bloc) === String(numero) : p?.numeroEtage === Number(numero)
            );
            const prefix = String.fromCharCode(65 + (Number(numero) || 0));
            const withTmp = filtered.map((p) => ({ ...p, _tmpId: null }));
            const sorted = sortByColumns(withTmp);
            sorted.forEach((p, i) => { p.numero = `${prefix}${i + 1}`; });
            setPlaces(sorted);
            setDirty(true); setSelectedKey(null); setLoading(false);
          })
          .catch(() => setLoading(false));
      })
      .catch(() => { setError("Erreur lors du chargement"); setLoading(false); });
  }, [id, numero, token]);

  const savingRef = useRef(false);

  /* ── Création d'une place (fonction pure) ── */
  const buildPlace = (x, y, w = 6, h = 6) => {
    const tmpId = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const prefix = String.fromCharCode(65 + (Number(numero) || 0));
    return {
      id: null, _tmpId: tmpId,
      numero: `${prefix}1`,
      type: "STANDARD", statut: "LIBRE", bloc,
      reduction: null,
      posX: clamp(x, 0, 100 - w),
      posY: clamp(y, 0, 100 - h),
      posW: w, posH: h, posR: 0,
      parkingId: Number(id), numeroEtage: Number(numero),
    };
  };

  /* ── Tri par colonnes visuelles (groupe les X proches) ── */
  const sortByColumns = (arr) => {
    if (arr.length === 0) return arr;
    const THRESHOLD = 5; // % de tolérance pour regrouper en colonne
    const cols = [];
    const byX = [...arr].sort((a, b) => a.posX - b.posX);
    for (const p of byX) {
      let added = false;
      for (const c of cols) {
        const avg = c.reduce((s, x) => s + x.posX, 0) / c.length;
        if (Math.abs(p.posX - avg) <= THRESHOLD) { c.push(p); added = true; break; }
      }
      if (!added) cols.push([p]);
    }
    cols.forEach(c => c.sort((a, b) => a.posY - b.posY));
    cols.sort((a, b) => {
      const avga = a.reduce((s, x) => s + x.posX, 0) / a.length;
      const avgb = b.reduce((s, x) => s + x.posX, 0) / b.length;
      return avga - avgb;
    });
    return cols.flat();
  };

  const updatePlaceByKey = (key, updater) => {
    setPlaces((prev) => prev.map((p) => (getKey(p) === key ? updater(p) : p)));
    setDirty(true);
  };

  const updateAndSave = (key, updater) => {
    setPlaces((prev) => {
      const next = prev.map((p) => (getKey(p) === key ? updater(p) : p));
      saveArray(next);
      return next;
    });
    setDirty(true);
  };

  /* ── Clavier : rotation ── */
  useEffect(() => {
    const onKey = (e) => {
      if (!selectedKey) return;
      if (["INPUT", "SELECT", "TEXTAREA"].includes(e.target.tagName)) return;
      const delta = e.shiftKey ? 45 : 15;
      if (e.key === "ArrowLeft") { e.preventDefault(); updatePlaceByKey(selectedKey, (p) => ({ ...p, posR: ((p.posR || 0) - delta + 360) % 360 })); }
      if (e.key === "ArrowRight") { e.preventDefault(); updatePlaceByKey(selectedKey, (p) => ({ ...p, posR: ((p.posR || 0) + delta) % 360 })); }
      if (e.key === "r" || e.key === "R") { e.preventDefault(); updatePlaceByKey(selectedKey, (p) => ({ ...p, posR: 0 })); }
      if (e.key === "Delete" || e.key === "Backspace") {
        if (!selectedKey) return;
        setPlaces((prev) => prev.filter((p) => getKey(p) !== selectedKey));
        setSelectedKey(null); setDirty(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedKey]);

  /* ── Drag & Resize ── */
  const beginDrag = (e, key) => {
    e.stopPropagation();
    setSelectedKey(key);
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const p = places.find((x) => getKey(x) === key);
    if (!p) return;
    const mx = ((e.clientX - rect.left) / rect.width) * 100;
    const my = ((e.clientY - rect.top) / rect.height) * 100;
    dragRef.current = { key, mode: "move", offsetX: mx - (p.posX || 0), offsetY: my - (p.posY || 0) };
  };

  const beginResize = (e, key) => {
    e.stopPropagation();
    setSelectedKey(key);
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const p = places.find((x) => getKey(x) === key);
    if (!p) return;
    dragRef.current = {
      key, mode: "resize",
      startMouseX: ((e.clientX - rect.left) / rect.width) * 100,
      startMouseY: ((e.clientY - rect.top) / rect.height) * 100,
      startW: p.posW || 6, startH: p.posH || 6,
    };
  };

  useEffect(() => {
    const onMove = (e) => {
      if (!dragRef.current || !containerRef.current) return;
      const { key, mode, offsetX, offsetY, startMouseX, startMouseY, startW, startH } = dragRef.current;
      const rect = containerRef.current.getBoundingClientRect();
      const mx = ((e.clientX - rect.left) / rect.width) * 100;
      const my = ((e.clientY - rect.top) / rect.height) * 100;

      if (mode === "move") {
        updatePlaceByKey(key, (p) => ({
          ...p,
          posX: clamp(mx - offsetX, 0, 100 - (p.posW || 6)),
          posY: clamp(my - offsetY, 0, 100 - (p.posH || 6)),
        }));
      } else {
        const dx = mx - startMouseX;
        const dy = my - startMouseY;
        updatePlaceByKey(key, (p) => ({
          ...p,
          posW: clamp((startW || 6) + dx, 2, 100 - (p.posX || 0)),
          posH: clamp((startH || 6) + dy, 2, 100 - (p.posY || 0)),
        }));
      }
    };
    const onUp = () => { dragRef.current = null; };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => { window.removeEventListener("mousemove", onMove); window.removeEventListener("mouseup", onUp); };
  }, [places]);

  /* ── Mode rangée ── */
  const handleOverlayMouseMove = (e) => {
    if (!rowMode || !rowClick1 || !previewEl) return;
    const pt = relPt(e);
    const x = Math.min(rowClick1.x, pt.x);
    const y = Math.min(rowClick1.y, pt.y);
    const w = Math.abs(pt.x - rowClick1.x);
    const h = Math.abs(pt.y - rowClick1.y);
    previewEl.style.cssText = `position:absolute;left:${x * 100}%;top:${y * 100}%;width:${w * 100}%;height:${h * 100}%;border:1.5px dashed #374151;background:rgba(55,65,81,.06);pointer-events:none;z-index:30;border-radius:4px`;
  };

  const handleOverlayClick = async (e) => {
    const isCanvas = e.target === containerRef.current || e.target.classList.contains("board-image");
    if (!isCanvas) return;

    if (rowMode) {
      e.stopPropagation();
      const pt = relPt(e);
      if (!rowClick1) {
        setRowClick1(pt);
        const el = document.createElement("div");
        el.style.cssText = `position:absolute;left:${pt.x * 100}%;top:${pt.y * 100}%;width:0;height:0;border:1.5px dashed #374151;background:rgba(55,65,81,.06);pointer-events:none;z-index:30;border-radius:4px`;
        containerRef.current.appendChild(el);
        setPreviewEl(el);
        return;
      }
      const x1 = Math.min(rowClick1.x, pt.x), y1 = Math.min(rowClick1.y, pt.y);
      const x2 = Math.max(rowClick1.x, pt.x), y2 = Math.max(rowClick1.y, pt.y);
      const W = x2 - x1, H = y2 - y1;
      if (W < 0.03 || H < 0.02) { toast("Zone trop petite, recommencez"); setRowClick1(null); previewEl?.remove(); setPreviewEl(null); return; }
      const count = parseInt(rowCount) || 10;
      let newPlaces = [...places];
      if (rowOrientation === "vertical") {
        const sh = H / count;
        for (let i = 0; i < count; i++) newPlaces.push(buildPlace(x1 * 100, (y1 + i * sh) * 100, W * 100, sh * 100));
      } else {
        const sw = W / count;
        for (let i = 0; i < count; i++) newPlaces.push(buildPlace((x1 + i * sw) * 100, y1 * 100, sw * 100, H * 100));
      }
      previewEl?.remove(); setPreviewEl(null); setRowClick1(null); setRowMode(false); setRowOpen(false);
      const prefix = String.fromCharCode(65 + (Number(numero) || 0));
      const sorted = sortByColumns(newPlaces);
      sorted.forEach((p, i) => { p.numero = `${prefix}${i + 1}`; });
      setPlaces(sorted);
      setDirty(true);
      await saveArray(sorted);
      toast(`${count} places ajoutées`);
      return;
    }

    if (tool === "draw") {
      const pt = relPt(e);
      const newPlace = buildPlace(pt.x * 100, pt.y * 100, 6, 6);
      const prefix = String.fromCharCode(65 + (Number(numero) || 0));
      const sorted = sortByColumns([...places, newPlace]);
      sorted.forEach((p, i) => { p.numero = `${prefix}${i + 1}`; });
      setPlaces(sorted);
      setSelectedKey(getKey(newPlace));
      setDirty(true);
      const saved = await saveArray(sorted);
      if (saved) {
        const reselect = saved.find((p) => Math.abs(p.posX - newPlace.posX) < 0.01 && Math.abs(p.posY - newPlace.posY) < 0.01);
        if (reselect) setSelectedKey(getKey(reselect));
      }
      return;
    }
    if (tool === "select") setSelectedKey(null);
  };

  /* ── Actions ── */
  const deleteSelected = async () => {
    if (!selectedPlace || !confirm("Supprimer cette place ?")) return;
    const key = selectedKey;
    const newPlaces = places.filter((p) => getKey(p) !== key);
    const prefix = String.fromCharCode(65 + (Number(numero) || 0));
    const sorted = sortByColumns(newPlaces);
    sorted.forEach((p, i) => { p.numero = `${prefix}${i + 1}`; });
    setPlaces(sorted);
    setSelectedKey(null); setDirty(true);
    await saveArray(sorted);
  };

  const saveArray = async (arrToSave, clearSelection = false) => {
    if (!parking || savingRef.current) return null;
    savingRef.current = true;
    setSaving(true); setError(null);
    try {
      const payload = {
        parkingId: Number(id), bloc,
        places: arrToSave.map((p) => ({
          id: p.id ?? null, numero: p.numero, type: p.type, statut: p.statut,
          reduction: p.reduction ?? null, posX: p.posX, posY: p.posY,
          posW: p.posW, posH: p.posH, posR: p.posR ?? 0,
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
      if (clearSelection) setSelectedKey(null);
      toast.success("Plan sauvegardé");
      return saved;
    } catch (e) {
      setError(e?.message || "Erreur");
      toast.error("Erreur lors de la sauvegarde");
      return null;
    } finally { setSaving(false); savingRef.current = false; }
  };

  const saveAll = async () => {
    await saveArray(places, true);
  };

  const clearAll = async () => {
    if (!confirm("Supprimer TOUTES les places ?")) return;
    setPlaces([]); setSelectedKey(null); setDirty(true); toast("Toutes les places supprimées");
    await saveArray([], true);
  };
  const stats = useMemo(() => ({
    total: places.length,
    libre: places.filter((p) => p.statut === "LIBRE").length,
    reservee: places.filter((p) => p.statut === "RESERVEE").length,
    occupee: places.filter((p) => p.statut === "OCCUPEE").length,
  }), [places]);

  /* ════════════════════════════════════════════════
     RENDU
  ════════════════════════════════════════════════ */

  if (loading) return (
    <div style={S.loadingWrapper}>
      <div style={S.spinner} />
      <p style={{ color: "#6b7280", marginTop: "1rem", fontSize: ".875rem" }}>Chargement du plan…</p>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div style={S.root}>
      <style>{globalCss}</style>

      {/* ── Barre de navigation ── */}
      <header style={S.header}>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <Image
            src="/images/logo.png"
            alt="Smart Parking"
            width={40}
            height={35}
            priority
            style={{ objectFit: 'contain' }}
          />
          <span style={S.brand}>Smart Parking</span>
        </div>
        <nav style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
          <Link href="/" style={S.navLink} onMouseEnter={e => e.currentTarget.style.color = '#fff'} onMouseLeave={e => e.currentTarget.style.color = '#9ca3af'}>Accueil</Link>
          <Link href="/admin/dashboard" style={S.navLink} onMouseEnter={e => e.currentTarget.style.color = '#fff'} onMouseLeave={e => e.currentTarget.style.color = '#9ca3af'}>Tableau de bord</Link>
          <button onClick={() => { localStorage.removeItem("token"); localStorage.removeItem("role"); localStorage.removeItem("userId"); window.location.href = "/login"; }} style={S.navBtn} onMouseEnter={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.color = '#1a1a1a'; }} onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#fff'; }}>Déconnexion</button>
        </nav>
      </header>

      {/* ── Contenu principal ── */}
      <div style={S.pageWrap}>

        {/* Fil d'Ariane + titre */}
        <div style={S.titleRow}>
          <div>
            <div style={S.breadcrumb}>{parking?.nom || "Parking"} / Étage {numero}</div>
            <h1 style={S.pageTitle}>Éditeur de plan — Étage {numero}</h1>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: ".75rem" }}>
            {dirty && <span style={S.badge}>Modifications non enregistrées</span>}
            <Link href={`/admin/parking/${id}`} style={{ textDecoration: "none" }}>
              <button style={S.btnSecondary} onMouseEnter={e => e.currentTarget.style.background = '#f1f1f0'} onMouseLeave={e => e.currentTarget.style.background = '#f9f9f7'}>Retour aux étages</button>
            </Link>
            <button onClick={saveAll} disabled={saving} style={saving ? { ...S.btnPrimary, opacity: .6, cursor: "not-allowed" } : S.btnPrimary} onMouseEnter={e => e.currentTarget.style.opacity = '0.9'} onMouseLeave={e => e.currentTarget.style.opacity = '1'}>
              {saving ? "Enregistrement…" : "Enregistrer le plan"}
            </button>
          </div>
        </div>

        {error && <div style={S.errorBar}>{error}</div>}

        {/* Grille 2 colonnes : outils | canvas */}
        <div style={S.grid}>

          {/* ── Panneau gauche ── */}
          <aside style={S.sidebar}>

            {/* Statistiques */}
            <div style={S.card}>
              <div style={S.cardTitle}>Statistiques</div>
              <div style={S.statsGrid}>
                <div style={S.statCell}><span style={S.statNum}>{stats.total}</span><span style={S.statLbl}>Total</span></div>
                <div style={S.statCell}><span style={{ ...S.statNum, color: STATUT_COLORS.LIBRE }}>{stats.libre}</span><span style={S.statLbl}>Libres</span></div>
                <div style={S.statCell}><span style={{ ...S.statNum, color: STATUT_COLORS.RESERVEE }}>{stats.reservee}</span><span style={S.statLbl}>Réservées</span></div>
                <div style={S.statCell}><span style={{ ...S.statNum, color: STATUT_COLORS.OCCUPEE }}>{stats.occupee}</span><span style={S.statLbl}>Occupées</span></div>
              </div>
            </div>

            {/* Actions */}
            <div style={S.card}>
              <div style={S.cardTitle}>Actions</div>
              <div style={{ display: "flex", flexDirection: "column", gap: ".5rem" }}>
                <button
                  onClick={() => { setTool("draw"); toast("Cliquez sur le plan pour placer une place"); }}
                  style={tool === "draw" ? S.btnActive : S.btnAction}
                >
                  Ajouter une place (clic)
                </button>
                <hr style={S.hr} />
                <button onClick={() => setRowOpen((v) => !v)} style={rowOpen ? S.btnActive : S.btnAction}>
                  {rowOpen ? "Fermer — Dessiner une rangée" : "Dessiner une rangée"}
                </button>

                {rowOpen && (
                  <div style={S.rowPanel}>
                    <p style={S.rowHint}>1. Réglez les options ci-dessous<br />2. Cliquez le coin haut-gauche sur le plan<br />3. Cliquez le coin bas-droite</p>
                    <label style={S.label}>Nombre de places</label>
                    <input type="number" value={rowCount} onChange={(e) => setRowCount(e.target.value)} min={1} max={60} style={S.input} />
                    <label style={{ ...S.label, marginTop: ".6rem" }}>Disposition</label>
                    <div style={{ display: "flex", gap: ".5rem" }}>
                      <button onClick={() => setRowOrientation("horizontal")} style={rowOrientation === "horizontal" ? S.btnActive : S.btnAction}>Horizontal</button>
                      <button onClick={() => setRowOrientation("vertical")} style={rowOrientation === "vertical" ? S.btnActive : S.btnAction}>Vertical</button>
                    </div>
                    <button
                      onClick={() => {
                        if (!imagePlan) { toast("Aucun plan chargé"); return; }
                        setRowMode(true); setRowClick1(null); previewEl?.remove(); setPreviewEl(null);
                        toast("Cliquez deux coins sur le plan");
                      }}
                      style={{ ...S.btnPrimary, marginTop: ".75rem", width: "100%", padding: '.6rem' }}
                    >
                      {rowMode ? "Mode rangée actif" : "Commencer le tracé"}
                    </button>
                    {rowMode && (
                      <button onClick={() => { setRowMode(false); setRowClick1(null); previewEl?.remove(); setPreviewEl(null); setRowOpen(false); }} style={{ ...S.btnDanger, marginTop: ".4rem", width: "100%", padding: '.5rem' }}>
                        Annuler
                      </button>
                    )}
                  </div>
                )}

                <hr style={S.hr} />
                <button onClick={clearAll} style={S.btnDanger}>Supprimer toutes les places</button>
              </div>
            </div>

            {/* Légende */}
            <div style={S.card}>
              <div style={S.cardTitle}>Légende</div>
              <div style={{ display: "flex", flexDirection: "column", gap: ".5rem" }}>
                {Object.entries(STATUT_COLORS).map(([s, c]) => (
                  <div key={s} style={{ display: "flex", alignItems: "center", gap: ".6rem", fontSize: ".8rem", color: "#374151" }}>
                    <span style={{ width: 12, height: 12, borderRadius: 2, background: c, flexShrink: 0 }} />
                    {s.charAt(0) + s.slice(1).toLowerCase()}
                  </div>
                ))}
              </div>
            </div>

            {/* Affichage */}
            <div style={S.card}>
              <div style={S.cardTitle}>Affichage</div>
              <div style={{ display: "flex", flexDirection: "column", gap: ".75rem" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontSize: ".82rem", color: "#374151" }}>Zoom</span>
                  <div style={{ display: "flex", gap: ".35rem" }}>
                    <button onClick={() => setZoom((z) => Math.max(z - .25, .4))} style={S.zoomBtn}>−</button>
                    <span style={{ minWidth: 40, textAlign: "center", fontSize: ".8rem", color: "#6b7280", lineHeight: "28px" }}>{Math.round(zoom * 100)}%</span>
                    <button onClick={() => setZoom((z) => Math.min(z + .25, 3))} style={S.zoomBtn}>+</button>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontSize: ".82rem", color: "#374151" }}>Numéros</span>
                  <button onClick={() => setShowLabels((v) => !v)} style={showLabels ? S.toggleOn : S.toggleOff}>{showLabels ? "Activé" : "Désactivé"}</button>
                </div>
              </div>
            </div>
          </aside>

          {/* ── Zone centrale : canvas ── */}
          <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>

            {/* Propriétés de la place sélectionnée */}
            {selectedPlace && (
              <div style={S.card}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.25rem" }}>
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: '#1a1a1a' }}>Place sélectionnée — N° {selectedPlace.numero}</div>
                  <button onClick={deleteSelected} style={S.btnDanger}>Supprimer</button>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: "1.5rem" }}>
                  <div>
                    <label style={S.label}>Numéro</label>
                    <input
                      type="text"
                      value={selectedPlace.numero}
                      onChange={(e) => updateAndSave(getKey(selectedPlace), (p) => ({ ...p, numero: e.target.value }))}
                      style={S.input}
                    />
                  </div>
                  <div>
                    <label style={S.label}>Type</label>
                    <select
                      value={selectedPlace.type}
                      onChange={(e) => updateAndSave(getKey(selectedPlace), (p) => ({ ...p, type: e.target.value }))}
                      style={{ ...S.input, color: "#111" }}
                    >
                      <option value="STANDARD">Standard</option>
                      <option value="HANDICAP">Handicap</option>
                      <option value="ELECTRIQUE">Électrique</option>
                      <option value="VIP">VIP</option>
                      <option value="MOTO">Moto</option>
                    </select>
                  </div>
                  <div>
                    <label style={S.label}>Rotation (°)</label>
                    <div style={{ display: "flex", gap: ".4rem" }}>
                      <input
                        type="number"
                        value={selectedPlace.posR ?? 0}
                        onChange={(e) => updateAndSave(getKey(selectedPlace), (p) => ({ ...p, posR: Number(e.target.value) || 0 }))}
                        style={{ ...S.input, flex: 1 }}
                      />
                      <button onClick={() => updateAndSave(getKey(selectedPlace), (p) => ({ ...p, posR: ((p.posR || 0) - 15 + 360) % 360 }))} style={S.zoomBtn}>−15°</button>
                      <button onClick={() => updateAndSave(getKey(selectedPlace), (p) => ({ ...p, posR: ((p.posR || 0) + 15) % 360 }))} style={S.zoomBtn}>+15°</button>
                      <button onClick={() => updateAndSave(getKey(selectedPlace), (p) => ({ ...p, posR: 0 }))} style={S.zoomBtn}>0°</button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Canvas */}
            <div style={S.canvasCard}>
              <div style={S.canvasHeader}>
                <span style={{ fontSize: ".85rem", color: "#6b7280", fontWeight: 500 }}>
                  {imagePlan
                    ? `${places.length} place(s) — outil : ${tool === "draw" ? "ajout" : "sélection"}`
                    : "Aucun plan chargé"}
                </span>
                {rowMode && <span style={S.badge}>Mode rangée : cliquez 2 coins</span>}
              </div>

              <div style={{ background: "#ffffff", minHeight: 600, display: "flex", alignItems: "center", justifyContent: "center", overflow: "auto", padding: "2rem" }}>
                {!imagePlan ? (
                  <div style={{ textAlign: "center", color: "#6b7280", maxWidth: 320 }}>
                    <p style={{ fontSize: ".9rem", lineHeight: 1.6 }}>Aucun plan disponible.<br />Importez-en un sur la page du parking.</p>
                  </div>
                ) : (
                  <div
                    ref={containerRef}
                    onClick={handleOverlayClick}
                    onMouseMove={handleOverlayMouseMove}
                    style={{
                      position: "relative", display: "inline-block", borderRadius: 8, overflow: "hidden",
                      transform: `scale(${zoom})`, transformOrigin: "top left",
                      cursor: rowMode ? "crosshair" : tool === "draw" ? "crosshair" : "default",
                      boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
                    }}
                  >
                    <img
                      src={`http://localhost:8080${imagePlan.url}`}
                      alt={`Plan étage ${numero}`}
                      draggable={false}
                      className="board-image"
                      style={{ display: "block", width: "100%", height: "auto", userSelect: "none" }}
                    />

                    {places.map((place) => {
                      const key = getKey(place);
                      const isSel = key === selectedKey;
                      return (
                        <div
                          key={key}
                          data-place="1"
                          onMouseDown={(e) => beginDrag(e, key)}
                          onClick={(e) => { e.stopPropagation(); if (!rowMode && tool !== "draw") setSelectedKey(key); }}
                          title={`#${place.numero} — ${place.type} — ${place.statut}`}
                          style={{
                            position: "absolute",
                            left: `${place.posX}%`, top: `${place.posY}%`,
                            width: `${place.posW}%`, height: `${place.posH}%`,
                            borderRadius: 4,
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontSize: "clamp(.44rem,1vw,.68rem)",
                            fontWeight: 600, color: "#fff",
                            textShadow: "0 1px 2px rgba(0,0,0,.5)",
                            cursor: "pointer",
                            border: `1.5px solid ${TYPE_BORDER[place.type] || "#d1d5db"}`,
                            background: STATUT_COLORS[place.statut] || "#6b7280",
                            userSelect: "none",
                            outline: isSel ? "2px solid #3b82f6" : "none",
                            outlineOffset: isSel ? "2px" : "0",
                            zIndex: isSel ? 10 : 2,
                            transform: `rotate(${place.posR || 0}deg)`,
                            transformOrigin: "center center",
                          }}
                        >
                          {showLabels ? (
                            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", lineHeight: 1.1 }}>
                              <span>{place.numero || ""}</span>
                              <span style={{ fontSize: "0.65em", opacity: 0.85, fontWeight: 400 }}>{place.type?.slice(0, 3)}</span>
                            </div>
                          ) : ""}
                          {isSel && (
                            <div
                              onMouseDown={(e) => beginResize(e, key)}
                              style={{ position: "absolute", right: 0, bottom: 0, width: 10, height: 10, background: "#fff", border: "1px solid #1a1a1a", cursor: "se-resize", borderRadius: "2px 0 0 0" }}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Liste des places */}
            {places.length > 0 && (
              <div style={S.card}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
                  <div style={S.cardTitle}>Liste des places ({places.length})</div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(100px,1fr))", gap: ".6rem", maxHeight: 180, overflowY: "auto", paddingRight: '.5rem' }}>
                  {places.map((p) => {
                    const key = getKey(p);
                    const isSel = key === selectedKey;
                    return (
                      <button
                        key={key}
                        onClick={() => setSelectedKey(key)}
                        style={{
                          padding: ".6rem .75rem", borderRadius: 8,
                          border: `1px solid ${isSel ? "#1a1a1a" : "#e5e5e0"}`,
                          background: isSel ? "#1a1a1a" : "#f9f9f7",
                          cursor: "pointer", textAlign: "left", fontSize: ".82rem",
                          display: "flex", alignItems: "center", gap: ".5rem",
                          transition: 'all 0.2s'
                        }}
                      >
                        <span style={{ width: 8, height: 8, borderRadius: 2, background: STATUT_COLORS[p.statut] || "#6b7280", flexShrink: 0 }} />
                        <span style={{ fontWeight: 600, color: isSel ? '#fff' : "#1a1a1a" }}>{p.numero}</span>
                        <span style={{ color: isSel ? '#9ca3af' : "#6b7280", fontSize: ".65rem", padding: "1px 4px", borderRadius: 4, background: isSel ? "rgba(255,255,255,0.1)" : "#eee", whiteSpace: "nowrap" }}>{p.type?.slice(0, 3)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════
   STYLES  (thème clair professionnel)
   Sidebar sombre / Background clair / Cards blanches
════════════════════════════════════════════ */
const S = {
  root: { minHeight: "100vh", background: "#f5f5f0", fontFamily: "'Inter',system-ui,sans-serif", color: "#1a1a1a" },
  loadingWrapper: { minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#f5f5f0" },
  spinner: { width: 36, height: 36, border: "2.5px solid #e5e5e0", borderTopColor: "#1a1a1a", borderRadius: "50%", animation: "spin 1s linear infinite" },

  header: {
    position: "fixed", top: 0, left: 0, width: "100%", zIndex: 200,
    height: 72, padding: "0 2rem",
    display: "flex", alignItems: "center", justifyContent: "space-between",
    background: "#1a1a1a", borderBottom: "1px solid #2d2d2d",
  },
  brand: { fontWeight: 700, fontSize: "1.1rem", color: "#ffffff" },
  navLink: { color: "#9ca3af", textDecoration: "none", fontSize: "0.9rem", transition: "color 0.2s" },
  navBtn: { padding: "0.6rem 1.25rem", border: "1px solid #374151", borderRadius: 10, background: "none", color: "#fff", fontSize: "0.85rem", fontWeight: 600, cursor: "pointer", transition: "all 0.2s" },

  pageWrap: { maxWidth: 1600, margin: "0 auto", padding: "100px 2rem 2rem" },
  titleRow: { display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: "1.5rem", marginBottom: "2rem" },
  breadcrumb: { fontSize: "0.85rem", color: "#6b7280", marginBottom: "0.5rem" },
  pageTitle: { fontSize: "1.75rem", fontWeight: 800, color: "#1a1a1a", margin: 0 },
  grid: { display: "grid", gridTemplateColumns: "300px 1fr", gap: "2rem", alignItems: "start" },

  card: { background: "#ffffff", border: "1px solid #e5e5e0", borderRadius: 16, padding: "1.5rem", marginBottom: "1.5rem", boxShadow: "0 1px 3px rgba(0,0,0,0.04)" },
  cardTitle: { fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#6b7280", marginBottom: "1rem" },

  canvasCard: { background: "#ffffff", border: "1px solid #e5e5e0", borderRadius: 16, overflow: "hidden", boxShadow: "0 4px 12px rgba(0,0,0,0.02)" },
  canvasHeader: { padding: "1rem 1.5rem", borderBottom: "1px solid #e5e5e0", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem" },

  btnPrimary: { padding: "0.75rem 1.5rem", border: "none", borderRadius: 12, background: "#1a1a1a", color: "#fff", fontSize: "0.9rem", fontWeight: 600, cursor: "pointer", transition: "opacity 0.2s" },
  btnSecondary: { padding: "0.75rem 1.5rem", border: "1px solid #e5e5e0", borderRadius: 12, background: "#f9f9f7", color: "#1a1a1a", fontSize: "0.9rem", fontWeight: 600, cursor: "pointer", transition: "background 0.2s" },
  btnAction: { padding: "0.6rem 1rem", border: "1px solid #e5e5e0", borderRadius: 10, background: "#f9f9f7", color: "#374151", fontSize: "0.85rem", fontWeight: 500, cursor: "pointer", textAlign: "left", width: '100%' },
  btnActive: { padding: "0.6rem 1rem", border: "1px solid #1a1a1a", borderRadius: 10, background: "#1a1a1a", color: "#fff", fontSize: "0.85rem", fontWeight: 600, cursor: "pointer", textAlign: "left", width: '100%' },
  btnDanger: { padding: "0.6rem 1rem", border: "1px solid #fee2e2", borderRadius: 10, background: "#fef2f2", color: "#dc2626", fontSize: "0.85rem", fontWeight: 600, cursor: "pointer", width: '100%' },
  zoomBtn: { padding: "0.4rem 0.6rem", border: "1px solid #e5e5e0", borderRadius: 8, background: "#f9f9f7", color: "#374151", fontSize: "0.8rem", fontWeight: 600, cursor: "pointer" },
  toggleOn: { padding: "0.4rem 0.8rem", border: "1px solid #1a1a1a", borderRadius: 8, background: "#1a1a1a", color: "#fff", fontSize: "0.8rem", fontWeight: 600, cursor: "pointer" },
  toggleOff: { padding: "0.4rem 0.8rem", border: "1px solid #e5e5e0", borderRadius: 8, background: "#f9f9f7", color: "#6b7280", fontSize: "0.8rem", fontWeight: 600, cursor: "pointer" },

  statsGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" },
  statCell: { display: "flex", flexDirection: "column", gap: "0.25rem" },
  statNum: { fontSize: "1.5rem", fontWeight: 800, color: "#1a1a1a" },
  statLbl: { fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "#6b7280" },

  rowPanel: { background: "#f9f9f7", border: "1px solid #e5e5e0", borderRadius: 12, padding: "1rem", marginTop: "0.5rem" },
  rowHint: { fontSize: "0.8rem", color: "#6b7280", lineHeight: 1.5, marginBottom: "0.75rem", marginTop: 0 },

  label: { display: "block", fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#6b7280", marginBottom: "0.4rem" },
  input: { width: "100%", padding: "0.7rem 0.8rem", border: "1px solid #e5e5e0", borderRadius: 10, background: "#f9f9f7", color: "#1a1a1a", fontFamily: "inherit", fontSize: "0.9rem", outline: "none", boxSizing: "border-box" },

  hr: { border: "none", borderTop: "1px solid #e5e5e0", margin: "0.5rem 0" },
  badge: { padding: "0.4rem 0.8rem", borderRadius: 8, background: "#fef3c7", color: "#92400e", fontSize: "0.8rem", fontWeight: 600 },
  errorBar: { marginBottom: "1.5rem", padding: "1rem", borderRadius: 12, background: "#fef2f2", border: "1px solid #fee2e2", color: "#dc2626", fontSize: "0.9rem" },
};

const globalCss = `
  *,*::before,*::after{box-sizing:border-box}
  ::-webkit-scrollbar{width:5px;height:5px}
  ::-webkit-scrollbar-thumb{background:rgba(90,112,144,.4);border-radius:99px}
`;
