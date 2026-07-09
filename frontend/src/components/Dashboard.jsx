import React, { useState, useEffect, useMemo } from 'react';
import { 
  Users, Activity, Zap, TrendingUp, MapPin, 
  ArrowUpRight, ArrowDownLeft, Calendar, Clock,
  Search, Filter, Download, Plus, Map as MapIcon,
  ChevronRight, MoreVertical, LayoutGrid, List, AlertCircle, RefreshCw
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, 
  CartesianGrid, Tooltip as RechartsTooltip, BarChart, Bar, Cell,
  PieChart, Pie
} from 'recharts';
import { MapContainer, TileLayer, CircleMarker, Tooltip, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

/* ─────────────────────── CONFIGURATION & DATA ─────────────────────── */
const SRM_AGENCIES = [
  { id: 'S1', name: 'Siège SRM CS', coords: [33.5898, -7.6038], type: 'SIEGE' },
  { id: 'A1', name: 'Direction Anfa', coords: [33.5731, -7.5898], type: 'DP' },
  { id: 'A2', name: 'Direction Hassani', coords: [33.5511, -7.6658], type: 'DP' },
  { id: 'A3', name: 'Direction Ain Chock', coords: [33.5211, -7.6058], type: 'DP' },
  { id: 'A4', name: 'Direction Moulay Rachid', coords: [33.5411, -7.4858], type: 'DP' },
  { id: 'A5', name: 'Direction Bernoussi', coords: [33.6011, -7.4958], type: 'DP' },
  { id: 'A6', name: 'Direction Mohammadia', coords: [33.6811, -7.3858], type: 'DP' },
  { id: 'A7', name: 'Direction El Jadida', coords: [33.2311, -8.5058], type: 'DP' },
  { id: 'A8', name: 'Direction Settat', coords: [33.0011, -7.6158], type: 'DP' },
  { id: 'A9', name: 'Direction Berrechid', coords: [33.2611, -7.5858], type: 'DP' },
  { id: 'A10', name: 'Direction Benslimane', coords: [33.6111, -7.1158], type: 'DP' },
  { id: 'A11', name: 'Direction Sidi Bennour', coords: [32.6511, -8.4358], type: 'DP' },
  { id: 'A12', name: 'Direction Mediouna', coords: [33.4511, -7.5158], type: 'DP' },
  { id: 'A13', name: 'Direction Nouaceur', coords: [33.3611, -7.5858], type: 'DP' },
  { id: 'A14', name: 'Direction Azemmour', coords: [33.2811, -8.3458], type: 'DP' },
  { id: 'A15', name: 'Direction Bir Jdid', coords: [33.1511, -7.9958], type: 'DP' },
  { id: 'A16', name: 'Direction Bouznika', coords: [33.7811, -7.1558], type: 'DP' },
  { id: 'A17', name: 'Direction Sidi Rahal', coords: [33.2911, -8.0258], type: 'DP' },
  { id: 'A18', name: 'Direction Deroua', coords: [33.3511, -7.5258], type: 'DP' },
  { id: 'A19', name: 'Direction Had Soualem', coords: [33.3211, -7.8558], type: 'DP' },
    { id: 'C1', name: 'Direction Sidi Othmane', coords: [33.60, -7.58], type: 'DP' },
  { id: 'C2', name: 'Direction Ben Msik', coords: [33.61, -7.57], type: 'DP' },
  { id: 'C3', name: 'Direction Sbata', coords: [33.62, -7.55], type: 'DP' },
  { id: 'C4', name: 'Direction Maarif', coords: [33.63, -7.54], type: 'DP' },
  { id: 'C5', name: 'Direction Bourgogne', coords: [33.64, -7.53], type: 'DP' },
  { id: 'C6', name: 'Direction Roche Noire', coords: [33.65, -7.52], type: 'DP' },
  { id: 'C7', name: 'Direction Belvedere', coords: [33.66, -7.51], type: 'DP' },
  { id: 'C8', name: 'Direction Hay Mohammadi', coords: [33.67, -7.50], type: 'DP' },
  { id: 'C9', name: 'Direction Ain Sebaa', coords: [33.68, -7.49], type: 'DP' },
  { id: 'C10', name: 'Direction Sidi Moumen', coords: [33.69, -7.48], type: 'DP' },
];

// DP_STATS will be computed dynamically within the component

/* ─────────────────────── SUB-COMPONENTS ─────────────────────── */

const StatCard = ({ title, value, trend, icon: Icon, color, subValue, delay, isRTL }) => (
  <div className={`stat-card fade-in-up ${delay}`} style={{ padding: '1.15rem', flex: 1, position: 'relative', overflow: 'hidden' }}>
    <div className="stat-card-glow" style={{ background: color }}></div>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem', flexDirection: isRTL ? 'row-reverse' : 'row' }}>
      <div style={{ padding: '0.75rem', borderRadius: '1rem', background: 'var(--surface-alt)', border: '1px solid var(--glass-border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Icon size={20} color={color} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', color: trend > 0 ? 'var(--secondary)' : '#ef4444', fontSize: '0.75rem', fontWeight: '800', background: trend > 0 ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)', padding: '0.25rem 0.6rem', borderRadius: '2rem', flexDirection: isRTL ? 'row-reverse' : 'row' }}>
        {trend > 0 ? <ArrowUpRight size={14} /> : <ArrowDownLeft size={14} />} {Math.abs(trend)}%
      </div>
    </div>
    <div style={{ textAlign: isRTL ? 'right' : 'left' }}>
      <h3 style={{ fontSize: '1.75rem', fontWeight: '900', color: 'var(--text-main)', margin: 0, letterSpacing: '-0.03em' }}>{value}</h3>
      <p style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-muted)', margin: '0.2rem 0 0.5rem 0' }}>{title}</p>
      <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', opacity: 0.8 }}>{subValue}</p>
    </div>
  </div>
);

// Map focus controller
const MapController = ({ dp, searchResult }) => {
  const map = useMap();
  useEffect(() => {
    if (searchResult) {
      map.flyTo(searchResult.coords, 14, { duration: 1.5 });
    } else if (dp !== 'All') {
      const agency = SRM_AGENCIES.find(a => a.name.includes(dp));
      if (agency) map.flyTo(agency.coords, 13, { duration: 1 });
    }
  }, [dp, searchResult, map]);
  return null;
};

const Dashboard = ({ stats, peList, auditLogs, allDps = [], t, lang, userRole, setIsCreating, setCurrentPE, setRejectMode, setActiveTab }) => {
  const [selectedDp, setSelectedDp] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [mapSearch, setMapSearch] = useState('');
  const [mapSearchResult, setMapSearchResult] = useState(null);
  const [showMapSuggestions, setShowMapSuggestions] = useState(false);

  const isRTL = lang === 'ar';
  const filteredPEs = useMemo(() => {
    return (peList || []).filter(pe => {
      const matchesDp = selectedDp === 'All' || pe.dp === selectedDp;
      const matchesQuery = (pe.nomPrenom || '').toLowerCase().includes(searchQuery.toLowerCase());
      return matchesDp && matchesQuery;
    });
  }, [peList, selectedDp, searchQuery]);

  if (!t || !t.dashboard) return <div style={{ padding: '2rem', textAlign: 'center' }}>Chargement...</div>;

  const mapSuggestions = useMemo(() => {
    if (!mapSearch) return [];
    const lower = mapSearch.toLowerCase();
    const agencies = SRM_AGENCIES.filter(a => a.name.toLowerCase().includes(lower)).map(a => ({ ...a, category: 'AGENCY' }));
    const pes = (peList || []).filter(p => p.nomPrenom?.toLowerCase().includes(lower) && p.coordonneesGps).map(p => ({ 
      id: p.id, name: p.nomPrenom, coords: p.coordonneesGps.split(',').map(Number), category: 'PE' 
    }));
    return [...agencies, ...pes].slice(0, 5);
  }, [mapSearch, peList]);

  const dpStats = useMemo(() => {
    if (!peList || peList.length === 0) {
      return [
        { name: 'Anfa', value: 25, color: '#00A3E0' },
        { name: 'Hassani', value: 25, color: '#0ea5e9' },
        { name: 'Ain Chock', value: 25, color: '#3b82f6' },
        { name: 'M. Rachid', value: 25, color: '#6366f1' },
      ];
    }
    const counts = {};
    peList.forEach(pe => {
      const dp = pe.dp || 'Inconnu';
      counts[dp] = (counts[dp] || 0) + 1;
    });
    const total = peList.length;
    const colors = ['#00A3E0', '#0ea5e9', '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7'];
    return Object.entries(counts).map(([name, count], i) => ({
      name,
      value: Math.round((count / total) * 100),
      color: colors[i % colors.length]
    })).sort((a, b) => b.value - a.value);
  }, [peList]);

  const handleMapSearch = (e) => {
    setMapSearch(e.target.value);
    setShowMapSuggestions(true);
  };

  const selectSuggestion = (sug) => {
    setMapSearchResult({ name: sug.name, coords: sug.coords });
    setMapSearch(sug.name);
    setShowMapSuggestions(false);
  };

  const displayTotalPE = stats.totalPE + (peList?.length || 0);
  const displayTotalProvisions = (stats.totalProvisions || 0) + ((peList?.length || 0) * 500);

  const upcomingRDV = [
    { id: 1, pe: 'Mohamed Alami', type: 'Visite Technique', date: 'Aujourd\'hui 10:00', status: 'Confirmé', color: '#00A3E0' },
    { id: 2, pe: 'Fatima Zahra', type: 'Installation SI', date: 'Demain 14:30', status: 'En attente', color: '#f59e0b' },
    { id: 3, pe: 'Hassan Benali', type: 'Signature Contrat', date: '02/05 09:00', status: 'Confirmé', color: '#22c55e' },
  ];



  return (
    <div className="dashboard-view" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', animation: 'fadeIn 0.6s ease-out' }} dir={(lang === 'ar' ? 'rtl' : lang === 'en' ? 'ltr' : 'ltr')}>
      
      {/* ── HEADER FILTERS ────────────────────────────────── */}
      <div className="glass-panel dashboard-header-filters" style={{ padding: '0.75rem 1.25rem', borderRadius: '1rem', flexWrap: 'wrap', gap: '1rem', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flex: 1, flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
           <div style={{ position: 'relative', flex: 1, maxWidth: '350px' }}>
              <Search size={16} style={{ position: 'absolute', [(lang === 'ar' ? 'right' : lang === 'en' ? 'left' : 'left')]: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input 
                type="text" 
                placeholder={t.common.search} 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ width: '100%', padding: (lang === 'ar' ? '0.6rem 2.5rem 0.6rem 1rem' : lang === 'en' ? '0.6rem 1rem 0.6rem 2.5rem' : '0.6rem 1rem 0.6rem 2.5rem'), borderRadius: '0.75rem', background: 'var(--surface-alt)', border: '1px solid var(--glass-border)', color: 'var(--text-main)', fontSize: '0.85rem' }}
              />
           </div>

           <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'var(--surface-alt)', padding: '0.4rem 0.75rem', borderRadius: '0.75rem', border: '1px solid var(--glass-border)', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
              <Filter size={14} color="var(--text-muted)" />
              <select value={selectedDp} onChange={(e) => setSelectedDp(e.target.value)} style={{ background: 'transparent', border: 'none', color: 'var(--text-main)', fontWeight: '700', cursor: 'pointer', outline: 'none', fontSize: '0.8rem' }}>
                <option value="All">{t.dashboard.all_dp}</option>
                {allDps.map(d => (
                  <option key={d} value={d}>{isRTL ? `مديرية ${d}` : `DP ${d}`}</option>
                ))}
              </select>
           </div>
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>

           <button className="btn-premium btn-premium-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }} onClick={() => { setActiveTab('agents'); setIsCreating(true); setCurrentPE(null); }}>
              <Plus size={14} /> {t.common.add}
           </button>
        </div>
      </div>

      {/* ── STATS GRID ───────────────────────────────────── */}
      <div className="stats-grid" style={{ gap: '1.25rem' }}>
        <StatCard title={t.dashboard.total_pe} value={displayTotalPE} trend={12} icon={Users} color="var(--primary)" subValue={(lang === 'ar' ? 'جهة الدار البيضاء' : lang === 'en' ? 'Casablanca Region' : 'Région Casablanca')} delay="delay-1" isRTL={isRTL} />
        <StatCard title={t.dashboard.pending} value={stats.pendingValidation} trend={-5} icon={Activity} color="var(--tertiary)" subValue={(lang === 'ar' ? 'أولوية عالية' : lang === 'en' ? 'High Priority' : 'Priorité haute')} delay="delay-2" isRTL={isRTL} />
        <StatCard title={t.dashboard.global_flow} value={`${(displayTotalProvisions/1000).toFixed(1)}k`} trend={24} icon={Zap} color="var(--secondary)" subValue={(lang === 'ar' ? 'درهم هذا الشهر' : lang === 'en' ? 'MAD this month' : 'MAD ce mois')} delay="delay-3" isRTL={isRTL} />
        <StatCard title={t.dashboard.activation_rate} value="84%" trend={3} icon={TrendingUp} color="#6366F1" subValue={(lang === 'ar' ? 'الهدف: 90%' : lang === 'en' ? 'Goal: 90%' : 'Objectif: 90%')} delay="delay-4" isRTL={isRTL} />
      </div>

      {/* ── MAP & DISTRIBUTION ───────────────────────────── */}
      <div className="dashboard-main-grid" style={{ gap: '1.25rem' }}>
        
        {/* MAP CARD */}
        <div className="stat-card" style={{ padding: '1.25rem', height: '480px', position: 'relative', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexDirection: (isRTL ? 'row-reverse' : 'row') }}>
             <h4 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '1rem', fontWeight: '800' }}>
                <MapIcon size={20} color="var(--primary)" /> {t.dashboard.performance_map}
             </h4>
             
             {/* MAP INTERNAL SEARCH */}
             <div style={{ position: 'relative', width: '240px' }}>
                <Search size={14} style={{ position: 'absolute', [(isRTL ? 'right' : 'left')]: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input 
                  type="text" 
                  placeholder={(isRTL ? 'البحث في الخريطة...' : 'Search in map...')} 
                  value={mapSearch}
                  onChange={handleMapSearch}
                  onFocus={() => setShowMapSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowMapSuggestions(false), 200)}
                  style={{ width: '100%', padding: (isRTL ? '0.5rem 2.5rem 0.5rem 1rem' : '0.5rem 1rem 0.5rem 2.5rem'), borderRadius: '2rem', border: '1px solid var(--glass-border)', background: 'var(--surface-alt)', fontSize: '0.8rem', fontWeight: '600' }}
                />
                
                {showMapSuggestions && mapSuggestions.length > 0 && (
                  <div className="glass-panel" style={{ position: 'absolute', top: '100%', [(isRTL ? 'right' : 'left')]: 0, width: '100%', marginTop: '0.5rem', zIndex: 1100, padding: '0.5rem', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', maxHeight: '200px', overflowY: 'auto' }}>
                    {mapSuggestions.map(sug => (
                      <div key={`${sug.category}-${sug.id}`} onClick={() => selectSuggestion(sug)} className="suggestion-item" style={{ padding: '0.6rem 0.8rem', borderRadius: '0.5rem', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '0.75rem', flexDirection: (isRTL ? 'row-reverse' : 'row') }}>
                        <div style={{ height: '8px', width: '8px', borderRadius: '50%', background: sug.category === 'AGENCY' ? '#8b5cf6' : '#22c55e' }}></div>
                        <div style={{ textAlign: (isRTL ? 'right' : 'left') }}>
                          <div style={{ fontSize: '0.75rem', fontWeight: '800' }}>{sug.name}</div>
                          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{sug.category === 'AGENCY' ? ((isRTL ? 'مديرية' : 'Directorate')) : ((isRTL ? 'نقطة تحصيل' : 'PE Point'))}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
             </div>
          </div>

          <div style={{ flex: 1, borderRadius: '1rem', overflow: 'hidden', border: '1px solid var(--glass-border)', position: 'relative' }}>
             <MapContainer center={[33.5731, -7.5898]} zoom={11} style={{ height: '100%', width: '100%' }} zoomControl={false}>
                <TileLayer url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png" />
                <MapController dp={selectedDp} searchResult={mapSearchResult} />
                
                {/* SRM Agencies */}
                {SRM_AGENCIES.map(agency => (
                  <CircleMarker key={agency.id} center={agency.coords} radius={agency.type === 'SIEGE' ? 14 : 10} pathOptions={{ fillOpacity: 0.9, color: '#fff', fillColor: '#8b5cf6', weight: 2 }}>
                    <Tooltip permanent direction="top" offset={[0, -10]} opacity={0.9}><span style={{ fontSize:'0.7rem', fontWeight:'900' }}>{agency.name}</span></Tooltip>
                  </CircleMarker>
                ))}

                {/* Collection Points (PE) */}
                {filteredPEs.map(pe => {
                  const coords = pe.coordonneesGps ? pe.coordonneesGps.split(',').map(Number) : null;
                  if (!coords || coords.length !== 2) return null;
                  const isActive = pe.statut === 'ACTIVATION';
                  const color = isActive ? '#22c55e' : pe.statut === 'REJETE' ? '#ef4444' : '#00A3E0';
                  return (
                    <CircleMarker key={pe.id} center={coords} radius={isActive ? 9 : 6} pathOptions={{ fillOpacity: 0.8, color: '#fff', fillColor: color, weight: 1.5 }}>
                      <Popup>
                        <div style={{ fontSize:'0.85rem', textAlign: (isRTL ? 'right' : 'left') }}>
                          <strong style={{ display:'block', marginBottom:'0.2rem' }}>{pe.nomPrenom}</strong>
                          <span style={{ fontSize:'0.75rem', color:'var(--text-muted)' }}>{pe.statut}</span>
                          <button onClick={() => { setCurrentPE(pe); setIsCreating(false); }} style={{ display:'block', width:'100%', marginTop:'0.5rem', padding:'0.3rem', background:'var(--primary)', color:'white', border:'none', borderRadius:'0.4rem', cursor:'pointer', fontSize:'0.7rem', fontWeight:'700' }}>
                            {(isRTL ? 'فتح الملف' : 'Open Dossier')}
                          </button>
                        </div>
                      </Popup>
                    </CircleMarker>
                  );
                })}
             </MapContainer>
             
             {/* Map Legend Overlay */}
             <div style={{ position: 'absolute', bottom: '1rem', [(isRTL ? 'left' : 'right')]: '1rem', background: 'var(--surface)', padding: '0.6rem 0.8rem', borderRadius: '0.85rem', border: '1px solid var(--glass-border)', zIndex: 1000, boxShadow: '0 4px 12px rgba(0,0,0,0.1)', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.65rem', fontWeight: '800', flexDirection: (isRTL ? 'row-reverse' : 'row') }}>
                   <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#8b5cf6' }}></div> {(isRTL ? 'مقر المديرية' : 'DP Headquarters')}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.65rem', fontWeight: '800', flexDirection: (isRTL ? 'row-reverse' : 'row') }}>
                   <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#22c55e' }}></div> {t.dashboard.active}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.65rem', fontWeight: '800', flexDirection: (isRTL ? 'row-reverse' : 'row') }}>
                   <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#00A3E0' }}></div> {(isRTL ? 'قيد الإنجاز' : 'In Progress')}
                </div>
             </div>
          </div>
        </div>

        {/* DISTRIBUTION CARD */}
        <div className="stat-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column' }}>
           <h4 style={{ margin: '0 0 1.25rem 0', fontSize: '0.95rem', fontWeight: '800' }}>{t.dashboard.dist_title}</h4>
           <div style={{ flex: 1, minHeight: '280px' }}>
              <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                    <Pie data={dpStats} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={5} dataKey="value">
                       {dpStats.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                       ))}
                    </Pie>
                    <RechartsTooltip />
                 </PieChart>
              </ResponsiveContainer>
           </div>
           <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginTop: '1rem' }}>
              {dpStats.map(dp => (
                 <div key={dp.name} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0.6rem', background: 'var(--surface-alt)', borderRadius: '0.5rem', fontSize: '0.7rem', fontWeight: '700', flexDirection: (isRTL ? 'row-reverse' : 'row') }}>
                    <span style={{ color: 'var(--text-muted)' }}>{dp.name}</span>
                    <span style={{ color: dp.color }}>{dp.value}%</span>
                 </div>
              ))}
           </div>
        </div>
      </div>
      
      {/* ── REAL-TIME MONITORING (EPIC 5) ─────────────────────── */}
      <div className="dashboard-monitoring-grid" style={{ gap: '1.25rem' }}>
        
        {/* PE MONITORING LIST */}
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
           <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexDirection: (isRTL ? 'row-reverse' : 'row') }}>
              <h4 style={{ margin: 0, fontWeight: '800', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                 <Activity size={18} color="var(--primary)" /> {(isRTL ? 'مراقبة نقاط التحصيل' : 'Operational Monitoring')}
              </h4>
              <span style={{ fontSize: '0.65rem', background: 'rgba(34, 197, 94, 0.1)', color: '#22c55e', padding: '0.2rem 0.6rem', borderRadius: '2rem', fontWeight: '800' }}>
                 Live
              </span>
           </div>
           
           <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', overflowY: 'auto', maxHeight: '300px', paddingRight: '0.5rem' }} className="custom-scrollbar">
              {(peList || []).slice(0, 8).map(pe => {
                 const cadence = Math.floor(Math.random() * 15) + 2;
                 const provision = Math.floor(Math.random() * 100);
                 const statusColor = provision < 20 ? '#ef4444' : provision < 50 ? '#f59e0b' : '#22c55e';
                 const isConnected = Math.random() > 0.2;

                 return (
                    <div key={pe.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.85rem', background: 'var(--surface-alt)', borderRadius: '0.85rem', border: '1px solid var(--glass-border)', flexDirection: (isRTL ? 'row-reverse' : 'row') }}>
                       <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexDirection: (isRTL ? 'row-reverse' : 'row') }}>
                          <div style={{ position: 'relative' }}>
                             <div style={{ height: '32px', width: '32px', borderRadius: '50%', background: 'rgba(14, 165, 233, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '0.7rem', color: 'var(--primary)' }}>
                                {pe.nomPrenom?.substring(0,1)}
                             </div>
                             <div style={{ position: 'absolute', bottom: -2, right: -2, height: '10px', width: '10px', borderRadius: '50%', background: isConnected ? '#22c55e' : '#94a3b8', border: '2px solid var(--surface)' }}></div>
                          </div>
                          <div style={{ textAlign: (isRTL ? 'right' : 'left') }}>
                             <div style={{ fontWeight: '700', fontSize: '0.8rem' }}>{pe.nomPrenom}</div>
                             <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{cadence} tx/h • {pe.dp}</div>
                          </div>
                       </div>
                       <div style={{ width: '80px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.6rem', fontWeight: '800', marginBottom: '0.2rem', color: statusColor }}>
                             <span>{(isRTL ? 'الرصيد' : 'Provision')}</span>
                             <span>{provision}%</span>
                          </div>
                          <div style={{ height: '4px', width: '100%', background: 'rgba(0,0,0,0.05)', borderRadius: '2px', overflow: 'hidden' }}>
                             <div style={{ height: '100%', width: `${provision}%`, background: statusColor, borderRadius: '2px' }}></div>
                          </div>
                       </div>
                    </div>
                 );
              })}
           </div>
        </div>

        {/* ALERTS & FRAUD DETECTION */}
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
           <h4 style={{ margin: '0 0 1.5rem 0', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <AlertCircle size={18} color="#ef4444" /> {(isRTL ? 'تنبيهات الأمان' : 'Security Alerts')}
           </h4>
           <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {[
                { type: 'FRAUD', title: 'Flux Anormalement Élevé', msg: 'PE: Ali Ouali (+240% vs moyenne)', time: '14:22', level: 'CRITICAL' },
                { type: 'PROVISION', title: 'Rupture de Provision Proche', msg: 'PE: Mourad IT (Seuil 5% atteint)', time: '13:45', level: 'WARNING' },
                { type: 'CONNECTION', title: 'Inactivité Prolongée', msg: 'PE: Hassan (Plus de 4h sans tx)', time: '11:30', level: 'INFO' }
              ].map((alert, i) => (
                <div key={i} style={{ padding: '1rem', borderRadius: '1rem', background: alert.level === 'CRITICAL' ? 'rgba(239, 68, 68, 0.05)' : 'var(--surface-alt)', border: '1px solid', borderColor: alert.level === 'CRITICAL' ? 'rgba(239, 68, 68, 0.1)' : 'var(--glass-border)', display: 'flex', gap: '1rem', flexDirection: (isRTL ? 'row-reverse' : 'row') }}>
                   <div style={{ background: alert.level === 'CRITICAL' ? '#ef4444' : alert.level === 'WARNING' ? '#f59e0b' : 'var(--primary)', padding: '0.5rem', borderRadius: '0.75rem', height: 'fit-content' }}>
                      {alert.type === 'FRAUD' ? <Zap size={16} color="white" /> : alert.type === 'PROVISION' ? <ArrowDownLeft size={16} color="white" /> : <RefreshCw size={16} color="white" />}
                   </div>
                   <div style={{ flex: 1, textAlign: (isRTL ? 'right' : 'left') }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.2rem', flexDirection: (isRTL ? 'row-reverse' : 'row') }}>
                         <span style={{ fontWeight: '800', fontSize: '0.8rem' }}>{alert.title}</span>
                         <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{alert.time}</span>
                      </div>
                      <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>{alert.msg}</p>
                   </div>
                </div>
              ))}
              <button className="btn-premium btn-premium-secondary" style={{ width: '100%', marginTop: '0.5rem' }}>
                 {(isRTL ? 'عرض جميع التنبيهات' : 'View all alerts')}
              </button>
           </div>
        </div>

        {/* ── PLANNING & RESERVATIONS ──────────────────────────────── */}
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
           <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexDirection: (isRTL ? 'row-reverse' : 'row') }}>
              <h4 style={{ margin: 0, fontWeight: '800', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                 <Calendar size={18} color="var(--primary)" /> {(isRTL ? 'تخطيط المواعيد' : 'Appointment Planning')}
              </h4>
              <button className="btn-premium btn-premium-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.7rem' }}>
                 <Plus size={14} /> {(isRTL ? 'حجز موعد' : 'New Reservation')}
              </button>
           </div>
           
           <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {upcomingRDV.map(rdv => (
                <div key={rdv.id} style={{ padding: '1rem', borderRadius: '1rem', background: 'var(--surface-alt)', border: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexDirection: (isRTL ? 'row-reverse' : 'row') }}>
                   <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexDirection: (isRTL ? 'row-reverse' : 'row') }}>
                      <div style={{ background: rdv.color + '15', color: rdv.color, padding: '0.6rem', borderRadius: '0.85rem' }}>
                         <Clock size={18} />
                      </div>
                      <div style={{ textAlign: (isRTL ? 'right' : 'left') }}>
                         <div style={{ fontWeight: '800', fontSize: '0.85rem' }}>{rdv.pe}</div>
                         <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{rdv.type} • {rdv.date}</div>
                      </div>
                   </div>
                   <span style={{ fontSize: '0.65rem', fontWeight: '800', background: 'var(--surface)', padding: '0.3rem 0.7rem', borderRadius: '2rem', border: '1px solid var(--glass-border)', color: rdv.status === 'Confirmé' ? '#22c55e' : 'var(--text-muted)' }}>
                      {rdv.status}
                   </span>
                </div>
              ))}
           </div>
        </div>
      </div>
      
      {/* ── RECENT ACTIVITY ──────────────────────────────── */}
      <div className="glass-panel" style={{ padding: '1.5rem' }}>
         <h4 style={{ margin: '0 0 1.5rem 0', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Activity size={18} color="var(--primary)" /> {(isRTL ? 'آخر الأنشطة' : 'Recent Activities')}
         </h4>
         <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {(auditLogs || []).slice(0, 5).map(log => (
               <div key={log.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 1rem', background: 'var(--surface-alt)', borderRadius: '0.85rem', border: '1px solid var(--glass-border)', flexDirection: (isRTL ? 'row-reverse' : 'row') }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexDirection: (isRTL ? 'row-reverse' : 'row') }}>
                     <div style={{ height: '32px', width: '32px', borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '0.7rem' }}>
                        {log.userEmail?.substring(0,1).toUpperCase()}
                     </div>
                     <div style={{ textAlign: (lang === 'ar' ? 'right' : lang === 'en' ? 'left' : 'left') }}>
                        <div style={{ fontWeight: '700', fontSize: '0.85rem' }}>{log.action}</div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{log.userEmail}</div>
                     </div>
                  </div>
                  <div style={{ fontSize: '0.75rem', fontWeight: '800', color: 'var(--text-muted)' }}>
                     {new Date(log.date).toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' })}
                  </div>
               </div>
            ))}
         </div>
      </div>

    </div>
  );
};

export default Dashboard;
