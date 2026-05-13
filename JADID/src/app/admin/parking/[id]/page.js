"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import toast from "react-hot-toast";

const API = "http://localhost:8080/api";

const THEME = {
  bg: "#f5f5f0",
  surface: "#ffffff",
  border: "#e5e5e0",
  text: "#1a1a1a",
  muted: "#6b7280",
  faint: "#9ca3af",
  accent: "#1a1a1a",
  blue: "#3b82f6",
  green: "#10b981",
  red: "#dc2626",
  cardRadius: "16px",
  btnRadius: "12px",
  inputBg: "#f9f9f7",
  inputBorder: "#e5e5e0",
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
        border: `2px dashed ${dragOver ? THEME.blue : THEME.inputBorder}`,
        borderRadius: '12px',
        padding: '2rem 1rem',
        textAlign: 'center',
        cursor: 'pointer',
        background: dragOver ? 'rgba(59,130,246,0.04)' : '#f9f9f7',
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
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.75rem', color: dragOver ? THEME.blue : THEME.faint }}>
            <IconUpload size={28} />
          </div>
          <div style={{ fontSize: '0.9rem', fontWeight: 700, color: THEME.text, marginBottom: '0.25rem' }}>Déposez le plan ici</div>
          <div style={{ fontSize: '0.8rem', color: THEME.muted, marginBottom: '0.25rem' }}>ou cliquez pour choisir</div>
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
      <main style={{ minHeight: '100vh', color: THEME.text, position: 'relative', background: THEME.bg, fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}>
        <HeaderSimple logout={logout} />
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '8rem 2rem', color: THEME.muted }}>Chargement...</div>
      </main>
    );
  }

  if (!parking) {
    return (
      <main style={{ minHeight: '100vh', color: THEME.text, position: 'relative', background: THEME.bg, fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}>
        <HeaderSimple logout={logout} />
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '8rem 2rem', color: THEME.muted }}>Parking introuvable.</div>
      </main>
    );
  }

  return (
    <main style={{ minHeight: '100vh', color: THEME.text, position: 'relative', background: THEME.bg, paddingBottom: '3rem', fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}>
      
      <HeaderSimple logout={logout} />

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '8rem 2rem 2rem 2rem' }}>
        {/* Breadcrumb */}
        <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: THEME.faint }}>
          <Link href="/admin/dashboard" style={{ color: THEME.muted, textDecoration: 'none' }}>Tableau de bord</Link>
          <span>/</span>
          <span style={{ color: THEME.text }}>{parking.nom}</span>
        </div>

        {/* Title */}
        <div style={{ marginBottom: '2.5rem' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: THEME.text, marginBottom: '0.25rem' }}>{parking.nom}</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem', color: THEME.muted }}>
            <IconMapPin size={16} />
            {parking.adresse} — Capacité : <span style={{ fontWeight: 700, color: THEME.text }}>{parking.capaciteTotale}</span>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2.5rem', borderBottom: `1px solid ${THEME.border}`, paddingBottom: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.75rem 1.5rem', borderRadius: '12px', background: '#1a1a1a', color: '#fff', fontSize: '0.9rem', fontWeight: 600 }}>
            <IconLayers size={18} /> Étages
          </div>
          <Link href={`/admin/parking/${id}/tarifs`} style={{ textDecoration: 'none' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.75rem 1.5rem', borderRadius: '12px', color: THEME.muted, fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' }} onMouseEnter={e => e.currentTarget.style.color = THEME.text}>
              <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" /><line x1="7" y1="7" x2="7.01" y2="7" /></svg> Tarifs
            </div>
          </Link>
        </div>

        {/* Etages grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2rem' }}>
          {etages.map((numero) => {
            const img = imageForEtage(numero);
            return (
              <div key={numero} style={{ background: THEME.surface, borderRadius: THEME.cardRadius, padding: '1.75rem', border: `1px solid ${THEME.border}`, boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 4px 12px rgba(0,0,0,0.02)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: THEME.text }}>Étage {numero}</h3>
                  {img && (
                    <button
                      onClick={() => handleDeleteImage(img.id)}
                      style={{ background: 'none', border: 'none', color: THEME.red, fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', padding: '0.5rem', borderRadius: '8px', transition: 'background 0.2s' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#fee2e2'}
                      onMouseLeave={e => e.currentTarget.style.background = 'none'}
                    >
                      <IconTrash size={14} /> Supprimer
                    </button>
                  )}
                </div>

                {img ? (
                  <>
                    <div style={{ width: '100%', height: '12rem', borderRadius: '12px', overflow: 'hidden', marginBottom: '1.25rem', border: `1px solid ${THEME.border}` }}>
                      <img
                        src={`http://localhost:8080${img.url}`}
                        alt={`Plan étage ${numero}`}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                      />
                    </div>
                    <Link href={`/admin/parking/${id}/etage/${numero}`} style={{ textDecoration: 'none' }}>
                      <button style={{ width: '100%', padding: '0.8rem', border: 'none', borderRadius: THEME.btnRadius, background: '#1a1a1a', color: '#fff', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', transition: 'opacity 0.2s' }} onMouseEnter={e => e.currentTarget.style.opacity = '0.9'} onMouseLeave={e => e.currentTarget.style.opacity = '1'}>
                        <IconEdit size={18} /> Éditer le plan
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
    <header style={{ position: 'fixed', top: 0, left: 0, width: '100%', zIndex: 200, padding: '0 2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '72px', background: '#1a1a1a', borderBottom: '1px solid #2d2d2d' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <Image
          src="/images/logo.png"
          alt="Smart Parking"
          width={40}
          height={35}
          priority
          style={{ objectFit: 'contain' }}
        />
        <span style={{ fontWeight: 700, fontSize: '1.1rem', color: '#ffffff' }}>Smart Parking</span>
      </div>
      <nav style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
        <Link href="/" style={{ color: '#9ca3af', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 500, transition: 'color 0.2s' }} onMouseEnter={e => e.currentTarget.style.color = '#fff'}>Accueil</Link>
        <Link href="/admin/dashboard" style={{ color: '#9ca3af', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 500, transition: 'color 0.2s' }} onMouseEnter={e => e.currentTarget.style.color = '#fff'}>Tableau de bord</Link>
        <button onClick={logout} style={{ padding: '0.6rem 1.25rem', border: '1px solid #374151', borderRadius: '10px', color: '#fff', background: 'none', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' }} onMouseEnter={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.color = '#1a1a1a'; }}>Déconnexion</button>
      </nav>
    </header>
  );
}
