"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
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

/* ─── Icons ─────────────────────────────────────────── */
function IconMapPin({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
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
function IconArrowLeft({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
    </svg>
  );
}
function IconEdit({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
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
function IconUpload({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  );
}

/* ─── DropZone Component ────────────────────────────── */
function DropZone({ numero, onUpload, uploading }) {
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef(null);

  const handleFile = (file) => {
    if (file && file.type.startsWith('image/')) onUpload(file);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
  };

  const onChange = (e) => {
    if (e.target.files?.[0]) handleFile(e.target.files[0]);
  };

  return (
    <div
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={onDrop}
      style={{
        border: `2px dashed ${dragOver ? THEME.accent : THEME.inputBorder}`,
        borderRadius: '12px',
        padding: '2rem 1rem',
        textAlign: 'center',
        cursor: 'pointer',
        background: dragOver ? 'rgba(59,130,246,0.06)' : 'transparent',
        transition: 'all 0.2s',
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={onChange}
        style={{ display: 'none' }}
      />
      {uploading ? (
        <div style={{ color: THEME.muted, fontSize: '0.85rem', fontWeight: 600 }}>
          Envoi en cours...
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.75rem', color: dragOver ? THEME.accent : THEME.faint }}>
            <IconUpload size={28} />
          </div>
          <div style={{ fontSize: '0.9rem', fontWeight: 700, color: THEME.accent, marginBottom: '0.25rem' }}>Déposez le plan ici</div>
          <div style={{ fontSize: '0.8rem', color: THEME.faint, marginBottom: '0.25rem' }}>ou cliquez pour choisir</div>
          <div style={{ fontSize: '0.72rem', color: THEME.faint }}>JPG · PNG · WebP</div>
        </>
      )}
    </div>
  );
}

export default function ParkingDetailPage() {
  const { id } = useParams();
  const [parking, setParking] = useState(null);
  const [imagePlans, setImagePlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadingEtage, setUploadingEtage] = useState(null);

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : "";

  useEffect(() => {
    if (!id) return;
    fetch(`${API}/parkings/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => {
        setParking(data);
        setLoading(false);
        if (data.planId) {
          fetch(`${API}/images-plan/plan/${data.planId}`, {
            headers: { Authorization: `Bearer ${token}` },
          })
            .then((r) => r.json())
            .then((imgs) => setImagePlans(Array.isArray(imgs) ? imgs : []));
        }
      })
      .catch(() => setLoading(false));
  }, [id, token]);

  const nbEtages = parking?.nbEtages || 0;
  const etages = Array.from({ length: nbEtages }, (_, i) => i);

  const imageForEtage = (numero) =>
    imagePlans.find((img) => img.etage === numero);

  const handleAddImage = async (numero, file) => {
    if (!file || !parking?.planId) {
      toast.error("Aucun fichier ou plan ID manquant");
      return;
    }
    setUploadingEtage(numero);

    const form = new FormData();
    form.append("file", file);
    form.append("etage", String(numero));
    form.append("planId", String(parking.planId));

    try {
      const res = await fetch(`${API}/images-plan`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });
      if (res.ok) {
        const img = await res.json();
        setImagePlans((prev) => [...prev.filter((i) => i.etage !== numero), img]);
        toast.success("Image importée avec succès !");
      } else {
        const err = await res.text();
        console.error("Upload error:", res.status, err);
        toast.error(`Erreur upload: ${res.status}`);
      }
    } catch (e) {
      console.error("Upload exception:", e);
      toast.error("Erreur réseau lors de l'upload");
    } finally {
      setUploadingEtage(null);
    }
  };

  const handleDeleteImage = async (imgId) => {
    if (!confirm("Supprimer cette image ?")) return;
    await fetch(`${API}/images-plan/${imgId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    setImagePlans((prev) => prev.filter((i) => i.id !== imgId));
    toast.success("Image supprimée");
  };

  const logout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      localStorage.removeItem('userId');
      window.location.href = '/login';
    }
  };

  if (loading) {
    return (
      <main style={{ minHeight: '100vh', color: THEME.text, position: 'relative', paddingTop: '5rem', fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif' }}>
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: "url('/images/hero-illustration.png') center/cover no-repeat", zIndex: -2 }} />
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(11,17,32,0.88)', zIndex: -1 }} />
        <HeaderSimple logout={logout} />
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '3rem 2rem', color: THEME.muted }}>Chargement...</div>
      </main>
    );
  }

  if (!parking) {
    return (
      <main style={{ minHeight: '100vh', color: THEME.text, position: 'relative', paddingTop: '5rem', fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif' }}>
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: "url('/images/hero-illustration.png') center/cover no-repeat", zIndex: -2 }} />
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(11,17,32,0.88)', zIndex: -1 }} />
        <HeaderSimple logout={logout} />
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '3rem 2rem', color: THEME.muted }}>Parking introuvable.</div>
      </main>
    );
  }

  return (
    <main style={{ minHeight: '100vh', color: THEME.text, position: 'relative', paddingTop: '5rem', paddingBottom: '3rem', fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif' }}>
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: "url('/images/hero-illustration.png') center/cover no-repeat", zIndex: -2 }} />
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(11,17,32,0.88)', zIndex: -1 }} />

      <HeaderSimple logout={logout} />

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem' }}>
        {/* Breadcrumb */}
        <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: THEME.faint }}>
          <Link href="/admin/dashboard" style={{ color: THEME.muted, textDecoration: 'none' }}>Tableau de bord</Link>
          <span>/</span>
          <span style={{ color: THEME.text }}>{parking.nom}</span>
        </div>

        {/* Title */}
        <div style={{ marginBottom: '2.5rem' }}>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: THEME.text, marginBottom: '0.25rem' }}>{parking.nom}</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: THEME.muted }}>
            <IconMapPin size={14} />
            {parking.adresse} — Capacité : {parking.capaciteTotale}
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', borderBottom: `1px solid ${THEME.border}`, paddingBottom: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1.2rem', borderRadius: '8px', background: 'rgba(59,130,246,0.15)', color: '#60a5fa', fontSize: '0.85rem', fontWeight: 600 }}>
            <IconLayers size={18} /> Étages
          </div>
          <Link href={`/admin/parking/${id}/tarifs`} style={{ textDecoration: 'none' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1.2rem', borderRadius: '8px', color: THEME.muted, fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}>
              <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg> Tarifs
            </div>
          </Link>
        </div>

        {/* Etages grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {etages.map((numero) => {
            const img = imageForEtage(numero);
            return (
              <div key={numero} style={{ background: THEME.surface, borderRadius: THEME.cardRadius, padding: '1.5rem', border: `1px solid ${THEME.border}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, color: THEME.text }}>Étage {numero}</h3>
                  {img && (
                    <button
                      onClick={() => handleDeleteImage(img.id)}
                      style={{ background: 'none', border: 'none', color: THEME.red, fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', opacity: 0.8 }}
                    >
                      <IconTrash size={14} /> Supprimer
                    </button>
                  )}
                </div>

                {img ? (
                  <>
                    <div style={{ width: '100%', height: '10rem', borderRadius: '12px', overflow: 'hidden', marginBottom: '1rem', border: `1px solid ${THEME.border}` }}>
                      <img
                        src={`http://localhost:8081${img.url}`}
                        alt={`Plan étage ${numero}`}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                      />
                    </div>
                    <Link href={`/admin/parking/${id}/etage/${numero}`} style={{ textDecoration: 'none' }}>
                      <button style={{ width: '100%', padding: '0.65rem', border: 'none', borderRadius: THEME.btnRadius, background: THEME.accent, color: '#fff', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                        <IconEdit size={16} /> Éditer le plan
                      </button>
                    </Link>
                  </>
                ) : (
                  <DropZone
                    numero={numero}
                    onUpload={(file) => handleAddImage(numero, file)}
                    uploading={uploadingEtage === numero}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}

/* ─── Shared Header ─────────────────────────────────── */
function HeaderSimple({ logout }) {
  return (
    <header style={{ position: 'fixed', top: 0, left: 0, width: '100%', zIndex: 200, padding: '0 2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '64px', background: 'rgba(15,23,42,0.85)', backdropFilter: 'blur(16px)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <Image src="/images/logo.png" alt="Smart Parking" width={36} height={32} priority />
        <span style={{ fontWeight: 700, fontSize: '1.05rem', color: '#f8fafc' }}>Smart Parking</span>
      </div>
      <nav style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
        <Link href="/" style={{ color: '#94a3b8', textDecoration: 'none', fontSize: '0.875rem', fontWeight: 500 }}>Accueil</Link>
        <Link href="/admin/dashboard" style={{ color: '#94a3b8', textDecoration: 'none', fontSize: '0.875rem', fontWeight: 500 }}>Tableau de bord</Link>
        <button onClick={logout} style={{ padding: '0.4rem 1rem', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', color: '#f8fafc', background: 'none', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}>Déconnexion</button>
      </nav>
    </header>
  );
}
