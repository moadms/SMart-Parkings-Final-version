'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import toast from 'react-hot-toast';
import { useAuth } from '@/hooks/useAuth';
import api from '@/services/api';
import synchronisationService from '@/services/synchronisation';

const TL = { standard: 'Standard', handicap: 'Handicap', electrique: 'Electrique (borne)', vip: 'VIP', moto: 'Moto' };
const PR = { standard: 15, handicap: 12, electrique: 20, vip: 30, moto: 10 };

export default function ReservationPage() {
  const { user, logout } = useAuth();
  const conducteurId = typeof window !== 'undefined' ? Number(localStorage.getItem('userId')) : null;

  const toLocalDateTimeString = (d) => {
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  };

  // Role guard: only CONDUCTEUR allowed
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const role = localStorage.getItem('role');
      if (!role) {
        window.location.href = '/login';
      } else if (role !== 'CONDUCTEUR') {
        window.location.href = '/admin/dashboard';
      }
    }
  }, []);

  const [step, setStep] = useState(1);
  const [search, setSearch] = useState('');
  const [parking, setParking] = useState(null);
  const [niveau, setNiveau] = useState(null);
  const [pName, setPName] = useState('');
  const [fName, setFName] = useState('');
  const [places, setPlaces] = useState([]);
  const [allPlaces, setAllPlaces] = useState([]);
  const [selId, setSelId] = useState(null);
  const [bgUrl, setBgUrl] = useState('');
  const [dateF, setDateF] = useState('');
  const [timeF, setTimeF] = useState('09:00');
  const [modal, setModal] = useState(false);
  const [success, setSuccess] = useState(false);
  const [ticket, setTicket] = useState(null);

  // API states
  const [parkings, setParkings] = useState([]);
  const [parkingsLoading, setParkingsLoading] = useState(true);
  const [placesLoading, setPlacesLoading] = useState(false);
  const [vehicles, setVehicles] = useState([]);
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [duration, setDuration] = useState(1);
  const [tarifs, setTarifs] = useState([]);
  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const [newMatricule, setNewMatricule] = useState('');
  const [newVehiculeType, setNewVehiculeType] = useState('STANDARD');

  const [homeHref, setHomeHref] = useState('/');
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const role = localStorage.getItem('role');
      if (role === 'SUPER_ADMIN') setHomeHref('/superadmin/dashboard');
      else if (role === 'ADMIN_PARKING') setHomeHref('/admin/dashboard');
      else if (role) setHomeHref('/reservation');
    }
  }, []);

  useEffect(() => {
    setDateF(new Date().toISOString().slice(0, 10));
    setBgUrl('');
    loadParkings();
    if (conducteurId) loadVehicles();

    // Récupérer l'état sauvegardé au rafraîchissement
    if (typeof window !== 'undefined') {
      const savedStep = localStorage.getItem('res_step');
      const savedParking = localStorage.getItem('res_parking');
      const savedNiveau = localStorage.getItem('res_niveau');
      
      if (savedStep) setStep(Number(savedStep));
      if (savedParking) setParking(JSON.parse(savedParking));
      if (savedNiveau) setNiveau(JSON.parse(savedNiveau));
    }
  }, []);

  // Sauvegarder l'état à chaque changement
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('res_step', step);
      if (parking) localStorage.setItem('res_parking', JSON.stringify(parking));
      else localStorage.removeItem('res_parking');
      
      if (niveau) localStorage.setItem('res_niveau', JSON.stringify(niveau));
      else localStorage.removeItem('res_niveau');
    }
  }, [step, parking, niveau]);

  const toAbsBackendUrl = (u) => {
    if (!u) return '';
    if (typeof u !== 'string') return '';
    if (u.startsWith('http://') || u.startsWith('https://')) return u;
    if (u.startsWith('/')) return `http://localhost:8080${u}`;
    return `http://localhost:8080/${u}`;
  };

  const loadBgForPlanAndEtage = async (planId, etage) => {
    if (!planId && planId !== 0) return '';
    try {
      const res = await api.get(`/images-plan/plan/${planId}`);
      const list = Array.isArray(res.data) ? res.data : [];
      const img = list.find((i) => Number(i.etage) === Number(etage));
      return toAbsBackendUrl(img?.url || '');
    } catch {
      return '';
    }
  };

  const loadParkings = async () => {
    setParkingsLoading(true);
    try {
      const res = await api.get('/parkings/disponibles');
      setParkings(Array.isArray(res.data) ? res.data : []);
    } catch {
      toast.error('Erreur chargement parkings');
    } finally {
      setParkingsLoading(false);
    }
  };


  const loadVehicles = async () => {
    if (!conducteurId) return;
    try {
      const res = await api.get(`/vehicules/conducteur/${conducteurId}`);
      const list = Array.isArray(res.data) ? res.data : [];
      setVehicles(list);
      if (list.length === 1) setSelectedVehicleId(String(list[0].id));
    } catch {
      toast.error('Erreur chargement véhicules');
    }
  };

  const loadPlacesForParking = async (pid) => {
    setPlacesLoading(true);
    try {
      const res = await api.get(`/places/parking/${pid}`);
      const list = Array.isArray(res.data) ? res.data : [];
      console.log('Places brutes de l\'API:', list);
      const normalized = list.map(p => ({
        id: p.id,
        number: p.numero,
        type: (p.type || '').toLowerCase(),
        status: (p.statut || '').toUpperCase() === 'LIBRE' ? 'libre' :
          (p.statut || '').toUpperCase() === 'OCCUPEE' ? 'occupee' :
            (p.statut || '').toUpperCase() === 'RESERVEE' ? 'reservee' : 'bloquee',
        x: p.posX,
        y: p.posY,
        w: p.posW,
        h: p.posH,
        numeroEtage: p.numeroEtage ?? (p.bloc ? Number(p.bloc) : 0),
      }));
      console.log('Places normalisées:', normalized);
      setAllPlaces(normalized);
    } catch {
      toast.error('Erreur chargement places');
    } finally {
      setPlacesLoading(false);
    }
  };

  const loadTarifs = async (pid) => {
    try {
      const res = await api.get(`/tarifs/parking/${pid}`);
      setTarifs(Array.isArray(res.data) ? res.data : []);
    } catch {
      setTarifs([]);
    }
  };

  const handleAddVehicle = async () => {
    if (!newMatricule.trim()) { toast.error('Matricule obligatoire'); return; }
    if (!conducteurId) { toast.error('Session invalide'); return; }
    try {
      const res = await api.post('/vehicules', {
        matricule: newMatricule.trim(),
        type: newVehiculeType,
        conducteurId,
      });
      toast.success('Véhicule ajouté');
      const v = res.data;
      setVehicles(prev => [v, ...prev]);
      setSelectedVehicleId(String(v.id));
      setShowAddVehicle(false);
      setNewMatricule('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur ajout véhicule');
    }
  };

  // Recharger les données si on revient sur une étape avancée après un refresh
  useEffect(() => {
    const reloadData = async () => {
      if (parking && (step === 2 || step === 3)) {
        await loadPlacesForParking(parking.id);
        await loadTarifs(parking.id);
      }
    };
    if (parking) reloadData();
  }, [step, parking?.id]); 

  // Effet séparé pour le filtrage et le plan au step 3
  useEffect(() => {
    if (step === 3 && parking && niveau && allPlaces.length > 0) {
      const filtered = allPlaces.filter(p => p.numeroEtage === niveau.num);
      setPlaces(filtered);
      
      if (parking.planId != null) {
        loadBgForPlanAndEtage(parking.planId, niveau.num).then(url => setBgUrl(url));
      }
    }
  }, [step, parking, niveau, allPlaces]);

  const filteredParkings = parkings.filter(p =>
    (p.nom || '').toLowerCase().includes(search.toLowerCase()) ||
    (p.adresse || '').toLowerCase().includes(search.toLowerCase())
  );

  const cNiv = (() => {
    if (!parking?.nbEtages) return [];
    const arr = [];
    for (let i = 0; i < parking.nbEtages; i++) {
      const placesEtage = allPlaces.filter(p => p.numeroEtage === i);
      const dispo = placesEtage.filter(p => p.status === 'libre').length;
      arr.push({
        id: `n-${i}`,
        label: i === 0 ? 'Niveau 0' : `Niveau ${i}`,
        num: i,
        dispo,
      });
    }
    return arr;
  })();

  const st = {
    total: places.length,
    libre: places.filter(p => p.status === 'libre').length,
    occ: places.filter(p => p.status === 'occupee' || p.status === 'reservee').length
  };

  const selPlace = places.find(p => p.id === selId);

  const selPrice = (() => {
    if (!selPlace) return 0;
    const t = tarifs.find(t => (t.typeVehicule || '').toLowerCase() === selPlace.type);
    if (t && duration > 0) {
      if (duration >= 720 && t.prixMois) return t.prixMois;
      if (duration >= 24 && t.prixJour) return t.prixJour * Math.floor(duration / 24);
      return (t.prixHeure || PR[selPlace.type] || 15) * duration;
    }
    return (PR[selPlace.type] || 15) * duration;
  })();

  const sv = (pk) => { setParking(pk); setPName(pk.nom); setStep(2); loadPlacesForParking(pk.id); loadTarifs(pk.id); };
  const gv = () => { setParking(null); setNiveau(null); setSelId(null); setStep(1); setSearch(''); setAllPlaces([]); setPlaces([]); };
  const sn = async (n) => {
    const filteredPlaces = allPlaces.filter(p => p.numeroEtage === n.num);
    console.log('Niveau sélectionné:', n);
    console.log('Places filtrées pour ce niveau:', filteredPlaces);
    setNiveau(n);
    setFName(n.label);
    setStep(3);
    setPlaces(filteredPlaces);
    setSelId(null);
    if (parking?.planId != null) {
      const url = await loadBgForPlanAndEtage(parking.planId, n.num);
      setBgUrl(url);
    } else {
      setBgUrl('');
    }
  };
  const gn = () => { setNiveau(null); setSelId(null); setStep(2); setPlaces([]); };

  const handleRes = () => {
    if (!dateF) { toast.error('Veuillez choisir une date'); return; }
    if (!selectedVehicleId) { toast.error('Veuillez sélectionner un véhicule'); return; }

    const start = new Date(`${dateF}T${timeF}`);
    if (Number.isNaN(start.getTime())) {
      toast.error('Date/heure invalide');
      return;
    }
    if (start.getTime() <= Date.now()) {
      toast.error('La date de début doit être dans le futur');
      return;
    }

    setModal(true);
  };

  const confirm = async () => {
    if (!selPlace || !conducteurId) return;
    const start = new Date(`${dateF}T${timeF}`);
    const end = new Date(start.getTime() + duration * 60 * 60 * 1000);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      toast.error('Date/heure invalide');
      setModal(false);
      return;
    }
    if (start.getTime() <= Date.now()) {
      toast.error('La date de début doit être dans le futur');
      setModal(false);
      return;
    }
    if (end.getTime() <= start.getTime()) {
      toast.error('La date de fin doit être après la date de début');
      setModal(false);
      return;
    }

    try {
      // Utiliser le service de synchronisation pour la réservation
      const reservationData = {
        conducteurId,
        vehiculeId: Number(selectedVehicleId),
        placeId: selPlace.id,
        dateDebut: toLocalDateTimeString(start),
        dateFin: toLocalDateTimeString(end),
      };

      const data = await synchronisationService.creerReservationSynchronisee(reservationData);

      setPlaces(prev => prev.map(p => p.id === selId ? { ...p, status: 'reservee' } : p));
      setAllPlaces(prev => prev.map(p => p.id === selId ? { ...p, status: 'reservee' } : p));
      const t = {
        id: data.id || `RES-${Date.now().toString(36).toUpperCase()}`,
        parking: pName,
        floor: fName,
        placeNumber: selPlace.number,
        placeType: selPlace.type,
        date: dateF,
        time: timeF,
        price: data.montantTotal || selPrice,
      };
      setTicket(t);
      setModal(false);
      setSuccess(true);
      toast.success('Reservation confirmee et synchronisee !');
    } catch (err) {
      const data = err?.response?.data;
      const validationErrors = data?.erreurs;
      if (validationErrors && typeof validationErrors === 'object') {
        const firstMsg = Object.values(validationErrors).find(Boolean);
        toast.error(firstMsg || 'Erreur de validation');
      } else {
        toast.error(data?.message || err.message || 'Erreur création reservation');
      }
      setModal(false);
    }
  };

  const reset = () => { setSuccess(false); setTicket(null); setSelId(null); setParking(null); setNiveau(null); setStep(1); };

  const steps = [{ n: 1, l: 'Parking' }, { n: 2, l: 'Niveau' }, { n: 3, l: 'Plan' }];

  return (
    <main style={{ minHeight: '100vh', background: '#ffffff', color: '#1a1a1a', overflowX: 'hidden', position: 'relative', paddingTop: '5rem', paddingBottom: '3rem' }}>

      <header style={{ position: 'fixed', top: 0, left: 0, width: '100%', zIndex: 200, padding: '1.2rem 3rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(12px)', borderBottom: '1px solid #e2e8f0' }}>
        <div><Image src="/images/logo.png" alt="Smart Parking" width={50} height={44} style={{ display: 'block' }} priority /></div>
        <nav style={{ display: 'flex', gap: '2.5rem', alignItems: 'center' }} className="nav-header">
          <Link href="/reservation" style={{ color: '#1a1a1a', textDecoration: 'none', fontSize: '0.85rem', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>Reservation</Link>
          <Link href="/mes-reservations" style={{ color: '#64748b', textDecoration: 'none', fontSize: '0.85rem', fontWeight: 500, letterSpacing: '1px', textTransform: 'uppercase' }}>Mes reservations</Link>
          <button onClick={logout} style={{ padding: '0.45rem 1.3rem', border: '1px solid #e2e8f0', borderRadius: '6px', color: '#1a1a1a', background: 'none', fontFamily: 'inherit', fontSize: '0.8rem', fontWeight: 600, letterSpacing: '0.5px', textTransform: 'uppercase', cursor: 'pointer' }}>Deconnexion</button>
        </nav>
      </header>

      <div style={{ padding: '7rem 5rem 3rem', minHeight: '100vh', maxWidth: '100%', margin: '0 auto', position: 'relative', zIndex: 1 }}>

        {!success && <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '1.9rem', fontWeight: 800, letterSpacing: '0.5px', color: '#1a1a1a', textTransform: 'uppercase' }}>Reserver une place</h1>
          <p style={{ fontSize: '0.9rem', color: '#64748b', marginTop: '0.4rem' }}>Choisissez votre parking, votre etage et votre place pour reserver.</p>
        </div>}

        {!success && <div style={{ display: 'flex', alignItems: 'center', gap: 0, marginBottom: '2.5rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '0.7rem 1.5rem', width: 'fit-content' }} className="steps-bar">
          {steps.map((s, i) => <div key={s.n} style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', padding: '0.4rem 0.9rem', borderRadius: '8px', transition: 'all 0.3s', cursor: 'default', background: step === s.n ? 'rgba(59,130,246,0.1)' : 'transparent' }}>
              <div style={{ width: '26px', height: '26px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.72rem', fontWeight: 700, flexShrink: 0, background: step > s.n ? '#10b981' : step === s.n ? '#3b82f6' : '#f1f5f9', color: step >= s.n ? '#fff' : '#94a3b8', border: step >= s.n ? '1.5px solid ' + (step > s.n ? '#10b981' : '#3b82f6') : '1.5px solid #e2e8f0' }}>
                {step > s.n ? '✓' : s.n}
              </div>
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: step > s.n ? '#10b981' : step === s.n ? '#1a1a1a' : '#94a3b8', whiteSpace: 'nowrap' }}>{s.l}</span>
            </div>
            {i < steps.length - 1 && <span style={{ color: '#e2e8f0', fontSize: '0.9rem', margin: '0 0.2rem' }}>›</span>}
          </div>)}
        </div>}

        {/* === SCREEN 1: PARKINGS === */}
        {step === 1 && (
          <div style={{ background: '#fff', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 24px 64px rgba(0,0,0,0.35)' }}>
            <div style={{ background: '#f8fafc', padding: '1.8rem 2rem', borderBottom: '1px solid #e2e8f0' }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#1e293b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Choisissez votre parking</h2>
              <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.3rem' }}>Selectionnez le parking ou vous souhaitez stationner.</p>
            </div>
            <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid #e2e8f0', background: '#fff' }}>
              <input type="text" placeholder="Rechercher un parking..." value={search} onChange={e => setSearch(e.target.value)}
                style={{ width: '100%', padding: '0.75rem 1rem', background: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: '8px', color: '#1e293b', fontSize: '0.9rem', fontFamily: 'inherit', outline: 'none' }} />
            </div>
            <div style={{ 
              padding: '2.5rem', 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', 
              gap: '2.5rem', 
              background: '#f8fafc' 
            }}>
              {parkingsLoading && <div style={{ gridColumn: '1/-1', padding: '5rem', textAlign: 'center', color: '#64748b', fontSize: '1rem' }}>
                <div style={{ marginBottom: '1rem', fontSize: '2rem' }}>⌛</div>
                Chargement des parkings en cours...
              </div>}
              {!parkingsLoading && filteredParkings.length === 0 && <div style={{ gridColumn: '1/-1', padding: '5rem', textAlign: 'center', color: '#64748b', fontSize: '1rem' }}>
                Aucun parking disponible pour le moment.
              </div>}
              {filteredParkings.map(pk => {
                const dc = pk.nbPlacesDisponibles === 0 ? '#ef4444' : pk.nbPlacesDisponibles < 10 ? '#f59e0b' : '#10b981';
                const mainImg = toAbsBackendUrl(pk.logoParking || (pk.imageUrls && pk.imageUrls[0]) || '');
                
                return (
                  <div key={pk.id} 
                    style={{ 
                      background: '#fff', 
                      borderRadius: '28px', 
                      overflow: 'hidden', 
                      transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                      display: 'flex',
                      flexDirection: 'column',
                      opacity: pk.nbPlacesDisponibles === 0 ? 0.7 : 1,
                      position: 'relative',
                      height: '420px', // Hauteur fixe pour un bel effet carte
                      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
                    }}
                    onMouseEnter={e => { 
                      if (pk.nbPlacesDisponibles > 0) { 
                        e.currentTarget.style.transform = 'translateY(-12px) scale(1.02)';
                        e.currentTarget.style.boxShadow = '0 30px 60px -12px rgba(0, 0, 0, 0.25)'; 
                      } 
                    }}
                    onMouseLeave={e => { 
                      e.currentTarget.style.transform = 'translateY(0) scale(1)';
                      e.currentTarget.style.boxShadow = '0 10px 25px -5px rgba(0, 0, 0, 0.1)'; 
                    }}>
                    
                    {/* Carousel d'images en Background complet */}
                    <div style={{ position: 'absolute', inset: 0, zIndex: 1 }}>
                      <div className="no-scrollbar" style={{ 
                        display: 'flex', 
                        overflowX: 'auto', 
                        scrollSnapType: 'x mandatory', 
                        width: '100%', 
                        height: '100%',
                        WebkitOverflowScrolling: 'touch',
                        scrollbarWidth: 'none',
                        msOverflowStyle: 'none'
                      }}>
                        {((pk.imageUrls && pk.imageUrls.length > 0) ? pk.imageUrls : [pk.logoParking]).map((img, idx) => (
                          <div key={idx} style={{ minWidth: '100%', height: '100%', scrollSnapAlign: 'start' }}>
                            <img 
                              src={toAbsBackendUrl(img) || 'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&q=80&w=800'} 
                              alt={`${pk.nom}`} 
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1590674854102-8249bb8365c4?auto=format&fit=crop&q=80&w=800'; }}
                            />
                          </div>
                        ))}
                      </div>
                      
                      {/* Overlay dégradé pour la lisibilité */}
                      <div style={{ 
                        position: 'absolute', inset: 0, 
                        background: 'linear-gradient(to bottom, rgba(0,0,0,0) 20%, rgba(0,0,0,0.4) 60%, rgba(0,0,0,0.95) 100%)',
                        zIndex: 2,
                        pointerEvents: 'none' // Permet de scroller à travers l'overlay
                      }}></div>
                    </div>

                    {/* Dots de navigation (plus visibles) */}
                    {pk.imageUrls && pk.imageUrls.length > 1 && (
                      <div style={{ 
                        position: 'absolute', bottom: '140px', left: '50%', transform: 'translateX(-50%)',
                        display: 'flex', gap: '8px', zIndex: 10, background: 'rgba(0,0,0,0.4)', padding: '6px 12px', borderRadius: '20px', backdropFilter: 'blur(4px)'
                      }}>
                        {pk.imageUrls.map((_, idx) => (
                          <div key={idx} style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#fff', opacity: 0.9, boxShadow: '0 0 4px rgba(0,0,0,0.5)' }}></div>
                        ))}
                      </div>
                    )}

                    {/* Badge disponibilité en haut */}
                    <div style={{ 
                      position: 'absolute', top: '20px', right: '20px', zIndex: 10,
                      padding: '0.6rem 1.2rem', borderRadius: '12px', background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(8px)',
                      fontSize: '0.8rem', fontWeight: 800, color: dc, display: 'flex', alignItems: 'center', gap: '8px'
                    }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: dc }}></span>
                      {pk.nbPlacesDisponibles} places
                    </div>

                    {/* Content Overlaid en bas */}
                    <div style={{ position: 'relative', zIndex: 5, marginTop: 'auto', padding: '2rem', width: '100%' }}>
                      <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#fff', marginBottom: '0.4rem', textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}>{pk.nom}</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                        <span style={{ fontSize: '1rem' }}>📍</span>
                        <span style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.85)', fontWeight: 500 }}>{pk.adresse}</span>
                      </div>
                      
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.6)', fontWeight: 700, textTransform: 'uppercase' }}>Capacité</span>
                          <span style={{ fontSize: '1rem', fontWeight: 800, color: '#fff' }}>{pk.capaciteTotale} places</span>
                        </div>

                        <button 
                          onClick={() => pk.nbPlacesDisponibles > 0 && sv(pk)}
                          disabled={pk.nbPlacesDisponibles === 0}
                          style={{ 
                            padding: '0.85rem 2rem', borderRadius: '16px', 
                            background: pk.nbPlacesDisponibles > 0 ? '#fff' : 'rgba(255,255,255,0.2)',
                            color: pk.nbPlacesDisponibles > 0 ? '#1e293b' : 'rgba(255,255,255,0.5)',
                            border: 'none', fontWeight: 800, fontSize: '0.9rem', cursor: pk.nbPlacesDisponibles > 0 ? 'pointer' : 'not-allowed',
                            transition: 'all 0.3s', boxShadow: '0 10px 20px rgba(0,0,0,0.2)'
                          }}
                          onMouseEnter={e => { if (pk.nbPlacesDisponibles > 0) e.currentTarget.style.background = '#f1f5f9'; }}
                          onMouseLeave={e => { if (pk.nbPlacesDisponibles > 0) e.currentTarget.style.background = '#fff'; }}
                        >
                          {pk.nbPlacesDisponibles > 0 ? 'Réserver' : 'Complet'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* === SCREEN 2: NIVEAUX === */}
        {step === 2 && parking && (
          <div style={{ background: '#fff', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 24px 64px rgba(0,0,0,0.35)' }}>
            <div style={{ padding: '1rem 2rem', borderBottom: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <button onClick={gv} style={{ background: 'none', border: '1px solid #e2e8f0', color: '#64748b', fontFamily: 'inherit', fontSize: '0.8rem', fontWeight: 600, padding: '0.4rem 0.85rem', borderRadius: '7px', cursor: 'pointer' }}>← Retour</button>
              <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#1e293b' }}>{parking.nom}</div>
                <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Choisissez un etage</div>
              </div>
            </div>
            <div style={{ padding: '1.5rem 2rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '1rem' }}>
              {placesLoading && <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.88rem' }}>Chargement...</div>}
              {!placesLoading && cNiv.length === 0 && <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.88rem' }}>Aucun niveau disponible.</div>}
              {cNiv.map(n => {
                const dc = n.dispo === 0 ? '#ef4444' : n.dispo < 5 ? '#f59e0b' : '#10b981';
                return (
                  <div key={n.id} onClick={() => n.dispo > 0 && sn(n)}
                    style={{ border: '1.5px solid #e2e8f0', borderRadius: '12px', padding: '1.5rem 1rem', textAlign: 'center', cursor: n.dispo > 0 ? 'pointer' : 'not-allowed', transition: 'all 0.2s', background: '#fff', opacity: n.dispo === 0 ? 0.5 : 1 }}
                    onMouseEnter={e => { if (n.dispo > 0) { e.currentTarget.style.borderColor = '#3b82f6'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(59,130,246,0.1)'; } }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.boxShadow = 'none'; }}>
                    <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#1e293b' }}>{n.label}</div>
                    <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '0.3rem' }}>Etage {n.num >= 0 ? n.num : 'Sous-sol'}</div>
                    <div style={{ marginTop: '0.7rem', fontSize: '0.82rem', fontWeight: 600, color: dc }}>{n.dispo} place{n.dispo > 1 ? 's' : ''} libre{n.dispo > 1 ? 's' : ''}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* === SCREEN 3: PLAN === */}
        {step === 3 && niveau && (
          <div style={{ background: '#fff', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 24px 64px rgba(0,0,0,0.35)' }}>
            <div style={{ padding: '1rem 2rem', borderBottom: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <button onClick={gn} style={{ background: 'none', border: '1px solid #e2e8f0', color: '#64748b', fontFamily: 'inherit', fontSize: '0.8rem', fontWeight: 600, padding: '0.4rem 0.85rem', borderRadius: '7px', cursor: 'pointer' }}>← Retour</button>
              <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#1e293b' }}>{pName} — {fName}</div>
                <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Cliquez sur une place verte pour la reserver</div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', borderBottom: '1px solid #e2e8f0', background: '#fff' }}>
              <div style={{ padding: '0.9rem 0.5rem', textAlign: 'center', borderRight: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#1e293b' }}>{st.total}</div>
                <div style={{ fontSize: '0.67rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94a3b8', marginTop: '0.15rem' }}>Total</div>
              </div>
              <div style={{ padding: '0.9rem 0.5rem', textAlign: 'center', borderRight: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#10b981' }}>{st.libre}</div>
                <div style={{ fontSize: '0.67rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94a3b8', marginTop: '0.15rem' }}>Disponibles</div>
              </div>
              <div style={{ padding: '0.9rem 0.5rem', textAlign: 'center' }}>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ef4444' }}>{st.occ}</div>
                <div style={{ fontSize: '0.67rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94a3b8', marginTop: '0.15rem' }}>Occupees</div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', minHeight: '560px' }} className="plan-layout">
              <div style={{ background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem', overflow: 'auto', minHeight: '560px', borderRight: '1px solid #e2e8f0', position: 'relative' }}>
                {console.log('Rendu du plan - places:', places, 'bgUrl:', bgUrl)}
                {!bgUrl && places.length === 0 && (
                  <div style={{ textAlign: 'center', color: '#64748b' }}>
                    <div style={{ fontSize: '2.5rem', marginBottom: '0.7rem', opacity: 0.4 }}>🅿️</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 600, color: '#94a3b8' }}>Aucun plan configure</div>
                    <div style={{ fontSize: '0.8rem', color: '#475569', marginTop: '0.4rem', lineHeight: 1.6 }}>Importez le plan JSON<br />pour afficher le plan.</div>
                  </div>
                )}
                {!bgUrl && places.length > 0 && (
                  <div style={{ position: 'relative', maxWidth: '100%', width: '100%', aspectRatio: '16/9', background: '#ffffff', borderRadius: '10px', overflow: 'hidden', display: 'inline-block', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
                    <div style={{ position: 'absolute', inset: 0 }}>
                      {places.map(p => {
                        const isSelected = p.id === selId;
                        const bgColors = { libre: 'rgba(16,185,129,.82)', reservee: 'rgba(245,158,11,.82)', occupee: 'rgba(239,68,68,.82)', bloquee: 'rgba(71,85,105,.85)' };
                        return (
                          <div
                            key={p.id}
                            onClick={() => p.status === 'libre' && setSelId(p.id)}
                            style={{
                              position: 'absolute',
                              left: `${p.x ?? 0}%`,
                              top: `${p.y ?? 0}%`,
                              width: `${(p.w ?? 0) || 6}%`,
                              height: `${(p.h ?? 0) || 6}%`,
                              borderRadius: '4px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontFamily: 'monospace',
                              fontSize: 'clamp(0.42rem, 1vw, 0.68rem)',
                              fontWeight: 700,
                              color: '#fff',
                              textShadow: '0 1px 3px rgba(0,0,0,.8)',
                              border: isSelected ? '2.5px solid #fff' : '1.5px solid rgba(255,255,255,.6)',
                              boxShadow: isSelected ? '0 0 0 2.5px #fff, 0 0 0 5px #3b82f6' : 'none',
                              transform: isSelected ? 'scale(1.12)' : 'scale(1)',
                              zIndex: isSelected ? 10 : 1,
                              background: bgColors[p.status] || bgColors.libre,
                              cursor: p.status === 'libre' ? 'pointer' : 'not-allowed',
                              transition: 'transform 0.12s, box-shadow 0.12s',
                              userSelect: 'none',
                            }}
                            title={`Place ${p.number} — ${TL[p.type] || p.type}`}
                          >
                            {p.number || ''}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
                {bgUrl && (
                  <div style={{ position: 'relative', maxWidth: '100%', borderRadius: '10px', overflow: 'hidden', display: 'inline-block' }}>
                    <img src={bgUrl} alt="Plan" draggable={false} style={{ display: 'block', width: '100%', height: 'auto', userSelect: 'none' }} />
                    <div style={{ position: 'absolute', inset: 0 }}>
                      {places.map(p => {
                        const isSelected = p.id === selId;
                        const bgColors = { libre: 'rgba(16,185,129,.82)', reservee: 'rgba(245,158,11,.82)', occupee: 'rgba(239,68,68,.82)', bloquee: 'rgba(71,85,105,.85)' };
                        return (
                          <div
                            key={p.id}
                            onClick={() => p.status === 'libre' && setSelId(p.id)}
                            style={{
                              position: 'absolute',
                              left: `${p.x ?? 0}%`,
                              top: `${p.y ?? 0}%`,
                              width: `${(p.w ?? 0) || 6}%`,
                              height: `${(p.h ?? 0) || 6}%`,
                              borderRadius: '4px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontFamily: 'monospace',
                              fontSize: 'clamp(0.42rem, 1vw, 0.68rem)',
                              fontWeight: 700,
                              color: '#fff',
                              textShadow: '0 1px 3px rgba(0,0,0,.8)',
                              border: isSelected ? '2.5px solid #fff' : '1.5px solid rgba(255,255,255,.6)',
                              boxShadow: isSelected ? '0 0 0 2.5px #fff, 0 0 0 5px #3b82f6' : 'none',
                              transform: isSelected ? 'scale(1.12)' : 'scale(1)',
                              zIndex: isSelected ? 10 : 1,
                              background: bgColors[p.status] || bgColors.libre,
                              cursor: p.status === 'libre' ? 'pointer' : 'not-allowed',
                              transition: 'transform 0.12s, box-shadow 0.12s',
                              userSelect: 'none',
                            }}
                            title={`Place ${p.number} — ${TL[p.type] || p.type}`}
                          >
                            {p.number || ''}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div style={{ background: '#fff', display: 'flex', flexDirection: 'column' }}>
                <div style={{ padding: '1.2rem 1.4rem', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#1e293b', textTransform: 'uppercase', letterSpacing: '0.4px' }}>Votre reservation</div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.2rem' }}>
                    {selPlace ? `Place ${selPlace.number} selectionnee` : 'Aucune place selectionnee'}
                  </div>
                </div>

                <div style={{ padding: '1.2rem 1.4rem', flex: 1 }}>
                  {!selPlace && (
                    <div style={{ padding: '2rem 1rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.82rem', lineHeight: 1.6 }}>
                      <strong style={{ display: 'block', color: '#64748b', fontSize: '0.88rem', marginBottom: '0.4rem' }}>Comment reserver ?</strong>
                      Cliquez sur une case <span style={{ color: '#10b981', fontWeight: 700 }}>verte</span> sur le plan pour selectionner une place disponible.
                    </div>
                  )}

                  {selPlace && (
                    <div>
                      <div style={{ marginBottom: '1rem' }}>
                        <label style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94a3b8', display: 'block', marginBottom: '0.3rem' }}>Véhicule</label>
                        {vehicles.length > 0 ? (
                          <select value={selectedVehicleId} onChange={e => { setSelectedVehicleId(e.target.value); setShowAddVehicle(false); }}
                            style={{ width: '100%', padding: '0.6rem 0.75rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '7px', color: '#1e293b', fontFamily: 'inherit', fontSize: '0.82rem', outline: 'none' }}>
                            <option value="">Choisir...</option>
                            {vehicles.map(v => <option key={v.id} value={v.id}>{v.matricule} — {v.type}</option>)}
                          </select>
                        ) : (
                          <div style={{ fontSize: '0.82rem', color: '#94a3b8' }}>Aucun véhicule enregistré</div>
                        )}
                        {!showAddVehicle && (
                          <button onClick={() => setShowAddVehicle(true)} style={{ marginTop: '0.4rem', fontSize: '0.72rem', color: '#3b82f6', background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontWeight: 600 }}>+ Ajouter un véhicule</button>
                        )}
                        {showAddVehicle && (
                          <div style={{ marginTop: '0.5rem', display: 'grid', gap: '0.4rem' }}>
                            <input placeholder="Matricule" value={newMatricule} onChange={e => setNewMatricule(e.target.value)}
                              style={{ width: '100%', padding: '0.5rem 0.6rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '6px', color: '#1e293b', fontFamily: 'inherit', fontSize: '0.8rem', outline: 'none' }} />
                            <div style={{ display: 'flex', gap: '0.4rem' }}>
                              <select value={newVehiculeType} onChange={e => setNewVehiculeType(e.target.value)}
                                style={{ flex: 1, padding: '0.5rem 0.6rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '6px', color: '#1e293b', fontFamily: 'inherit', fontSize: '0.8rem', outline: 'none' }}>
                                <option value="STANDARD">Standard</option>
                                <option value="HANDICAP">Handicap</option>
                                <option value="ELECTRIQUE">Électrique</option>
                                <option value="VIP">VIP</option>
                                <option value="MOTO">Moto</option>
                              </select>
                              <button onClick={handleAddVehicle} style={{ padding: '0.5rem 0.8rem', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer' }}>Ajouter</button>
                            </div>
                          </div>
                        )}
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem', marginBottom: '1rem' }}>
                        <div>
                          <label style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94a3b8', display: 'block', marginBottom: '0.3rem' }}>Date</label>
                          <input type="date" value={dateF} onChange={e => setDateF(e.target.value)}
                            style={{ width: '100%', padding: '0.6rem 0.75rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '7px', color: '#1e293b', fontFamily: 'inherit', fontSize: '0.82rem', outline: 'none' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94a3b8', display: 'block', marginBottom: '0.3rem' }}>Heure</label>
                          <input type="time" value={timeF} onChange={e => setTimeF(e.target.value)}
                            style={{ width: '100%', padding: '0.6rem 0.75rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '7px', color: '#1e293b', fontFamily: 'inherit', fontSize: '0.82rem', outline: 'none' }} />
                        </div>
                      </div>

                      <div style={{ marginBottom: '1rem' }}>
                        <label style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94a3b8', display: 'block', marginBottom: '0.3rem' }}>Durée</label>
                        <select value={duration} onChange={e => setDuration(Number(e.target.value))}
                          style={{ width: '100%', padding: '0.6rem 0.75rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '7px', color: '#1e293b', fontFamily: 'inherit', fontSize: '0.82rem', outline: 'none' }}>
                          <option value={1}>1 heure</option>
                          <option value={2}>2 heures</option>
                          <option value={3}>3 heures</option>
                          <option value={4}>4 heures</option>
                          <option value={8}>8 heures</option>
                          <option value={24}>24 heures</option>
                        </select>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #f1f5f9' }}>
                        <span style={{ fontSize: '0.78rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Parking</span>
                        <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#1e293b' }}>{pName}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #f1f5f9' }}>
                        <span style={{ fontSize: '0.78rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Niveau</span>
                        <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#1e293b' }}>{fName}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #f1f5f9' }}>
                        <span style={{ fontSize: '0.78rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Place n°</span>
                        <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#1e293b' }}>{selPlace.number || '—'}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #f1f5f9' }}>
                        <span style={{ fontSize: '0.78rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Type</span>
                        <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#1e293b' }}>{TL[selPlace.type] || selPlace.type}</span>
                      </div>

                      <div style={{ background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '10px', padding: '1rem', textAlign: 'center', margin: '1rem 0' }}>
                        <div style={{ fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#0369a1', marginBottom: '0.3rem' }}>Montant estime ({duration}h)</div>
                        <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a' }}>{selPrice.toFixed(2)} MAD</div>
                        <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '0.2rem' }}>Dirham marocain (MAD)</div>
                      </div>
                    </div>
                  )}
                </div>

                <div style={{ padding: '0.85rem 1.4rem', borderTop: '1px solid #f1f5f9', borderBottom: '1px solid #f1f5f9', display: 'flex', flexDirection: 'column', gap: '0.4rem', background: '#fafafa' }}>
                  <LegendItem color="rgba(16,185,129,.82)" label="Disponible — cliquez pour reserver" />
                  <LegendItem color="rgba(245,158,11,.82)" label="Deja reservee" />
                  <LegendItem color="rgba(239,68,68,.82)" label="Occupee" />
                  <LegendItem color="rgba(71,85,105,.85)" label="Bloquee" />
                </div>

                <div style={{ padding: '1.2rem 1.4rem', borderTop: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  <button onClick={handleRes} disabled={!selPlace}
                    style={{ width: '100%', padding: '0.8rem', background: selPlace ? '#3b82f6' : '#cbd5e1', color: '#fff', border: 'none', borderRadius: '8px', fontFamily: 'inherit', fontSize: '0.85rem', fontWeight: 700, cursor: selPlace ? 'pointer' : 'not-allowed', transition: 'all 0.2s' }}
                    onMouseEnter={e => { if (selPlace) e.currentTarget.style.background = '#2563eb'; }}
                    onMouseLeave={e => { if (selPlace) e.currentTarget.style.background = '#3b82f6'; }}>
                    {selPlace ? `Reserver — ${selPrice.toFixed(2)} MAD` : 'Selectionnez une place libre'}
                  </button>
                  {selPlace && (
                    <button onClick={() => setSelId(null)} style={{ width: '100%', padding: '0.8rem', background: 'none', border: '1px solid #e2e8f0', borderRadius: '8px', fontFamily: 'inherit', fontSize: '0.8rem', color: '#64748b', cursor: 'pointer' }}>
                      Reinitialiser la selection
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* === SUCCESS === */}
        {success && ticket && (
          <div style={{ background: '#fff', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 24px 64px rgba(0,0,0,0.35)', maxWidth: '520px', margin: '0 auto', textAlign: 'center', padding: '3rem 2rem' }}>
            <div style={{ width: '70px', height: '70px', margin: '0 auto 1.5rem', background: '#d1fae5', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem' }}>✓</div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#1e293b', marginBottom: '0.4rem' }}>Reservation confirmee !</h2>
            <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '2rem' }}>Votre place a ete reservee avec succes.</p>

            <div style={{ background: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: '12px', padding: '1.5rem', marginBottom: '2rem', textAlign: 'left' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0', borderBottom: '1px solid #f1f5f9' }}>
                <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>N° Reservation</span>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#3b82f6' }}>{ticket.id}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0', borderBottom: '1px solid #f1f5f9' }}>
                <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Parking</span>
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#1e293b' }}>{ticket.parking}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0', borderBottom: '1px solid #f1f5f9' }}>
                <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Niveau</span>
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#1e293b' }}>{ticket.floor}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0', borderBottom: '1px solid #f1f5f9' }}>
                <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Place n°</span>
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#1e293b' }}>{ticket.placeNumber}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0', borderBottom: '1px solid #f1f5f9' }}>
                <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Type</span>
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#1e293b' }}>{TL[ticket.placeType] || ticket.placeType}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0', borderBottom: '1px solid #f1f5f9' }}>
                <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Date</span>
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#1e293b' }}>{ticket.date} a {ticket.time}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0' }}>
                <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Montant</span>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#10b981' }}>{ticket.price} MAD</span>
              </div>
            </div>

            <button onClick={reset}
              style={{ padding: '0.75rem 2rem', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: '8px', fontFamily: 'inherit', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer', transition: 'background 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.background = '#2563eb'}
              onMouseLeave={e => e.currentTarget.style.background = '#3b82f6'}>
              Nouvelle reservation
            </button>
          </div>
        )}

        {/* === MODAL === */}
        {modal && (
          <div style={{ position: 'fixed', inset: 0, zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)' }}>
            <div style={{ background: '#fff', borderRadius: '16px', maxWidth: '460px', width: '90%', overflow: 'hidden', boxShadow: '0 24px 64px rgba(0,0,0,0.35)' }}>
              <div style={{ padding: '1.5rem 1.8rem', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#1e293b' }}>Confirmer la reservation</h3>
                <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.2rem' }}>Verifiez les details avant de confirmer.</p>
              </div>
              <div style={{ padding: '1.5rem 1.8rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #f1f5f9' }}>
                  <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Parking</span>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#1e293b' }}>{pName}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #f1f5f9' }}>
                  <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Niveau</span>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#1e293b' }}>{fName}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #f1f5f9' }}>
                  <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Place n°</span>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#1e293b' }}>{selPlace?.number}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #f1f5f9' }}>
                  <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Type</span>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#1e293b' }}>{selPlace ? (TL[selPlace.type] || selPlace.type) : ''}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #f1f5f9' }}>
                  <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Date</span>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#1e293b' }}>{dateF}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #f1f5f9' }}>
                  <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Heure</span>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#1e293b' }}>{timeF}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #f1f5f9' }}>
                  <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Durée</span>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#1e293b' }}>{duration}h</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0' }}>
                  <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Montant estime</span>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#1e293b' }}>{selPrice.toFixed(2)} MAD</span>
                </div>
                <div style={{ marginTop: '1.2rem', padding: '1rem', background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0369a1' }}>Total</span>
                  <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>{selPrice.toFixed(2)} MAD</span>
                </div>
              </div>
              <div style={{ padding: '1rem 1.8rem', borderTop: '1px solid #e2e8f0', display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button onClick={() => setModal(false)} style={{ padding: '0.55rem 1.2rem', background: 'none', border: '1px solid #e2e8f0', borderRadius: '7px', fontFamily: 'inherit', fontSize: '0.8rem', color: '#64748b', cursor: 'pointer', fontWeight: 600 }}>Annuler</button>
                <button onClick={confirm} style={{ padding: '0.55rem 1.5rem', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: '7px', fontFamily: 'inherit', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#2563eb'}
                  onMouseLeave={e => e.currentTarget.style.background = '#3b82f6'}>
                  Confirmer
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

function LegendItem({ color, label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
      <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: color, flexShrink: 0 }} />
      <span style={{ fontSize: '0.72rem', color: '#64748b' }}>{label}</span>
    </div>
  );
}
