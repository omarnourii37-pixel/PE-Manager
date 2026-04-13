import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';
import { 
  LayoutDashboard, 
  FileText, 
  Settings, 
  CheckCircle, 
  CreditCard, 
  Wrench, 
  Power, 
  XCircle,
  Users,
  LogOut,
  Plus,
  Save,
  AlertTriangle,
  UserCog,
  Download,
  Bell,
  BarChart4,
  ShieldCheck,
  Moon,
  Sun,
  Printer,
  History,
  Languages,
  TrendingUp,
  PieChart as PieIcon,
  Search
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area, PieChart, Pie, Cell, BarChart, Bar, Legend 
} from 'recharts';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const API_URL = 'http://localhost:8080/api/pe';

// Set default authorization header if token exists
if (localStorage.getItem('token')) {
  axios.defaults.headers.common['Authorization'] = `Bearer ${localStorage.getItem('token')}`;
}

const STATUS_MAP = [
  'INSCRIPTION', 'VALIDATION', 'PAIEMENT_CAUTION', 'INSTALLATION_SI', 'ACTIVATION', 'RESILIATION', 'REJETE'
];

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [currentUserEmail, setCurrentUserEmail] = useState(localStorage.getItem('email') || '');
  const [userRole, setUserRole] = useState(localStorage.getItem('role') || 'Agent Clientèle');

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [currentPE, setCurrentPE] = useState(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [peList, setPeList] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isCreating, setIsCreating] = useState(false);
  const [rejectMode, setRejectMode] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  
  const [installSubStep, setInstallSubStep] = useState('DEMANDE_IT');
  const [formInstal, setFormInstal] = useState({ agentSi: '', compteRendu: '' });
  
  // For Step 5 (Signature & Provision)
  const [activationSubStep, setActivationSubStep] = useState('CONTRAT'); // CONTRAT, PROVISION, VALIDATION_FINANCES

  const [stats, setStats] = useState({ totalPE: 0, pendingValidation: 0, totalProvisions: 0, activeUsers: 0 });
  const [notifications, setNotifications] = useState([]);
  const [showNotifs, setShowNotifs] = useState(false);
  const [allUsers, setAllUsers] = useState([]);
  const [facturiers, setFacturiers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  const [lang, setLang] = useState(localStorage.getItem('lang') || 'fr');

  const translations = {
    fr: {
      dashboard: "Tableau de bord",
      gestion: "Gestion des PE",
      stats_title: "Statistiques Globales",
      trend_title: "Évolution des Flux (MAD)",
      dist_title: "Répartition par Direction Provinciale",
      fact_title: "Volume par Facturier"
    },
    ar: {
      dashboard: "لوحة القيادة",
      gestion: "تسيير نقاط التحصيل",
      stats_title: "الإحصائيات العامة",
      trend_title: "تطور التدفقات (درهم)",
      dist_title: "التوزيع حسب المديريات الإقليمية",
      fact_title: "الحجم حسب المفوتر"
    }
  };

  const t = translations[lang];

  const [formData, setFormData] = useState({
    nomPrenom: '',
    adresse: '',
    coordonneesGps: '',
    superficie: '',
    telephone: '',
    dp: ''
  });

  const workflowSteps = [
    { id: 1, label: '1. Inscription', icon: <FileText size={20} /> },
    { id: 2, label: '2. Qualification', icon: <CheckCircle size={20} /> },
    { id: 3, label: '3. Caution', icon: <CreditCard size={20} /> },
    { id: 4, label: '4. Matériel SI', icon: <Wrench size={20} /> },
    { id: 5, label: '5. Activation', icon: <Power size={20} /> },
    { id: 6, label: '6. Résiliation', icon: <XCircle size={20} /> },
  ];

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchStats();
      fetchNotifications();
      fetchAdminData();
      fetchActivePE();
      const interval = setInterval(fetchNotifications, 10000); // 10s poll
      return () => clearInterval(interval);
    }
  }, [token, userRole]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('lang', lang);
  }, [lang]);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');
  const toggleLang = () => setLang(prev => prev === 'fr' ? 'ar' : 'fr');

  const fetchAdminData = async () => {
    if (userRole === 'Administrateur' || userRole === 'Agent Clientèle') {
      try {
        const uResp = await axios.get('http://localhost:8080/api/admin/users');
        setAllUsers(uResp.data || []);
        const fResp = await axios.get('http://localhost:8080/api/admin/facturiers');
        setFacturiers(fResp.data || []);
        const lResp = await axios.get('http://localhost:8080/api/admin/logs');
        setAuditLogs(lResp.data || []);
      } catch (err) {
        console.error("Admin data fetch error:", err);
      }
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const exportToCSV = (data, filename) => {
    if (!data || data.length === 0) return;
    const headers = Object.keys(data[0]).join(',');
    const rows = data.map(obj => Object.values(obj).join(',')).join('\n');
    const csvContent = "data:text/csv;charset=utf-8," + headers + "\n" + rows;
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename + ".csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const fetchNotifications = async () => {
    try {
      const resp = await axios.get(`http://localhost:8080/api/notifications?role=${encodeURIComponent(userRole)}`);
      setNotifications(resp.data);
    } catch (err) {
      console.error("Erreur notifs:", err);
    }
  };

  const markNotificationAsRead = async (id) => {
    try {
      await axios.put(`http://localhost:8080/api/notifications/${id}/read`);
      fetchNotifications();
    } catch (err) {}
  };

  useEffect(() => {
    if (currentPE && currentPE.coordonneesGps && !isCreating) {
      setTimeout(() => {
        try {
          const coords = currentPE.coordonneesGps.split(',').map(c => parseFloat(c.trim()));
          if (coords.length === 2 && !isNaN(coords[0])) {
            // Check if map already exists
            const container = document.getElementById('map');
            if (container) {
               container._leaflet_id = null; // Reset Leaflet container
               const map = L.map('map').setView(coords, 14);
               L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
               L.marker(coords).addTo(map).bindPopup(currentPE.nomPrenom).openPopup();
            }
          }
        } catch (e) { console.error("Map error:", e); }
      }, 500); // Small delay to ensure div is rendered
    }
  }, [currentPE, isCreating, activeTab]);

  const fetchStats = async () => {
    try {
      const resp = await axios.get('http://localhost:8080/api/stats');
      setStats(resp.data);
    } catch (err) {
      console.error("Erreur stats:", err);
    }
  };

  const fetchActivePE = async () => {
    try {
      const response = await axios.get(API_URL);
      const pes = response.data;
      setPeList(pes || []);
      if (pes && pes.length > 0) {
        const pe = pes[pes.length - 1];
        setCurrentPE(pe);
        const stepIndex = STATUS_MAP.indexOf(pe.statut);
        setCurrentStep(stepIndex >= 0 ? stepIndex + 1 : 1);
      }
    } catch (error) {
      console.error("Erreur de connexion a l'API:", error);
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const submitNewPE = async () => {
    try {
      const response = await axios.post(API_URL, {
        ...formData,
        superficie: formData.superficie ? parseFloat(formData.superficie) : null,
      });
      setCurrentPE(response.data);
      setCurrentStep(1);
      setIsCreating(false);
    } catch (error) {
      console.error("Erreur creation PE:", error);
      alert("Erreur de création. Vérifiez que le backend Java Spring Boot est lancé sur le port 8080.");
    }
  };

  const updateStep = async (newStep) => {
    if (!currentPE) return;
    try {
      const status = STATUS_MAP[newStep - 1];
      const response = await axios.put(`${API_URL}/${currentPE.id}/status?status=${status}`);
      setCurrentPE(response.data);
      setCurrentStep(newStep);
      setRejectMode(false);
      setInstallSubStep('DEMANDE_IT');
      setActivationSubStep('CONTRAT');
    } catch (error) {
      console.error("Erreur mise a jour statut:", error);
    }
  };

  const handleReject = async () => {
    if (!rejectReason || rejectReason.trim() === '') {
      alert("Veuillez saisir le motif du rejet.");
      return;
    }
    try {
      const response = await axios.put(`${API_URL}/${currentPE.id}/status?status=REJETE&motifRejet=${encodeURIComponent(rejectReason)}`);
      setCurrentPE(response.data);
      setCurrentStep(7);
      setRejectMode(false);
    } catch (error) {
      console.error("Erreur de rejet:", error);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const resp = await axios.post('http://localhost:8080/api/auth/login', { email: loginEmail, password: loginPassword });
      setToken(resp.data.token);
      setUserRole(resp.data.role);
      setCurrentUserEmail(resp.data.email);
      localStorage.setItem('token', resp.data.token);
      localStorage.setItem('userRole', resp.data.role);
      localStorage.setItem('userEmail', resp.data.email);
    } catch (err) {
      console.error("Login Error:", err.response?.data || err.message);
      alert("Erreur de connexion : " + (err.response?.data?.message || "Identifiants incorrects ou problème serveur"));
    }
  };

  const handleLogout = () => {
    setToken(null);
    localStorage.clear();
  };

  if (!token) {
    return (
      <div style={{ display: 'flex', height: '100vh', justifyContent: 'center', alignItems: 'center', background: 'var(--background)' }}>
        <div style={{ background: 'var(--surface)', padding: '3rem', borderRadius: '1rem', boxShadow: 'var(--glass-shadow)', width: '100%', maxWidth: '400px', border: '1px solid var(--glass-border)' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
             <div style={{ display: 'inline-block', padding: '1rem', background: 'rgba(14, 165, 233, 0.1)', borderRadius: '50%', marginBottom: '1rem' }}>
                <UserCog size={40} color="var(--primary)"/>
             </div>
             <h2 style={{ color: 'var(--text-main)', fontSize: '1.5rem', fontWeight: 'bold' }}>S.R.M. Casablanca-Settat</h2>
             <p style={{ color: 'var(--text-muted)' }}>Espace Back-office (Khidmati)</p>
          </div>
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
             <div className="form-group full-width">
               <label>Email professionnel</label>
               <input type="email" value={loginEmail} onChange={e=>setLoginEmail(e.target.value)} placeholder="agent@srm.ma" required style={{ background: 'var(--surface)', color: 'var(--text-main)' }}/>
             </div>
             <div className="form-group full-width">
               <label>Mot de passe</label>
               <input type="password" value={loginPassword} onChange={e=>setLoginPassword(e.target.value)} placeholder="••••••" required style={{ background: 'var(--surface)', color: 'var(--text-main)' }}/>
             </div>
             <button type="submit" className="btn-primary" style={{ width: '100%', padding: '1rem', marginTop: '1rem' }}>
                Se connecter
             </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="logo" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', paddingBottom: '1rem', borderBottom: '1px solid var(--glass-border)' }}>
          <img src="/srm-logo.png" alt="SRM Casablanca-Settat" style={{ maxHeight: '70px', width: 'auto', objectFit: 'contain' }} />
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Back-Office Khidmati</div>
          </div>
        </div>
        <nav className="nav-links">
          <div className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}>
            <LayoutDashboard size={20} /><span>Tableau de bord</span>
          </div>
          <div className={`nav-item ${activeTab === 'agents' ? 'active' : ''}`} onClick={() => setActiveTab('agents')}>
            <Users size={20} /><span>Gestion des PE</span>
          </div>
          <div className={`nav-item ${activeTab === 'transactions' ? 'active' : ''}`} onClick={() => setActiveTab('transactions')}>
            <CreditCard size={20} /><span>Transactions</span>
          </div>
          <div className={`nav-item ${activeTab === 'factures' ? 'active' : ''}`} onClick={() => setActiveTab('factures')}>
            <FileText size={20} /><span>Facturation</span>
          </div>
          <div className={`nav-item ${activeTab === 'reporting' ? 'active' : ''}`} onClick={() => setActiveTab('reporting')}>
            <BarChart4 size={20} /><span>Reporting</span>
          </div>
          {(userRole === 'Agent Clientèle' || userRole === 'Administrateur') && (
            <div className={`nav-item ${activeTab === 'admin' ? 'active' : ''}`} onClick={() => setActiveTab('admin')}>
              <ShieldCheck size={20} /><span>Administration</span>
            </div>
          )}
          <div className="nav-item" onClick={toggleTheme} style={{ marginTop: 'auto', borderTop: '1px solid var(--glass-border)', paddingTop: '1rem' }}>
            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            <span>Mode {theme === 'light' ? 'Sombre' : 'Clair'}</span>
          </div>
          <div className="nav-item" onClick={handleLogout} style={{ color: '#ef4444' }}>
            <LogOut size={20} /><span>Déconnexion</span>
          </div>
        </nav>
      </aside>

      <main className="main-content">
        <header className="header no-print">
          <div style={{ display: lang === 'ar' ? 'flex' : 'block', flexDirection: 'row-reverse', width: '100%', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ textAlign: lang === 'ar' ? 'right' : 'left' }}>
              <h2>{lang === 'ar' ? 'نظام تسيير خيدماتي' : 'Gestion des Points d\'Encaissement (PE)'}</h2>
              <p style={{ color: 'var(--text-muted)' }}>{lang === 'ar' ? 'نظرة عامة وتتبع ملفات الاعتماد' : 'Vue d\'ensemble et suivi des dossiers d\'agrément'}</p>
            </div>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
               <button onClick={toggleLang} className="btn-primary" style={{ background: 'var(--surface-light)', color: 'var(--primary)', border: '1px solid var(--primary)', padding: '0.5rem 1rem' }}>
                  <Languages size={18} /> {lang.toUpperCase()}
               </button>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
            {/* Notification Bell */}
            <div style={{ position: 'relative', cursor: 'pointer' }} onClick={() => setShowNotifs(!showNotifs)}>
               <Bell size={24} color={notifications.filter(n => !n.isRead).length > 0 ? 'var(--tertiary)' : 'var(--text-muted)'} />
               {notifications.filter(n => !n.isRead).length > 0 && (
                 <span style={{ position: 'absolute', top: '-5px', right: '-5px', background: '#ef4444', color: 'white', fontSize: '0.7rem', padding: '2px 5px', borderRadius: '50%', border: '2px solid var(--surface)' }}>
                   {notifications.filter(n => !n.isRead).length > 0}
                 </span>
               )}
               
               {/* Dropdown Notifs */}
               {showNotifs && (
                 <div style={{ position: 'absolute', top: '40px', right: '0', width: '300px', background: 'var(--surface)', border: '1px solid var(--glass-border)', borderRadius: '0.5rem', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', zIndex: 1000, padding: '1rem' }}>
                    <h4 style={{ marginBottom: '1rem', fontSize: '0.9rem' }}>Notifications Récentes</h4>
                    {notifications.length === 0 ? <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Aucune notification.</p> : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {notifications.map(n => (
                          <div key={n.id} onClick={() => markNotificationAsRead(n.id)} style={{ fontSize: '0.8rem', padding: '0.5rem', borderRadius: '0.3rem', background: n.isRead ? 'transparent' : 'rgba(14, 165, 233, 0.1)', border: '1px solid var(--glass-border)' }}>
                            <div style={{ fontWeight: '600' }}>{n.message}</div>
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '2px' }}>{new Date(n.date).toLocaleString()}</div>
                          </div>
                        ))}
                      </div>
                    )}
                 </div>
               )}
            </div>

            <div style={{ background: 'rgba(14, 165, 233, 0.1)', padding: '0.5rem 1rem', borderRadius: '0.5rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <UserCog size={18} color="var(--primary)"/>
              <span style={{ color: 'var(--primary)', fontWeight: 'bold' }}>{userRole} ({currentUserEmail})</span>
              <button 
                onClick={handleLogout} 
                style={{ marginLeft: '1rem', background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', textDecoration: 'underline' }}>
                Déconnexion
              </button>
            </div>
            {!isCreating && (
              <button className="btn-primary" onClick={() => { setIsCreating(true); setCurrentPE(null); setRejectMode(false); }}>
                <Plus size={20}/> Nouvelle Demande
              </button>
            )}
          </div>
        </header>

        {activeTab === 'dashboard' && (
          <div className="dashboard-view" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div className="stats-grid">
              <div className="stat-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{t.stats_title}</p>
                    <h3 style={{ fontSize: '2rem', margin: '0.5rem 0' }}>{stats.totalPE}</h3>
                  </div>
                  <Users size={32} color="var(--primary)" opacity={0.6}/>
                </div>
              </div>
              <div className="stat-card">
                 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>En attente</p>
                    <h3 style={{ fontSize: '2rem', margin: '0.5rem 0' }}>{stats.pendingValidation}</h3>
                  </div>
                  <CheckCircle size={32} color="var(--tertiary)" opacity={0.6}/>
                </div>
              </div>
              <div className="stat-card">
                 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Encaissements (MAD)</p>
                    <h3 style={{ fontSize: '1.5rem', margin: '0.5rem 0' }}>{stats.totalProvisions?.toLocaleString()}</h3>
                  </div>
                  <CreditCard size={32} color="var(--secondary)" opacity={0.6}/>
                </div>
              </div>
              <div className="stat-card">
                 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Validés</p>
                    <h3 style={{ fontSize: '2rem', margin: '0.5rem 0' }}>{stats.validatedPE || 0}</h3>
                  </div>
                  <TrendingUp size={32} color="var(--primary)" opacity={0.6}/>
                </div>
              </div>
            </div>

            {/* Map Section */}
            <div className="stat-card" style={{ padding: '1rem', height: '500px' }}>
               <h4 style={{ marginBottom: '1rem' }}>Cartographie Dynamique des Points d'Encaissement</h4>
               <MapContainer center={[33.5731, -7.5898]} zoom={12} style={{ height: '100%', borderRadius: '0.5rem' }}>
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  {peList.map(pe => {
                    const coords = pe.coordonneesGps ? pe.coordonneesGps.split(',').map(Number) : null;
                    if (!coords || coords.length !== 2) return null;
                    
                    // Professional Marker Colors based on status
                    const getMarkerColor = (s) => {
                      if (s === 'ACTIVATION') return '#22c55e';
                      if (s === 'REJETE') return '#ef4444';
                      return '#3b82f6';
                    };

                    return (
                      <CircleMarker 
                        key={pe.id} 
                        center={coords} 
                        radius={pe.soldeProvision > 1000 ? 12 : 8} 
                        pathOptions={{ fillOpacity: 0.6, color: getMarkerColor(pe.statut), fillColor: getMarkerColor(pe.statut) }}
                      >
                        <Popup>
                           <div style={{ padding: '0.5rem' }}>
                              <strong style={{ color: 'var(--primary)' }}>{pe.nomPrenom}</strong><br/>
                              Statut: <strong>{pe.statut}</strong><br/>
                              Provision: <strong>{pe.soldeProvision.toLocaleString()} MAD</strong>
                           </div>
                        </Popup>
                      </CircleMarker>
                    );
                  })}
               </MapContainer>
            </div>

            {/* Charts Section */}
            <div className="grid-container" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
               <div className="stat-card" style={{ padding: '1.5rem' }}>
                  <h4 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><TrendingUp size={20} color="var(--primary)"/> {t.trend_title}</h4>
                  <div style={{ width: '100%', height: '300px', minHeight: '300px' }}>
                     <ResponsiveContainer width="100%" height={300}>
                        <AreaChart data={stats.chartData || []}>
                           <defs>
                              <linearGradient id="colorAmt" x1="0" y1="0" x2="0" y2="1">
                                 <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3}/>
                                 <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                              </linearGradient>
                           </defs>
                           <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--glass-border)"/>
                           <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={12}/>
                           <YAxis stroke="var(--text-muted)" fontSize={12}/>
                           <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--glass-border)', borderRadius: '8px' }}/>
                           <Area type="monotone" dataKey="amount" stroke="var(--primary)" fillOpacity={1} fill="url(#colorAmt)" strokeWidth={3}/>
                        </AreaChart>
                     </ResponsiveContainer>
                  </div>
               </div>

               <div className="stat-card" style={{ padding: '1.5rem' }}>
                  <h4 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><PieIcon size={20} color="var(--primary)"/> {t.dist_title}</h4>
                  <div style={{ width: '100%', height: '300px', minHeight: '300px' }}>
                     <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                           <Pie
                              data={stats.dpChart || []}
                              innerRadius={60}
                              outerRadius={80}
                              paddingAngle={5}
                              dataKey="value"
                           >
                              { (stats.dpChart || []).map((entry, index) => (
                                 <Cell key={`cell-${index}`} fill={[ '#00A3E0', '#22C55E', '#F59E0B', '#6366F1' ][index % 4]} />
                              ))}
                           </Pie>
                           <Tooltip />
                           <Legend />
                        </PieChart>
                     </ResponsiveContainer>
                  </div>
               </div>
            </div>
          </div>
        )}

        {activeTab === 'agents' && (
        <div className="workflow-container">
          {/* NB: Step 1 Stats */}
          {isCreating || (currentPE && currentStep === 1) ? (
            <div style={{ display: 'flex', gap: '2rem', marginBottom: '2rem', padding: '1rem', background: 'rgba(14, 165, 233, 0.05)', borderRadius: '0.8rem', border: '1px solid var(--glass-border)' }}>
               <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Agréments Validés</span>
                  <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--secondary)' }}>{stats.validatedPE || 0}</span>
               </div>
               <div style={{ borderLeft: '1px solid var(--glass-border)', paddingLeft: '2rem' }}></div>
               <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Agréments Rejetés</span>
                  <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#ef4444' }}>{stats.rejectedPE || 0}</span>
               </div>
            </div>
          ) : null}

          <h3 style={{ marginBottom: '1.5rem', fontWeight: '500' }}>
            {isCreating ? "Dépôt de la demande d'agrément PE" : 
             currentPE ? `Dossier: ${currentPE.nomPrenom || currentPE.id} (Statut: ${currentPE.statut})` : 
             'Aucun dossier actif.'}
          </h3>
          
          {currentPE && !isCreating && currentPE.statut !== 'REJETE' && (
             <div className="stepper">
               <div className="stepper-line"></div>
               {workflowSteps.map((step) => {
                 let statusClass = '';
                 if (step.id < currentStep) statusClass = 'completed';
                 else if (step.id === currentStep) statusClass = 'active';
                 return (
                   <div key={step.id} className={`step ${statusClass}`}>
                     <div className="step-icon">{step.icon}</div>
                     <span className="step-label">{step.label}</span>
                   </div>
                 );
               })}
             </div>
          )}

          {currentPE && currentPE.statut === 'REJETE' && (
            <div style={{ padding: '2rem', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', borderRadius: '0.5rem', color: '#f87171', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <AlertTriangle size={32} />
              <div>
                <h4 style={{ fontWeight: '600' }}>Ce dossier a été rejeté par l'agent clientèle.</h4>
                <p style={{ marginTop: '0.5rem' }}><strong>Motif: </strong> {currentPE.motifRejet}</p>
              </div>
            </div>
          )}

          {/* Detailed Form for Inscription */}
          {(isCreating || (currentPE && currentStep === 1 && currentPE.statut !== 'REJETE')) && (
             <div className="form-grid">
               <div className="form-group full-width">
                 <label>Nom et Prénom (ou Raison Sociale) *</label>
                 <input type="text" name="nomPrenom" value={isCreating ? formData.nomPrenom : currentPE.nomPrenom || ''} onChange={handleInputChange} disabled={!isCreating} required />
               </div>
               <div className="form-group">
                 <label>Adresse du local *</label>
                 <input type="text" name="adresse" value={isCreating ? formData.adresse : currentPE.adresse || ''} onChange={handleInputChange} disabled={!isCreating} required />
               </div>
               <div className="form-group">
                 <label>Coordonnées GPS *</label>
                 <input type="text" name="coordonneesGps" value={isCreating ? formData.coordonneesGps : currentPE.coordonneesGps || ''} onChange={handleInputChange} disabled={!isCreating} required />
               </div>
               <div className="form-group">
                 <label>Direction Provinciale (DP) *</label>
                 <select name="dp" value={isCreating ? formData.dp : currentPE.dp || ''} onChange={handleInputChange} disabled={!isCreating} required className="form-control" style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', background: 'var(--surface)', color: 'var(--text-main)', border: '1px solid var(--glass-border)' }}>
                   <option value="">-- Choisir DP --</option>
                   <option value="Casablanca-Anfa">Casablanca-Anfa</option>
                   <option value="Hay Hassani">Hay Hassani</option>
                   <option value="Ain Sebaâ">Ain Sebaâ</option>
                   <option value="Mohammédia">Mohammédia</option>
                   <option value="Nouaceur">Nouaceur</option>
                 </select>
               </div>
               {isCreating && (
                 <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                   <button className="btn-primary" onClick={submitNewPE}>
                     <Save size={18}/> Soumettre la demande
                   </button>
                 </div>
               )}
             </div>
          )}

          {/* PE Map View (Only if GPS is available) */}
          {currentPE && currentPE.coordonneesGps && !isCreating && (
            <div style={{ marginTop: '2rem' }}>
               <h4 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Settings size={18} color="var(--primary)"/> Localisation du Point d'Encaissement</h4>
               <div id="map" style={{ height: '300px', width: '100%', borderRadius: '1rem', border: '1px solid var(--glass-border)', boxShadow: 'var(--glass-shadow)', zIndex: 0 }}></div>
            </div>
          )}

          {/* Step 2: Qualification par Agent Clientèle */}
          {currentPE && currentStep === 2 && currentPE.statut !== 'REJETE' && (
             <div style={{ marginTop: '2rem' }}>
               {rejectMode ? (
                  <div style={{ padding: '1.5rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '0.5rem', border: '1px solid #ef4444' }}>
                     <h4 style={{ color: '#f87171', marginBottom: '1rem' }}>Motif du rejet</h4>
                     <textarea 
                       style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', background: 'var(--surface)', color: 'var(--text-main)', border: '1px solid var(--glass-border)', minHeight: '100px' }}
                       value={rejectReason} onChange={(e) => setRejectReason(e.target.value)}
                     />
                     <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', justifyContent: 'flex-end' }}>
                       <button className="btn-primary" style={{ background: 'transparent' }} onClick={() => setRejectMode(false)}>Annuler</button>
                       <button className="btn-primary" style={{ background: '#ef4444' }} onClick={handleReject}>Confirmer le rejet</button>
                     </div>
                  </div>
               ) : (
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
                    <button className="btn-primary" style={{ background: 'transparent', border: '1px solid #ef4444', color: '#ef4444' }} onClick={() => setRejectMode(true)} disabled={userRole !== 'Agent Clientèle'}>
                      Rejeter
                    </button>
                    <button className="btn-primary" onClick={() => updateStep(3)} disabled={userRole !== 'Agent Clientèle'}>
                      Approuver
                    </button>
                  </div>
               )}
             </div>
          )}
          
          {/* Step 4: Installation Matériel SI */}
          {currentPE && currentStep === 4 && (
             <div style={{ marginTop: '2rem', padding: '1.5rem', background: 'var(--surface-alt)', borderRadius: '1rem' }}>
               <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                 <Wrench size={24} color="var(--primary)"/>
                 <h3 style={{ margin: 0 }}>Gestion de l'Installation du Matériel</h3>
               </div>
               
               {installSubStep === 'DEMANDE_IT' && (
                 <div>
                   <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>L'Agent Clientèle doit générer une demande pour l'équipe SI afin de préparer le matériel (PC, Imprimante, VPN) pour le PE.</p>
                   <button 
                     className="btn-primary" 
                     onClick={() => setInstallSubStep('AFFECTATION')}
                     disabled={userRole !== 'Agent Clientèle'}
                    >
                     Générer la demande SI
                   </button>
                   {userRole !== 'Agent Clientèle' && <p style={{ fontSize: '0.8rem', color: '#ef4444', marginTop: '0.5rem' }}>Action réservée à l'Agent Clientèle.</p>}
                 </div>
               )}

               {installSubStep === 'AFFECTATION' && (
                 <div>
                   <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>Le Responsable SI doit affecter cette intervention à un agent technique terrain.</p>
                   <div className="form-group" style={{ maxWidth: '300px', marginBottom: '1rem' }}>
                     <label>Sélectionner un Agent SI :</label>
                     <select className="form-control" style={{ padding: '0.75rem', borderRadius: '0.5rem', background: 'var(--surface)', color: 'var(--text-main)', border: '1px solid var(--glass-border)' }} value={formInstal.agentSi} onChange={e => setFormInstal({...formInstal, agentSi: e.target.value})}>
                       <option value="">-- Choisir --</option>
                       <option value="Agent_SI_1">Hamza (Agent SI)</option>
                       <option value="Agent_SI_2">Karim (Agent SI)</option>
                     </select>
                   </div>
                   <button 
                     className="btn-primary" 
                     onClick={() => { if(formInstal.agentSi) setInstallSubStep('INTERVENTION'); else alert('Choisissez un agent'); }}
                     disabled={userRole !== 'Responsable SI'}
                    >
                     Affecter l'intervention
                   </button>
                   {userRole !== 'Responsable SI' && <p style={{ fontSize: '0.8rem', color: '#ef4444', marginTop: '0.5rem' }}>Action réservée au Responsable SI.</p>}
                 </div>
               )}

               {installSubStep === 'INTERVENTION' && (
                 <div>
                   <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>L'Agent SI sur le terrain {formInstal.agentSi ? `(${formInstal.agentSi})` : ''} installe le matériel et remplit le compte-rendu.</p>
                   <div className="form-group full-width" style={{ marginBottom: '1rem' }}>
                      <label>Compte-rendu d'installation *</label>
                      <textarea style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', background: 'var(--surface)', color: 'var(--text-main)', border: '1px solid var(--glass-border)', minHeight: '100px' }} placeholder="Détails de l'installation et des tests de connexion VPN..." value={formInstal.compteRendu} onChange={e => setFormInstal({...formInstal, compteRendu: e.target.value})}></textarea>
                   </div>
                   <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                      <label>Décharge signée par le PE (PDF/Image) *</label>
                      <input type="file" />
                   </div>
                   <button 
                     className="btn-primary" 
                     onClick={() => updateStep(5)}
                     disabled={userRole !== 'Agent SI'}
                    >
                     Valider l'installation (Terminer)
                   </button>
                   {userRole !== 'Agent SI' && <p style={{ fontSize: '0.8rem', color: '#ef4444', marginTop: '0.5rem' }}>Action réservée à l'Agent SI (Terrain).</p>}
                 </div>
               )}
             </div>
          )}

          {/* Step 5: Activation (Contrat & Provision) */}
          {currentPE && currentStep === 5 && (
             <div style={{ marginTop: '2rem', padding: '1.5rem', background: 'var(--surface-alt)', borderRadius: '1rem' }}>
               <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                 <Power size={24} color="var(--primary)"/>
                 <h3 style={{ margin: 0 }}>Activation du Compte (Contrat et Provision)</h3>
               </div>
               
               {activationSubStep === 'CONTRAT' && (
                 <div>
                   <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>Le contrat de prestation doit être téléchargé, signé puis rattaché par l'Agent Clientèle.</p>
                   <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
                     <button className="btn-primary" style={{ background: 'var(--surface-light)', border: '1px solid var(--glass-border)', color: 'var(--text-main)' }}>
                       <Download size={18}/> Télécharger le modèle de contrat
                     </button>
                   </div>
                   <div className="form-group" style={{ maxWidth: '400px', marginBottom: '1.5rem' }}>
                     <label>Contrat signé par les deux parties (PDF) *</label>
                     <input type="file" />
                   </div>
                   <button 
                     className="btn-primary" 
                     onClick={() => setActivationSubStep('PROVISION')}
                     disabled={userRole !== 'Agent Clientèle'}
                    >
                     Valider le rattachement du contrat
                   </button>
                   {userRole !== 'Agent Clientèle' && <p style={{ fontSize: '0.8rem', color: '#ef4444', marginTop: '0.5rem' }}>Action réservée à l'Agent Clientèle.</p>}
                 </div>
               )}

               {activationSubStep === 'PROVISION' && (
                 <div>
                   <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>Le Bénéficiaire (PE) doit effectuer le dépôt d'une première provision (virement/versement) et rattacher la preuve.</p>
                   <div className="form-group" style={{ maxWidth: '400px', marginBottom: '1.5rem' }}>
                     <label>Reçu ou ordre de virement/versement bancaire *</label>
                     <input type="file" />
                   </div>
                   <button 
                     className="btn-primary" 
                     onClick={() => setActivationSubStep('VALIDATION_FINANCES')}
                     disabled={userRole !== 'Bénéficiaire (PE)'}
                    >
                     Soumettre la preuve de paiement
                   </button>
                   {userRole !== 'Bénéficiaire (PE)' && <p style={{ fontSize: '0.8rem', color: '#ef4444', marginTop: '0.5rem' }}>Action réservée au Bénéficiaire (PE).</p>}
                 </div>
               )}

               {activationSubStep === 'VALIDATION_FINANCES' && (
                 <div>
                   <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>L'Agent Financier (DAF) doit vérifier la réception des fonds et l'Agent Clientèle doit confirmer pour activer le compte.</p>
                   <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                     <button 
                       className="btn-primary" 
                       onClick={() => updateStep(5)} /* Temporary loop to stay on 5 but mark as validated somehow, let's just complete the process for the demo */
                       style={{ background: 'var(--secondary)' }}
                       disabled={userRole !== 'Agent Financier'}
                      >
                       <CheckCircle size={18}/> Valider le paiement (DAF)
                     </button>
                     <button 
                       className="btn-primary" 
                       onClick={() => {
                         // Finish the activation officially
                         updateStep(6); 
                       }}
                       disabled={userRole !== 'Agent Clientèle'}
                      >
                       Activer le PE (Clientèle)
                     </button>
                   </div>
                   {(userRole !== 'Agent Financier' && userRole !== 'Agent Clientèle') && <p style={{ fontSize: '0.8rem', color: '#ef4444', marginTop: '0.5rem' }}>Changez de rôle en DAF puis Agent Clientèle pour continuer.</p>}
                 </div>
               )}
             </div>
          )}

          {currentPE && !isCreating && currentStep !== 2 && currentStep !== 4 && currentStep !== 5 && currentPE.statut !== 'REJETE' && (
             <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center', gap: '1rem' }}>
                <button 
                 className="btn-primary" 
                 style={{ background: 'transparent', border: '1px solid var(--glass-border)', color: 'var(--text-main)'}}
                  onClick={() => updateStep(Math.max(1, currentStep - 1))}
                  disabled={currentStep === 1}
               >
                  Retour
                </button>
                <button 
                 className="btn-primary" 
                 onClick={() => updateStep(Math.min(6, currentStep + 1))}
                 disabled={currentStep === 6}
               >
                  Étape Suivante {currentStep === 3 ? '(Simuler le paiement Caution)' : ''}
                </button>
             </div>
          )}
        </div>
        )}

        {activeTab === 'transactions' && (
          <div className="workflow-container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
               <h3 style={{ margin: 0, fontWeight: '500', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><CreditCard size={24} color="var(--primary)"/> Transactions & Réconciliation</h3>
               <button className="btn-primary" style={{ background: 'var(--secondary)' }}>Lancer Réconciliation du Jour</button>
            </div>

            <div className="search-bar">
               <Search size={20} color="var(--text-muted)"/>
               <input 
                 type="text" 
                 placeholder="Rechercher par PE, Agent ou Référence..." 
                 value={searchQuery}
                 onChange={e => setSearchQuery(e.target.value)}
               />
               <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <span className="badge">Tous Types</span>
                  <span className="badge">Derniers 7 jours</span>
               </div>
            </div>

            <div style={{ background: 'var(--surface)', borderRadius: '0.5rem', border: '1px solid var(--glass-border)', overflow: 'hidden' }}>
              <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
                <thead style={{ background: 'var(--surface-alt)' }}>
                  <tr>
                    <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Date</th>
                    <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Type</th>
                    <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Détails</th>
                    <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Montant</th>
                    <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.transactions?.filter(t => 
                    t.agent.toLowerCase().includes(searchQuery.toLowerCase()) || 
                    (t.facturier && t.facturier.toLowerCase().includes(searchQuery.toLowerCase()))
                  ).map(t => (
                    <tr key={t.id} style={{ borderTop: '1px solid var(--glass-border)' }}>
                      <td style={{ padding: '1rem' }}>{new Date(t.date).toLocaleDateString()}</td>
                      <td style={{ padding: '1rem' }}><span className={`badge ${t.type === 'DEPOT' ? 'success' : 'info'}`}>{t.type}</span></td>
                      <td style={{ padding: '1rem' }}>{t.facturier || t.agent}</td>
                      <td style={{ padding: '1rem', fontWeight: 'bold' }}>{t.montant.toLocaleString()} MAD</td>
                      <td style={{ padding: '1rem' }}><span className="badge">Confirmé</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'factures' && (
          <div className="workflow-container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
               <h3 style={{ margin: 0, fontWeight: '500', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><FileText size={24} color="var(--primary)"/> Facturation Khidmati</h3>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '2rem' }}>
               <div style={{ background: 'var(--surface)', padding: '1.5rem', borderRadius: '1rem', border: '1px solid var(--glass-border)' }}>
                  <h4 style={{ marginBottom: '1.5rem' }}>Dernières Factures</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {stats.invoices?.map(inv => (
                      <div key={inv.id} style={{ padding: '1rem', background: 'var(--background)', borderRadius: '0.5rem', border: '1px solid var(--glass-border)', cursor: 'pointer' }}>
                         <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                            <span style={{ fontWeight: 'bold' }}>{inv.reference}</span>
                            <span className={`badge ${inv.status === 'PAYE' ? 'success' : 'warning'}`}>{inv.status}</span>
                         </div>
                         <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{inv.peName}</div>
                         <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
                            <span style={{ fontWeight: 'bold', color: 'var(--primary)' }}>{inv.amount.toLocaleString()} MAD</span>
                            <button className="btn-primary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.7rem' }} onClick={() => window.print()}>Aperçu PDF</button>
                         </div>
                      </div>
                    ))}
                  </div>
               </div>

               <div className="invoice-preview" id="invoice">
                  <div className="invoice-header">
                     <div>
                        <h2 style={{ color: 'var(--primary)', margin: 0 }}>FACTURE</h2>
                        <p style={{ color: '#666', fontSize: '0.8rem' }}>SRM Casablanca-Settat</p>
                     </div>
                     <div style={{ textAlign: 'right' }}>
                        <p style={{ fontWeight: 'bold', margin:0 }}>FACT-2026-001</p>
                        <p style={{ color: '#666', fontSize: '0.8rem' }}>Date: 12/04/2026</p>
                     </div>
                  </div>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3rem' }}>
                     <div>
                        <p style={{ color: '#888', textTransform: 'uppercase', fontSize: '0.7rem', marginBottom: '0.5rem' }}>Émetteur</p>
                        <p style={{ fontWeight: 'bold', fontSize: '0.9rem', margin:0 }}>SRM-CS Backoffice</p>
                        <p style={{ color: '#666', fontSize: '0.75rem' }}>Angle Bd Zerktouni, Casablanca</p>
                     </div>
                     <div style={{ textAlign: 'right' }}>
                        <p style={{ color: '#888', textTransform: 'uppercase', fontSize: '0.7rem', marginBottom: '0.5rem' }}>Destinataire</p>
                        <p style={{ fontWeight: 'bold', fontSize: '0.9rem', margin:0 }}>PE Sidi Moumen (Ali Alami)</p>
                        <p style={{ color: '#666', fontSize: '0.75rem' }}>Zone Industrielle, Sidi Moumen</p>
                     </div>
                  </div>

                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '3rem', fontSize: '0.85rem' }}>
                     <thead>
                        <tr style={{ background: '#f8fafc', borderBottom: '2px solid #eee' }}>
                           <th style={{ padding: '1rem', textAlign: 'left' }}>Description</th>
                           <th style={{ padding: '1rem', textAlign: 'right' }}>Total</th>
                        </tr>
                     </thead>
                     <tbody>
                        <tr style={{ borderBottom: '1px solid #eee' }}>
                           <td style={{ padding: '1rem' }}>Frais de service Khidmati - Avril 2026</td>
                           <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 'bold' }}>125.00 MAD</td>
                        </tr>
                        <tr>
                           <td style={{ padding: '1rem' }}>Maintenance Support SI</td>
                           <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 'bold' }}>25.00 MAD</td>
                        </tr>
                     </tbody>
                  </table>

                  <div style={{ marginLeft: 'auto', width: '250px' }}>
                     <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0' }}>
                        <span>Sous-total:</span>
                        <span>150.00 MAD</span>
                     </div>
                     <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', fontWeight: 'bold', borderTop: '2px solid var(--primary)', marginTop: '0.5rem' }}>
                        <span>TOTAL TTC:</span>
                        <span style={{ color: 'var(--primary)' }}>150.00 MAD</span>
                     </div>
                  </div>
               </div>
            </div>
          </div>
        )}

        {activeTab === 'reporting' && (
          <div className="workflow-container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
               <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}><BarChart4 size={24} color="var(--primary)"/> Reporting Automatisé</h3>
               <div style={{ display: 'flex', gap: '0.75rem' }} className="no-print">
                 <button className="btn-primary" onClick={() => exportToCSV(stats.transactions, 'Rapport_Khidmati')} style={{ background: 'var(--text-muted)' }}>Excel</button>
                 <button className="btn-primary" onClick={handlePrint}><Printer size={18} /> Imprimer PDF</button>
               </div>
            </div>
            
            {/* Template 1: Flux Encaissements */}
            <h4 style={{ color: 'var(--text-main)', marginBottom: '1rem' }}>I- Suivi des Flux des Encaissements</h4>
            <div style={{ background: 'var(--surface)', borderRadius: '0.5rem', border: '1px solid var(--glass-border)', overflow: 'hidden', marginBottom: '3rem' }}>
              <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
                <thead style={{ background: 'var(--surface-alt)' }}>
                  <tr>
                    <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>DP</th>
                    <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Point d'encaissement</th>
                    <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Facturier</th>
                    <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Montant encaissé</th>
                    <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Volume des transactions</th>
                    <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Solde de provision</th>
                    <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Virement-Versement</th>
                    <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {(stats.transactions || []).filter(t => t.statut === 'RAPPROCHEE').map(t => (
                    <tr key={t.id} style={{ borderTop: '1px solid var(--glass-border)' }}>
                      <td style={{ padding: '1rem' }}>{t.dp || 'Casablanca-Anfa'}</td>
                      <td style={{ padding: '1rem' }}>{t.pe?.nomPrenom}</td>
                      <td style={{ padding: '1rem' }}>{t.facturier || 'LYDEC'}</td>
                      <td style={{ padding: '1rem' }}>{t.montant.toLocaleString()} DH</td>
                      <td style={{ padding: '1rem' }}>1</td>
                      <td style={{ padding: '1rem' }}>--</td>
                      <td style={{ padding: '1rem' }}>Virement</td>
                      <td style={{ padding: '1rem' }}>{new Date(t.dateTransaction).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Template 2: Tracé de la provision */}
            <h4 style={{ color: 'var(--text-main)', marginBottom: '1rem' }}>II- Traçabilité de la Provision</h4>
            <div style={{ background: 'var(--surface)', borderRadius: '0.5rem', border: '1px solid var(--glass-border)', overflow: 'hidden', marginBottom: '3rem' }}>
              <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
                <thead style={{ background: 'var(--surface-alt)' }}>
                  <tr>
                    <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>PE</th>
                    <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Domiciliation</th>
                    <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Solde de Provision</th>
                    <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Montant de chargement</th>
                    <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Date de dépôt</th>
                    <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Nouveau solde</th>
                  </tr>
                </thead>
                <tbody>
                  {(stats.transactions || []).filter(t => t.type === 'DEPOT').map(t => (
                    <tr key={t.id} style={{ borderTop: '1px solid var(--glass-border)' }}>
                      <td style={{ padding: '1rem' }}>{t.pe?.nomPrenom}</td>
                      <td style={{ padding: '1rem' }}>{t.pe?.numDomiciliation || '---'}</td>
                      <td style={{ padding: '1rem' }}>---</td>
                      <td style={{ padding: '1rem' }}>{t.montant.toLocaleString()} DH</td>
                      <td style={{ padding: '1rem' }}>{new Date(t.dateTransaction).toLocaleDateString()}</td>
                      <td style={{ padding: '1rem' }}>{t.montant.toLocaleString()} DH</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <h4 style={{ color: 'var(--text-main)', marginBottom: '1rem' }}>III- Détails des Flux (Transactions & Annulations)</h4>
            <div className="cards-grid" style={{ marginBottom: '2rem' }}>
               <div className="card">
                  <div className="card-title">Annulations Validées</div>
                  <div className="card-value" style={{ color: 'var(--secondary)' }}>
                    {(stats.transactions || []).filter(t => t.statut === 'ANNULEE').length}
                  </div>
               </div>
               <div className="card">
                  <div className="card-title">Annulations Rejetées</div>
                  <div className="card-value" style={{ color: '#ef4444' }}>
                    {(stats.transactions || []).filter(t => t.statut === 'ANNULATION_REJETEE').length}
                  </div>
               </div>
            </div>
          </div>
        )}

        {activeTab === 'admin' && (
          <div className="workflow-container">
            <h3 style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><ShieldCheck size={24} color="var(--primary)"/> Administration Système</h3>
            
            <div className="form-grid" style={{ gap: '2rem' }}>
               <div style={{ background: 'var(--surface)', padding: '1.5rem', borderRadius: '1rem', border: '1px solid var(--glass-border)' }}>
                  <h4 style={{ marginBottom: '1.5rem' }}>Gestion des Agents SRM</h4>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                     <thead>
                        <tr style={{ textAlign: 'left', color: 'var(--text-muted)' }}>
                           <th style={{ padding: '0.5rem' }}>Email</th>
                           <th style={{ padding: '0.5rem' }}>Rôle</th>
                        </tr>
                     </thead>
                     <tbody>
                        {allUsers.map(u => (
                          <tr key={u.id} style={{ borderTop: '1px solid var(--glass-border)' }}>
                             <td style={{ padding: '0.5rem' }}>{u.email}</td>
                             <td style={{ padding: '0.5rem' }}><span className="badge success">{u.role}</span></td>
                          </tr>
                        ))}
                     </tbody>
                  </table>
               </div>

               <div style={{ background: 'var(--surface)', padding: '1.5rem', borderRadius: '1rem', border: '1px solid var(--glass-border)' }}>
                  <h4 style={{ marginBottom: '1.5rem' }}>Facturiers Actifs</h4>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.5rem' }}>
                     {facturiers.length === 0 ? <p style={{ color: 'var(--text-muted)' }}>LYDEC, IAM, ONEE...</p> : facturiers.map(f => (
                       <span key={f.id} className="badge" style={{ background: 'var(--surface-light)', color: 'var(--text-main)', border: '1px solid var(--glass-border)' }}>{f.nom}</span>
                     ))}
                  </div>
                  <button className="btn-primary" style={{ width: '100%' }}>Ajouter un facturier</button>
               </div>

               <div style={{ background: 'var(--surface)', padding: '2rem', borderRadius: '1.5rem', border: '1px solid var(--glass-border)', gridColumn: '1 / -1' }}>
                  <h4 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><History size={20} color="var(--primary)"/> Journal d'Audit Système</h4>
                  <div style={{ maxHeight: '350px', overflowY: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                       <thead>
                          <tr style={{ textAlign: 'left', color: 'var(--text-muted)' }}>
                             <th style={{ padding: '0.75rem' }}>Date</th>
                             <th style={{ padding: '0.75rem' }}>Acteur</th>
                             <th style={{ padding: '0.75rem' }}>Détails de l'action</th>
                          </tr>
                       </thead>
                       <tbody>
                          {[...auditLogs].reverse().map(log => (
                            <tr key={log.id} style={{ borderTop: '1px solid var(--glass-border)' }}>
                               <td style={{ padding: '0.75rem', whiteSpace: 'nowrap' }}>{new Date(log.timestamp).toLocaleString()}</td>
                               <td style={{ padding: '0.75rem' }}><span className="badge" style={{ background: 'var(--background)' }}>{log.user}</span></td>
                               <td style={{ padding: '0.75rem' }}>{log.details}</td>
                            </tr>
                          ))}
                       </tbody>
                    </table>
                  </div>
               </div>
            </div>
          </div>
        )}
      </main>
      <style>{`
        @media print {
          .no-print, aside, header, .nav-links, .logo { display: none !important; }
          main { margin-left: 0 !important; width: 100% !important; padding: 0 !important; }
          .workflow-container { background: white !important; color: black !important; box-shadow: none !important; border: none !important; margin: 0 !important; width: 100% !important; }
          .badge { border: 1px solid #ddd !important; color: black !important; }
          table { width: 100% !important; border-collapse: collapse !important; }
          th, td { border: 1px solid #eee !important; color: black !important; }
          h3, h4 { color: black !important; margin-bottom: 20px !important; }
        }
      `}</style>
    </div>
  );
}

export default App;
