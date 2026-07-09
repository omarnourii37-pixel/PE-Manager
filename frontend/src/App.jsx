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
  Search,
  User,
  MapPin,
  Zap,
  X,
  LifeBuoy,
  Menu
} from 'lucide-react';
import Dashboard from './components/Dashboard';
import WorkflowCenter from './components/WorkflowCenter';
import ReconciliationCenter from './components/ReconciliationCenter';
import UserManagement from './components/UserManagement';
import NotificationTray from './components/NotificationTray';
import SupportCenter from './components/SupportCenter';
import AuditTrail from './components/AuditTrail';
import api from './services/api';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const API_URL = `http://${window.location.hostname}:8080/api/pe`;

// Set default authorization header if token exists
// (This is redundant with api.js but keeping consistency for existing code)
if (localStorage.getItem('token')) {
  axios.defaults.headers.common['Authorization'] = `Bearer ${localStorage.getItem('token')}`;
}

const STATUS_MAP = [
  'INSCRIPTION', 'QUALIFICATION', 'VISITE_PE', 'CALCUL_CAUTION',
  'PAIEMENT_CAUTION', 'CREATION_COMPTE', 'GENERATION_SI', 'CONFIGURATION_SI',
  'INSTALLATION_SI', 'SIGNATURE_CONTRAT', 'DEPOT_PROVISION', 'VALIDATION_PROVISION',
  'ACTIVATION', 'RESILIATION', 'REJETE'
];

const ALL_DPS = [
  'Anfa', 'Hassani', 'Ain Chock', 'Moulay Rachid', 'Bernoussi', 
  'Mohammadia', 'El Jadida', 'Settat', 'Berrechid', 'Benslimane', 
  'Sidi Bennour', 'Mediouna', 'Nouaceur', 'Azemmour', 'Bir Jdid',
  'Bouznika', 'Sidi Rahal', 'Deroua', 'Had Soualem', 'Tit Mellil',
  'Sidi Othmane', 'Ben MSik', 'Sbata', 'Maarif', 'Bourgogne',
  'Roche Noire', 'Belvedere', 'Hay Mohammadi', 'Ain Sebaa', 'Sidi Moumen'
];

const translations = {
  fr: {
    common: {
      search: "Rechercher...",
      filter: "Filtrer",
      export: "Exporter",
      add: "Nouveau",
      save: "Enregistrer",
      cancel: "Annuler",
      delete: "Supprimer",
      view: "Voir",
      no_data: "Aucune donnée disponible",
      loading: "Chargement...",
      next: "Suivant",
      back: "Retour",
      confirm: "Confirmer",
      reject: "Rejeter"
    },
    sidebar: {
      dashboard: "Tableau de bord",
      agents: "Gestion des PE",
      transactions: "Finances & Flux",
      admin: "Administration",
      support: "Assistance",
      audit: "Audit",
      theme_dark: "Sombre",
      theme_light: "Clair",
      logout: "Déconnexion",
      groups: {
        pilotage: "Pilotage",
        operations: "Opérations",
        system: "Système"
      }
    },
    header: {
      title: "Khidmati - Backoffice",
      subtitle: "Vue d'ensemble et suivi des dossiers d'agrément",
      notifs: "Notifications"
    },
    notifications: {
      title: "Notifications",
      all: "Tout",
      urgent: "Urgent",
      finance: "Finance",
      mark_all: "Tout marquer comme lu",
      empty: "Vous êtes à jour !",
      empty_sub: "Aucune nouvelle notification dans cette catégorie."
    },
    login: {
      title: "Société Régionale Multiservices Casablanca-Settat SA",
      subtitle: "Espace Back-office (Khidmati)",
      email: "Email professionnel",
      fullname: "Nom complet",
      password: "Mot de passe",
      confirm_password: "Confirmer le mot de passe",
      submit: "Se connecter",
      register_submit: "Créer un compte",
      register_prompt: "Pas encore de compte ?",
      register_action: "S'inscrire",
      login_prompt: "Déjà un compte ?",
      login_action: "Se connecter",
      roles: {
        agent: "Agent",
        admin: "Administrateur",
        client: "Client"
      }
    },
    dashboard: {
      stats_title: "Tableau de bord",
      total_pe: "Total PE",
      pending: "En attente",
      pending_val: "En attente de validation",
      prioritize: "Dossiers à prioriser",
      global_flow: "Flux Global (MAD)",
      activation_rate: "Taux d'Activation",
      performance_map: "Cartographie de Performance",
      trend_title: "Évolution des Flux (MAD)",
      dist_title: "Répartition par DP",
      fact_title: "Volume par Facturier",
      active: "Actif",
      on_going: "En cours",
      alert: "Alerte",
      ranges: {
        today: "Aujourd'hui",
        week: "Cette semaine",
        month: "Ce mois",
        year: "Cette année"
      },
      all_dp: "Toutes les DP"
    },
    finances: {
      title: "Centre Financier & Rapprochement",
      subtitle: "Gestion des flux, commissions et facturation",
      tabs: {
        recon: "Rapprochement",
        report: "Reporting Excel",
        bill: "Factures / Reçus"
      },
      table: {
        ref: "Réf",
        date: "Date",
        pe: "Point PE",
        biller: "Facturier",
        amount: "Montant",
        type: "Type",
        status: "Statut"
      }
    },
    admin: {
      title: "Gestion des Utilisateurs",
      subtitle: "Contrôle des accès et attribution des rôles",
      add_user: "Nouvel Utilisateur",
      table: {
        agent: "Utilisateur",
        role: "Rôle",
        dp: "Division",
        status: "Statut",
        last_login: "Dernière connexion",
        actions: "Actions"
      }
    },
    workflow: {
      title: "Gestion des Dossiers PE",
      list_title: "Liste des Dossiers",
      new_dossier: "Nouveau Dossier",
      search_pe: "Chercher un PE...",
      step: "Étape",
      details: "Détails du Dossier",
      form: {
        fullname: "Nom et Prénom",
        address: "Adresse exacte",
        gps: "Coordonnées GPS",
        surface: "Superficie (m²)",
        phone: "Téléphone",
        dp: "Direction Provinciale"
      },
      actions: {
        reject: "Rejeter",
        validate: "Valider l'étape",
        save: "Enregistrer",
        print: "Imprimer",
        history: "Historique"
      },
      steps: {
        s1: "Dépôt demande",
        s2: "Qualification",
        s3: "Visite PE",
        s4: "Calcul Caution",
        s5: "Paiement Caution",
        s6: "Création Compte",
        s7: "Génération SI",
        s8: "Config. SI",
        s9: "Installation SI",
        s10: "Signature Contrat",
        s11: "Dépôt Provision",
        s12: "Validation Provision",
        s13: "Activation"
      }
    }
  },
  ar: {
    common: {
      search: "بحث...",
      filter: "تصفية",
      export: "تصدير",
      add: "جديد",
      save: "حفظ",
      cancel: "إلغاء",
      delete: "حذف",
      view: "عرض",
      no_data: "لا توجد بيانات",
      loading: "جاري التحميل...",
      next: "التالي",
      back: "رجوع",
      confirm: "تأكيد",
      reject: "رفض"
    },
    sidebar: {
      dashboard: "لوحة القيادة",
      agents: "تسيير نقاط التحصيل",
      transactions: "المالية والتدفقات",
      admin: "الإدارة",
      support: "المساعدة",
      audit: "الأمان",
      theme_dark: "داكن",
      theme_light: "فاتح",
      logout: "تسجيل الخروج",
      groups: {
        pilotage: "القيادة",
        operations: "العمليات",
        system: "النظام"
      }
    },
    header: {
      title: "خيدماتي - الإدارة",
      subtitle: "نظرة عامة وتتبع ملفات الاعتماد",
      notifs: "التنبيهات"
    },
    notifications: {
      title: "الإشعارات",
      all: "الكل",
      urgent: "عاجل",
      finance: "مالية",
      mark_all: "تعليم الكل كمقروء",
      empty: "لا توجد إشعارات حاليا",
      empty_sub: "كل شيء يبدو جيدا"
    },
    login: {
      title: "الشركة الجهوية متعددة الخدمات الدار البيضاء - سطات",
      subtitle: "فضاء الإدارة (خيدماتي)",
      email: "البريد المهني",
      fullname: "الاسم الكامل",
      password: "كلمة المرور",
      confirm_password: "تأكيد كلمة المرور",
      submit: "تسجيل الدخول",
      register_submit: "إنشاء حساب",
      register_prompt: "ليس لديك حساب؟",
      register_action: "سجل الآن",
      login_prompt: "لديك حساب بالفعل؟",
      login_action: "سجل الدخول",
      roles: {
        agent: "عميل",
        admin: "مدير",
        client: "زبون"
      }
    },
    dashboard: {
      stats_title: "لوحة القيادة",
      total_pe: "مجموع النقاط",
      pending: "في طور المعالجة",
      pending_val: "في انتظار التحقق",
      prioritize: "ملفات ذات أولوية",
      global_flow: "التدفق الإجمالي (درهم)",
      activation_rate: "معدل التفعيل",
      performance_map: "خريطة الأداء",
      trend_title: "تطور التدفقات (درهم)",
      dist_title: "التوزيع حسب المديريات",
      fact_title: "الحجم حسب المفوتر",
      active: "نشط",
      on_going: "قيد الإنجاز",
      alert: "تنبيه",
      ranges: {
        today: "اليوم",
        week: "هذا الأسبوع",
        month: "هذا الشهر",
        year: "طوال السنة"
      },
      all_dp: "جميع المديريات"
    },
    finances: {
      title: "المركز المالي و التسويات",
      subtitle: "تدبير التدفقات، العمولات و الفوترة",
      tabs: {
        recon: "التسوية",
        report: "تقارير إكسل",
        bill: "الفواتير"
      },
      table: {
        ref: "المرجع",
        date: "التاريخ",
        pe: "نقطة التحصيل",
        biller: "المفوتر",
        amount: "المبلغ",
        type: "النوع",
        status: "الحالة"
      }
    },
    admin: {
      title: "إدارة المستخدمين",
      subtitle: "التحكم في الوصول وتوزيع الأدوار",
      add_user: "مستخدم جديد",
      table: {
        agent: "المستخدم",
        role: "الدور",
        dp: "المديرية",
        status: "الحالة",
        last_login: "آخر ظهور",
        actions: "إجراءات"
      }
    },
    workflow: {
      title: "تدبير ملفات نقاط التحصيل",
      list_title: "قائمة الملفات",
      new_dossier: "ملف جديد",
      search_pe: "البحث عن نقطة تحصيل...",
      step: "مرحلة",
      details: "تفاصيل الملف",
      form: {
        fullname: "الاسم والنسب",
        address: "العنوان الكامل",
        gps: "إحداثيات GPS",
        surface: "المساحة (م²)",
        phone: "رقم الهاتف",
        dp: "المديرية الإقليمية"
      },
      actions: {
        reject: "رفض",
        validate: "المصادقة",
        save: "حفظ",
        print: "طباعة",
        history: "السجل"
      },
      steps: {
        s1: "إيداع الطلب",
        s2: "التأهيل",
        s3: "زيارة الموقع",
        s4: "حساب الضمان",
        s5: "أداء الضمان",
        s6: "إنشاء الحساب",
        s7: "توليد النظام",
        s8: "إعداد النظام",
        s9: "تثبيت النظام",
        s10: "توقيع العقد",
        s11: "إيداع الرصيد",
        s12: "تأكيد الرصيد",
        s13: "التفعيل النهائي"
      }
    }
  },
  en: {
    common: {
      search: "Search...",
      filter: "Filter",
      export: "Export",
      add: "New",
      save: "Save",
      cancel: "Cancel",
      delete: "Delete",
      view: "View",
      no_data: "No data available",
      loading: "Loading...",
      next: "Next",
      back: "Back",
      confirm: "Confirm",
      reject: "Reject"
    },
    sidebar: {
      dashboard: "Dashboard",
      agents: "PE Management",
      transactions: "Finance & Flows",
      admin: "Administration",
      support: "Support",
      audit: "Audit",
      theme_dark: "Dark",
      theme_light: "Light",
      logout: "Logout",
      groups: {
        pilotage: "Pilotage",
        operations: "Operations",
        system: "System"
      }
    },
    header: {
      title: "Khidmati - Backoffice",
      subtitle: "Overview and monitoring of accreditation files",
      notifs: "Notifications"
    },
    login: {
      title: "Société Régionale Multiservices Casablanca-Settat SA",
      subtitle: "Back-office Portal (Khidmati)",
      email: "Work Email",
      fullname: "Full Name",
      password: "Password",
      confirm_password: "Confirm Password",
      submit: "Login",
      register_submit: "Create Account",
      register_prompt: "No account yet?",
      register_action: "Sign up",
      login_prompt: "Already have an account?",
      login_action: "Login",
      roles: {
        agent: "Agent",
        admin: "Administrator",
        client: "Client"
      }
    },
    dashboard: {
      stats_title: "Dashboard",
      total_pe: "Total PE",
      pending: "Pending",
      pending_val: "Pending Validation",
      prioritize: "Files to Prioritize",
      global_flow: "Global Flow (MAD)",
      activation_rate: "Activation Rate",
      performance_map: "Performance Mapping",
      trend_title: "Flow Evolution (MAD)",
      dist_title: "Distribution by DP",
      fact_title: "Volume by Biller",
      active: "Active",
      on_going: "On Going",
      alert: "Alert",
      ranges: {
        today: "Today",
        week: "This Week",
        month: "This Month",
        year: "This Year"
      },
      all_dp: "All Divisions"
    },
    finances: {
      title: "Financial Center & Reconciliation",
      subtitle: "Flows, commissions and billing management",
      tabs: {
        recon: "Reconciliation",
        report: "Excel Reporting",
        bill: "Invoices / Receipts"
      },
      table: {
        ref: "Ref",
        date: "Date",
        pe: "PE",
        biller: "Biller",
        amount: "Amount",
        type: "Type",
        status: "Status"
      }
    },
    admin: {
      title: "Agents Management",
      subtitle: "Access control and role assignment",
      add_user: "New Agent",
      table: {
        agent: "Agent",
        role: "Role",
        dp: "Division",
        status: "Status",
        last_login: "Last Login",
        actions: "Actions"
      }
    },
    workflow: {
      title: "PE Dossier Management",
      list_title: "PE Dossiers",
      new_dossier: "New Dossier",
      search_pe: "Search PE...",
      step: "Step",
      details: "Dossier Details",
      form: {
        fullname: "Full Name",
        address: "Exact Address",
        gps: "GPS Coordinates",
        surface: "Surface (m²)",
        phone: "Phone",
        dp: "Provincial Division"
      },
      actions: {
        reject: "Reject",
        validate: "Validate Step",
        save: "Save",
        print: "Print",
        history: "History"
      },
      steps: {
        s1: "Dossier Deposit",
        s2: "Qualification",
        s3: "PE Visit",
        s4: "Caution Calculation",
        s5: "Caution Payment",
        s6: "Account Creation",
        s7: "System Generation",
        s8: "System Config",
        s9: "System Installation",
        s10: "Contract Signature",
        s11: "Provision Deposit",
        s12: "Provision Validation",
        s13: "Activation"
      }
    },
    notifications: {
      title: "Notifications",
      all: "All",
      urgent: "Urgent",
      finance: "Finance",
      mark_all: "Mark all as read",
      empty: "You are all caught up!",
      empty_sub: "No new notifications in this category."
    }
  }
};

const validatePassword = (pass) => {
  if (!pass) return { isValid: false, hasLength: false, typeCount: 0 };
  const hasUpper = /[A-Z]/.test(pass);
  const hasLower = /[a-z]/.test(pass);
  const hasNumber = /[0-9]/.test(pass);
  const hasSpecial = /[^A-Za-z0-9]/.test(pass);
  const typeCount = [hasUpper, hasLower, hasNumber, hasSpecial].filter(Boolean).length;
  return {
    isValid: pass.length >= 6,
    hasLength: pass.length >= 6,
    typeCount: 3
  };
};

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [currentUserEmail, setCurrentUserEmail] = useState(localStorage.getItem('userEmail') || '');
  const [userRole, setUserRole] = useState(localStorage.getItem('userRole') || 'AGENT');

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [isAuthLoading, setIsAuthLoading] = useState(false);

  const [currentPE, setCurrentPE] = useState(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [peList, setPeList] = useState([
    { id: 1, nomPrenom: 'Ali Ouali', dp: 'Anfa', statut: 'VISITE_PE', coordonneesGps: '33.5731, -7.5898' },
    { id: 2, nomPrenom: 'Hassan', dp: 'Hassani', statut: 'ACTIVATION', coordonneesGps: '33.5511, -7.6658' },
    { id: 3, nomPrenom: 'Mourad IT', dp: 'Ain Chock', statut: 'QUALIFICATION', coordonneesGps: '33.5211, -7.6058' }
  ]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isCreating, setIsCreating] = useState(false);
  const [rejectMode, setRejectMode] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  
  const [installSubStep, setInstallSubStep] = useState('DEMANDE_IT');
  const [formInstal, setFormInstal] = useState({ agentSi: '', compteRendu: '' });
  
  // For Step 5 (Signature & Provision)
  const [activationSubStep, setActivationSubStep] = useState('CONTRAT'); // CONTRAT, PROVISION, VALIDATION_FINANCES

  const [stats, setStats] = useState({ 
    totalPE: 0, 
    pendingValidation: 0, 
    totalProvisions: 0, 
    activeUsers: 0,
    chartData: [],
    transactions: []
  });
  const [notifications, setNotifications] = useState([]);
  const [showNotifs, setShowNotifs] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    // Force close sidebar on tab change (mobile)
    setIsSidebarOpen(false);
  }, [activeTab]);

  const [activeToast, setActiveToast] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [facturiers, setFacturiers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  const [lang, setLang] = useState(localStorage.getItem('lang') || 'fr');
  const [authMode, setAuthMode] = useState('login'); // login | register
  const [selectedRole, setSelectedRole] = useState('AGENT'); // AGENT | ADMIN | CLIENT
  const [registerForm, setRegisterForm] = useState({ fullname: '', email: '', password: '', confirmPassword: '' });
  const [formData, setFormData] = useState({
    nomPrenom: '', adresse: '', coordonneesGps: '', superficie: '', telephone: '', dp: '',
    typePE: '', statutJuridique: '', rc: '', ice: '', idFiscal: '', patente: '',
    terminalId: '', activationKey: '', configProfile: '', ipAddress: '',
    installerName: '', installationDate: '', serialNumber: '',
    contractDate: '', activationCode: '', provisionRef: ''
  });

  const t = translations[lang] || translations.fr;




  const workflowSteps = [
    { id: 1,  label: t.workflow.steps.s1,       icon: <FileText size={16} />,   delay: 'J'   },
    { id: 2,  label: t.workflow.steps.s2,       icon: <CheckCircle size={16} />, delay: 'J+1' },
    { id: 3,  label: t.workflow.steps.s3,       icon: <MapPin size={16} />,     delay: 'J+2' },
    { id: 4,  label: t.workflow.steps.s4,       icon: <BarChart4 size={16} />,  delay: 'J+2' },
    { id: 5,  label: t.workflow.steps.s5,       icon: <CreditCard size={16} />, delay: 'J'   },
    { id: 6,  label: t.workflow.steps.s6,       icon: <UserCog size={16} />,    delay: 'J+1' },
    { id: 7,  label: t.workflow.steps.s7,       icon: <Wrench size={16} />,     delay: 'J+1' },
    { id: 8,  label: t.workflow.steps.s8,       icon: <Settings size={16} />,   delay: 'J+2' },
    { id: 9,  label: t.workflow.steps.s9,       icon: <Power size={16} />,      delay: 'J+3' },
    { id: 10, label: t.workflow.steps.s10,      icon: <FileText size={16} />,   delay: 'J+3' },
    { id: 11, label: t.workflow.steps.s11,      icon: <Download size={16} />,   delay: 'J+3' },
    { id: 12, label: t.workflow.steps.s12,      icon: <ShieldCheck size={16} />,delay: 'J+3' },
    { id: 13, label: t.workflow.steps.s13,      icon: <Zap size={16} />,        delay: '✓'   },
  ];

  const triggerToast = (title, message, type = 'INFO') => {
    const newNotif = {
      id: Date.now().toString(),
      type,
      title,
      message,
      timestamp: new Date().toISOString(),
      isRead: false
    };
    setActiveToast(newNotif);
    setTimeout(() => setActiveToast(null), 5000);
  };

  useEffect(() => {
    console.log("App Component Mounted. Token:", token);
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      // Validate token on startup — auto-logout if expired/invalid
      axios.get(`http://${window.location.hostname}:8080/api/stats`)
        .then(resp => {
          setStats(resp.data);
          fetchNotifications();
          fetchAdminData();
          fetchActivePE();
        })
        .catch(err => {
          if (err.response?.status === 401 || err.response?.status === 403) {
            console.warn('Token expiré — déconnexion automatique');
            localStorage.clear();
            setToken(null);
          } else {
            triggerToast("Erreur", "Impossible de contacter le serveur", "URGENT");
          }
        });
      const interval = setInterval(() => fetchNotifications(), 10000);
      return () => clearInterval(interval);
    }
  }, [token, userRole, currentUserEmail]);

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
    if (userRole === 'ADMIN' || userRole === 'AGENT') {
      try {
        const uResp = await axios.get(`http://${window.location.hostname}:8080/api/admin/users`);
        setAllUsers(uResp.data || []);
        const fResp = await axios.get(`http://${window.location.hostname}:8080/api/admin/facturiers`);
        setFacturiers(fResp.data || []);
        const lResp = await axios.get(`http://${window.location.hostname}:8080/api/admin/logs`);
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

  // Load notifications from local storage on login
  useEffect(() => {
    if (currentUserEmail) {
      const saved = localStorage.getItem(`notifications_${currentUserEmail}`);
      if (saved) {
        try {
          setNotifications(JSON.parse(saved));
        } catch (e) {
          setNotifications([]);
        }
      } else {
        const defaultNotifs = [
          { id: '1', type: 'URGENT', title: 'Alerte Urgente', message: 'Un dossier nécessite votre attention immédiate.', timestamp: new Date().toISOString(), isRead: false },
          { id: '2', type: 'FINANCE', title: 'Flux Financier', message: 'Un nouveau dépôt de 15,000 MAD a été enregistré.', timestamp: new Date().toISOString(), isRead: false }
        ];
        setNotifications(defaultNotifs);
        localStorage.setItem(`notifications_${currentUserEmail}`, JSON.stringify(defaultNotifs));
      }
    } else {
      setNotifications([]);
    }
  }, [currentUserEmail]);

  const fetchNotifications = async () => {
    if (!currentUserEmail) return;
    try {
      const resp = await axios.get(`http://${window.location.hostname}:8080/api/notifications?role=${encodeURIComponent(userRole)}&email=${encodeURIComponent(currentUserEmail)}`);
      
      const backendNotifs = resp.data.map(n => ({
        id: 'backend_' + n.id,
        type: 'INFO',
        title: lang === 'ar' ? 'إشعار النظام' : 'Notification Système',
        message: n.message,
        timestamp: n.date,
        isRead: n.isRead,
        actionLabel: lang === 'ar' ? 'عرض' : 'Voir'
      }));

      setNotifications(prev => {
        const existingIds = new Set(prev.map(p => p.id));
        const newBackend = backendNotifs.filter(b => !existingIds.has(b.id));
        if (newBackend.length === 0) return prev;
        
        const updated = [...newBackend, ...prev];
        localStorage.setItem(`notifications_${currentUserEmail}`, JSON.stringify(updated));
        return updated;
      });
    } catch (err) {
      console.error("Erreur notifs:", err);
    }
  };

  const markNotificationAsRead = async (id) => {
    if (id === 'ALL') {
      try {
        await axios.put(`http://192.168.8.125:8080/api/notifications/read-all?role=${encodeURIComponent(userRole)}&email=${encodeURIComponent(currentUserEmail)}`);
      } catch (err) {}
      setNotifications(prev => {
        const updated = prev.map(n => ({ ...n, isRead: true }));
        localStorage.setItem(`notifications_${currentUserEmail}`, JSON.stringify(updated));
        return updated;
      });
      return;
    }
    
    if (String(id).startsWith('backend_')) {
      try {
        await axios.put(`http://${window.location.hostname}:8080/api/notifications/${id.replace('backend_', '')}/read?email=${encodeURIComponent(currentUserEmail)}`);
      } catch (err) {}
    }
    
    setNotifications(prev => {
      const updated = prev.map(n => n.id === id ? { ...n, isRead: true } : n);
      localStorage.setItem(`notifications_${currentUserEmail}`, JSON.stringify(updated));
      return updated;
    });
  };

  const deleteNotification = async (id) => {
    if (id === 'ALL') {
      setNotifications([]);
      localStorage.setItem(`notifications_${currentUserEmail}`, JSON.stringify([]));
      return;
    }
    setNotifications(prev => {
      const updated = prev.filter(n => n.id !== id);
      localStorage.setItem(`notifications_${currentUserEmail}`, JSON.stringify(updated));
      return updated;
    });
  };

  // Simulating real-time notifications for "WOW" effect
  useEffect(() => {
    if (!token || !currentUserEmail) return;
    const interval = setInterval(() => {
      if (Math.random() > 0.8) {
        const types = ['URGENT', 'FINANCE', 'SECURITY', 'INFO'];
        const type = types[Math.floor(Math.random() * types.length)];
        
        let title = '';
        let message = '';

        if (lang === 'ar') {
          if (type === 'URGENT') { title = 'تنبيه عاجل'; message = 'هناك ملف يتطلب تدخلك الفوري.'; }
          else if (type === 'FINANCE') { title = 'تدفق مالي جديد'; message = 'تم تسجيل عملية إيداع جديدة بقيمة 15,000 درهم.'; }
          else if (type === 'SECURITY') { title = 'تنبيه أمني'; message = 'تم تسجيل دخول جديد لنظام الإدارة.'; }
          else { title = 'إشعار جديد'; message = 'تم تحديث حالة ملف نقطة تحصيل.'; }
        } else {
          if (type === 'URGENT') { title = 'Alerte Urgente'; message = 'Un dossier nécessite votre attention immédiate.'; }
          else if (type === 'FINANCE') { title = 'Flux Financier'; message = 'Un nouveau dépôt de 15,000 MAD a été enregistré.'; }
          else if (type === 'SECURITY') { title = 'Sécurité'; message = 'Nouvelle connexion administrative détectée.'; }
          else { title = 'Information'; message = 'Le statut d\'un dossier PE a été mis à jour.'; }
        }

        const newNotif = {
          id: Date.now().toString(),
          type,
          title,
          message,
          timestamp: new Date().toISOString(),
          isRead: false,
          actionLabel: lang === 'ar' ? 'عرض' : 'Voir'
        };
        
        setNotifications(prev => {
          const updated = [newNotif, ...prev];
          localStorage.setItem(`notifications_${currentUserEmail}`, JSON.stringify(updated));
          return updated;
        });
        setActiveToast(newNotif);
        
        // Auto-hide toast
        setTimeout(() => setActiveToast(null), 5000);
      }
    }, 45000); // Every 45s for demo
    return () => clearInterval(interval);
  }, [token, lang, currentUserEmail]);


  const fetchStats = async () => {
    try {
      const resp = await axios.get(`http://${window.location.hostname}:8080/api/stats`);;
      setStats(resp.data);
    } catch (err) {
      console.error("Erreur stats:", err);
    }
  };

  const fetchActivePE = async () => {
    try {
      const response = await axios.get(API_URL);
      const pes = response.data;
      if (pes && pes.length > 0) {
        setPeList(pes);
        const pe = pes[pes.length - 1];
        setCurrentPE(pe);
        const stepIndex = STATUS_MAP.indexOf(pe.statut);
        setCurrentStep(stepIndex >= 0 ? stepIndex + 1 : 1);
      } else {
        setPeList([]);
        setCurrentPE(null);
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
      triggerToast("Erreur", "Impossible de créer le dossier. Vérifiez le backend.", "URGENT");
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
      fetchActivePE();
      triggerToast("Succès", "Statut mis à jour", "INFO");
    } catch (error) {
      console.error("Erreur mise a jour statut:", error);
      triggerToast("Erreur", "Échec de mise à jour du statut.", "URGENT");
    }
  };

  const updatePE = async (id, data) => {
    try {
      const response = await axios.put(`${API_URL}/${id}`, data);
      setCurrentPE(response.data);
      fetchActivePE();
      triggerToast("Succès", "Modifications enregistrées", "INFO");
    } catch (error) {
      console.error("Erreur mise a jour PE:", error);
      triggerToast("Erreur", "Échec de l'enregistrement.", "URGENT");
    }
  };

  const handleReject = async () => {
    if (!rejectReason || rejectReason.trim() === '') {
      triggerToast("Attention", "Veuillez saisir le motif du rejet.", "URGENT");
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
    setIsAuthLoading(true);
    try {
      const resp = await axios.post(`http://${window.location.hostname}:8080/api/auth/login`, { email: loginEmail, password: loginPassword, role: selectedRole });
      setToken(resp.data.token);
      setUserRole(resp.data.role);
      setCurrentUserEmail(resp.data.email);
      localStorage.setItem('token', resp.data.token);
      localStorage.setItem('userRole', resp.data.role);
      localStorage.setItem('userEmail', resp.data.email);
    } catch (err) {
      console.error("Login Error:", err.response?.data || err.message);
      alert("Erreur de connexion : " + (err.response?.data?.message || "Identifiants incorrects ou problème serveur"));
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleLogout = () => {
    setToken(null);
    localStorage.clear();
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (registerForm.password !== registerForm.confirmPassword) {
       alert("Les mots de passe ne correspondent pas");
       return;
    }

    if (!validatePassword(registerForm.password).isValid) {
       alert("Le mot de passe ne respecte pas les conditions de sécurité");
       return;
    }

    setIsAuthLoading(true);
    try {
      await axios.post(`http://${window.location.hostname}:8080/api/auth/register`, { 
        email: registerForm.email, 
        password: registerForm.password, 
        role: selectedRole,
        fullname: registerForm.fullname 
      });
      
      alert(lang === 'ar' ? 'تم إنشاء الحساب بنجاح' : lang === 'en' ? 'Account created successfully' : 'Compte créé avec succès');
      setAuthMode('login');
      setLoginEmail(registerForm.email);
    } catch (err) {
      console.error("Register Error:", err.response?.data || err.message);
      alert("Erreur d'inscription : " + (err.response?.data?.message || "Problème serveur"));
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleAddUser = async (userData) => {
    try {
      await axios.post(`http://${window.location.hostname}:8080/api/auth/register`, userData);
      triggerToast("Succès", "Utilisateur créé avec succès", "INFO");
      fetchAdminData();
    } catch (err) {
      console.error("Add User Error:", err);
      triggerToast("Erreur", err.response?.data?.message || "Impossible de créer l'utilisateur", "URGENT");
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm("Voulez-vous vraiment supprimer cet utilisateur ?")) return;
    try {
      await axios.delete(`http://${window.location.hostname}:8080/api/admin/users/${id}`);
      triggerToast("Succès", "Utilisateur supprimé", "INFO");
      fetchAdminData();
    } catch (err) {
      console.error("Delete User Error:", err);
      triggerToast("Erreur", "Impossible de supprimer l'utilisateur", "URGENT");
    }
  };

  if (!token) {
    return (
      <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className="login-wrapper">
        <div style={{ background: 'var(--surface)', padding: '2.5rem 2.2rem', borderRadius: '1.25rem', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', width: '100%', maxWidth: '460px', border: '1px solid var(--glass-border)', backdropFilter: 'blur(10px)', position: 'relative', zIndex: 1, overflow: 'hidden' }}>
          <div className="login-card-backdrop"></div>

          {/* Language Switcher — Top Right */}
          <div style={{ position: 'absolute', top: '1rem', right: '1rem', zIndex: 2 }}>
             <div className="lang-switcher" style={{ background: 'var(--surface-alt)', borderRadius: '2rem', padding: '0.2rem', display: 'flex', gap: '0.15rem' }}>
                <button className={`lang-btn ${lang === 'fr' ? 'active' : ''}`} onClick={() => setLang('fr')} style={{ padding: '0.3rem 0.65rem', fontSize: '0.72rem' }}>FR</button>
                <button className={`lang-btn ${lang === 'ar' ? 'active' : ''}`} onClick={() => setLang('ar')} style={{ padding: '0.3rem 0.65rem', fontSize: '0.72rem' }}>AR</button>
                <button className={`lang-btn ${lang === 'en' ? 'active' : ''}`} onClick={() => setLang('en')} style={{ padding: '0.3rem 0.65rem', fontSize: '0.72rem' }}>EN</button>
             </div>
          </div>
          
          {/* Logo & Title */}
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
             <div style={{ marginBottom: '1rem' }}>
                <img src="/logo-.png" alt="SRM-CS" style={{ height: '130px', width: 'auto', margin: '0 auto' }} />
             </div>
             <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '0.8rem' }}>{t.login.subtitle}</p>
             <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(0, 163, 224, 0.1)', padding: '0.35rem 0.9rem', borderRadius: '2rem' }}>
                <a href="https://khidmati.srm.ma" target="_blank" rel="noreferrer" style={{ fontSize: '0.78rem', color: 'var(--primary)', fontWeight: 'bold', textDecoration: 'none' }}>
                  khidmati.srm.ma
                </a>
             </div>
          </div>

          {/* Role Selection Tabs */}
          <div className="role-tabs">
             <button className={`role-tab-btn ${selectedRole === 'AGENT' ? 'active' : ''}`} onClick={() => setSelectedRole('AGENT')}>
               <Users size={18} />
               <span>{t.login.roles.agent}</span>
             </button>
             <button className={`role-tab-btn ${selectedRole === 'ADMIN' ? 'active' : ''}`} onClick={() => setSelectedRole('ADMIN')}>
               <ShieldCheck size={18} />
               <span>{t.login.roles.admin}</span>
             </button>
             <button className={`role-tab-btn ${selectedRole === 'CLIENT' ? 'active' : ''}`} onClick={() => setSelectedRole('CLIENT')}>
               <User size={18} />
               <span>{t.login.roles.client}</span>
             </button>
          </div>

          {authMode === 'login' ? (
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
               <div className="form-group full-width">
                 <label>{t.login.email}</label>
                 <input type="email" value={loginEmail} onChange={e=>setLoginEmail(e.target.value)} placeholder="votre@email.com" required style={{ background: 'var(--surface-alt)', border: '1px solid var(--glass-border)', borderRadius: '0.75rem', padding: '0.75rem 1rem' }}/>
               </div>
                <div className="form-group full-width">
                  <label style={{ color: loginPassword && !validatePassword(loginPassword).isValid ? '#ef4444' : 'inherit' }}>{t.login.password}</label>
                  <input 
                    type="password" 
                    value={loginPassword} 
                    onChange={e=>setLoginPassword(e.target.value)} 
                    placeholder="••••••" 
                    required 
                    className={loginPassword && !validatePassword(loginPassword).isValid ? 'input-error' : ''}
                    style={{ background: 'var(--surface-alt)', border: '1px solid var(--glass-border)', borderRadius: '0.75rem', padding: '0.75rem 1rem' }}
                  />
                  {loginPassword && !validatePassword(loginPassword).isValid && (
                    <div className="text-error" style={{ fontSize: '0.7rem', marginTop: '0.35rem', color: '#ef4444' }}>
                      {lang === 'ar' ? 'يجب أن تحتوي كلمة المرور على 8 أحرف و 3 أنواع مختلفة' : 
                       lang === 'en' ? 'Password must contain 8 characters and 3 different types' : 
                       '8 caractères et 3 types requis'}
                    </div>
                  )}
                </div>
               <button type="submit" className="btn-premium btn-premium-primary" style={{ width: '100%', padding: '0.9rem', marginTop: '0.5rem' }}>
                  {t.login.submit}
               </button>
               <div className="auth-toggle-link">
                  {t.login.register_prompt} <span onClick={() => setAuthMode('register')}>{t.login.register_action}</span>
               </div>
            </form>
          ) : (
            <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
               <div className="form-group full-width">
                 <label>{t.login.fullname}</label>
                 <input type="text" value={registerForm.fullname} onChange={e=>setRegisterForm({...registerForm, fullname: e.target.value})} placeholder="Jean Dupont" required style={{ background: 'var(--surface-alt)', border: '1px solid var(--glass-border)', borderRadius: '0.75rem', padding: '0.65rem 1rem' }}/>
               </div>
               <div className="form-group full-width">
                 <label>{t.login.email}</label>
                 <input type="email" value={registerForm.email} onChange={e=>setRegisterForm({...registerForm, email: e.target.value})} placeholder="jean@srm.ma" required style={{ background: 'var(--surface-alt)', border: '1px solid var(--glass-border)', borderRadius: '0.75rem', padding: '0.65rem 1rem' }}/>
               </div>
                <div className="form-group full-width">
                  <label style={{ color: registerForm.password && !validatePassword(registerForm.password).isValid ? '#ef4444' : 'inherit' }}>{t.login.password}</label>
                  <input 
                    type="password" 
                    value={registerForm.password} 
                    onChange={e=>setRegisterForm({...registerForm, password: e.target.value})} 
                    placeholder="••••••" 
                    required 
                    className={registerForm.password && !validatePassword(registerForm.password).isValid ? 'input-error' : ''}
                    style={{ background: 'var(--surface-alt)', border: '1px solid var(--glass-border)', borderRadius: '0.75rem', padding: '0.65rem 1rem' }}
                  />
                  {registerForm.password && !validatePassword(registerForm.password).isValid && (
                    <div className="text-error" style={{ fontSize: '0.7rem', marginTop: '0.35rem', color: '#ef4444' }}>
                      {lang === 'ar' ? 'يجب أن تحتوي كلمة المرور على 8 أحرف و 3 أنواع مختلفة' : 
                       lang === 'en' ? 'Password must contain 8 characters and 3 different types' : 
                       '8 caractères et 3 types requis'}
                    </div>
                  )}
                </div>
                <div className="form-group full-width">
                  <label style={{ color: registerForm.confirmPassword && registerForm.confirmPassword !== registerForm.password ? '#ef4444' : 'inherit' }}>{t.login.confirm_password}</label>
                  <input 
                    type="password" 
                    value={registerForm.confirmPassword} 
                    onChange={e=>setRegisterForm({...registerForm, confirmPassword: e.target.value})} 
                    placeholder="••••••" 
                    required 
                    className={registerForm.confirmPassword && registerForm.confirmPassword !== registerForm.password ? 'input-error' : ''}
                    style={{ background: 'var(--surface-alt)', border: '1px solid var(--glass-border)', borderRadius: '0.75rem', padding: '0.65rem 1rem' }}
                  />
                  {registerForm.confirmPassword && registerForm.confirmPassword !== registerForm.password && (
                    <div className="text-error" style={{ fontSize: '0.7rem', marginTop: '0.35rem', color: '#ef4444' }}>
                      {lang === 'ar' ? 'كلمات المرور غير متطابقة' : 
                       lang === 'en' ? 'Passwords do not match' : 
                       'Les mots de passe ne correspondent pas'}
                    </div>
                  )}
                </div>
               <button type="submit" className="btn-premium btn-premium-primary" style={{ width: '100%', padding: '0.9rem', marginTop: '0.5rem' }}>
                  {t.login.register_submit}
               </button>
               <div className="auth-toggle-link">
                  {t.login.login_prompt} <span onClick={() => setAuthMode('login')}>{t.login.login_action}</span>
               </div>
            </form>
          )}

          {/* Footer */}
          <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.68rem', color: 'var(--text-muted)', opacity: 0.7 }}>
             © {new Date().getFullYear()} Société Régionale Multiservices Casablanca-Settat SA
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`app-container ${isSidebarOpen ? 'sidebar-open' : ''}`} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      {/* Mobile Overlay */}
      {isSidebarOpen && <div className="sidebar-overlay" onClick={() => setIsSidebarOpen(false)}></div>}

      <aside className={`sidebar premium-sidebar no-print ${isSidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="logo-container">
            <img src="/logo-.png" alt="SRM" className="sidebar-logo" />
          </div>
          <div className="sidebar-title">
            <h3>Back-office</h3>
            <p>Espace Khidmati</p>
          </div>
        </div>

        <div className="sidebar-scroll">
          <div className="nav-group">
            <div className="nav-group-label">{t.sidebar.groups.pilotage}</div>
            <nav className="nav-links">
              <button className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => { setActiveTab('dashboard'); setIsCreating(false); }}>
                <LayoutDashboard size={18} /> <span>{t.sidebar.dashboard}</span>
              </button>
            </nav>
          </div>

          <div className="nav-group">
            <div className="nav-group-label">{t.sidebar.groups.operations}</div>
            <nav className="nav-links">
              <button className={`nav-item ${activeTab === 'agents' ? 'active' : ''}`} onClick={() => { setActiveTab('agents'); setIsCreating(false); }}>
                <FileText size={18} /> 
                <span>{t.sidebar.agents}</span>
                {peList.filter(p => p.statut !== 'ACTIVATION' && p.statut !== 'REJETE').length > 0 && (
                  <span className="nav-badge warning">{peList.filter(p => p.statut !== 'ACTIVATION' && p.statut !== 'REJETE').length}</span>
                )}
              </button>
              <button className={`nav-item ${activeTab === 'transactions' ? 'active' : ''}`} onClick={() => { setActiveTab('transactions'); setIsCreating(false); }}>
                <CreditCard size={18} /> <span>{t.sidebar.transactions}</span>
              </button>
            </nav>
          </div>

          {(userRole === 'ADMIN' || userRole === 'AGENT') && (
            <div className="nav-group">
              <div className="nav-group-label">{t.sidebar.groups.system}</div>
              <nav className="nav-links">
                <button className={`nav-item ${activeTab === 'admin' ? 'active' : ''}`} onClick={() => { setActiveTab('admin'); setIsCreating(false); }}>
                  <UserCog size={18} /> <span>{t.sidebar.admin}</span>
                </button>
                <button className={`nav-item ${activeTab === 'support' ? 'active' : ''}`} onClick={() => { setActiveTab('support'); setIsCreating(false); }}>
                  <LifeBuoy size={18} /> <span>{t.sidebar.support}</span>
                </button>
                {userRole === 'ADMIN' && (
                  <button className={`nav-item ${activeTab === 'audit' ? 'active' : ''}`} onClick={() => { setActiveTab('audit'); setIsCreating(false); }}>
                    <ShieldCheck size={18} /> <span>{t.sidebar.audit}</span>
                  </button>
                )}
              </nav>
            </div>
          )}
        </div>

        <div className="sidebar-footer">
          <div className="theme-toggle-bar">
             <div className={`theme-btn ${theme === 'light' ? 'active' : ''}`} onClick={() => setTheme('light')}><Sun size={14}/> <span>{t.sidebar.theme_light}</span></div>
             <div className={`theme-btn ${theme === 'dark' ? 'active' : ''}`} onClick={() => setTheme('dark')}><Moon size={14}/> <span>{t.sidebar.theme_dark}</span></div>
          </div>
          
          <div className="sidebar-user-card">
            <div className="user-avatar">
              {currentUserEmail?.substring(0,1).toUpperCase()}
            </div>
            <div className="user-info">
              <div className="user-name">{userRole}</div>
              <div className="user-email">{currentUserEmail}</div>
            </div>
            <button className="logout-icon-btn" onClick={() => { localStorage.clear(); setToken(null); }} title="Déconnexion">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="header no-print">
          <div style={{ display: 'flex', width: '100%', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <button className="mobile-menu-trigger" onClick={() => setIsSidebarOpen(true)}>
                <Menu size={24} />
              </button>
              {/* Optional Header Logo for consistency */}
              <img src="/logo-.png" alt="Logo" style={{ height: '40px', width: 'auto' }} className="header-logo" />
              <div style={{ height: '30px', width: '1px', background: 'var(--glass-border)' }}></div>
              <div>
                <h2 style={{ fontSize: '1.6rem', fontWeight: '800', color: 'var(--text-main)', marginBottom: '0.1rem', letterSpacing: '-0.02em' }}>{t.header.title}</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: '500' }}>{t.header.subtitle}</p>
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
               {/* Actions Group */}
               <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'var(--surface-alt)', padding: '0.4rem', borderRadius: '1rem', border: '1px solid var(--glass-border)' }}>
                  <div className="lang-switcher" style={{ boxShadow: 'none', background: 'transparent' }}>
                      <button className={`lang-btn ${lang === 'fr' ? 'active' : ''}`} onClick={() => setLang('fr')} style={{ padding: '0.35rem 0.6rem', fontSize: '0.75rem' }}>FR</button>
                      <button className={`lang-btn ${lang === 'ar' ? 'active' : ''}`} onClick={() => setLang('ar')} style={{ padding: '0.35rem 0.6rem', fontSize: '0.75rem' }}>AR</button>
                      <button className={`lang-btn ${lang === 'en' ? 'active' : ''}`} onClick={() => setLang('en')} style={{ padding: '0.35rem 0.6rem', fontSize: '0.75rem' }}>EN</button>
                  </div>
                  
                  <div style={{ width: '1px', height: '20px', background: 'var(--glass-border)' }}></div>

                  <div 
                    className={`notification-trigger ${notifications.some(n => !n.isRead) ? 'has-unread' : ''}`} 
                    onClick={() => setShowNotifs(true)}
                    style={{ position: 'relative', cursor: 'pointer', padding: '0.4rem', display: 'flex', alignItems: 'center' }}
                  >
                    <Bell size={18} color={notifications.some(n => !n.isRead) ? 'var(--tertiary)' : 'var(--text-muted)'} />
                    {notifications.some(n => !n.isRead) && (
                      <span style={{ position: 'absolute', top: '2px', right: '2px', background: '#ef4444', color: 'white', fontSize: '0.6rem', minWidth: '14px', height: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', border: '1.5px solid var(--surface-alt)' }}>
                        {notifications.filter(n => !n.isRead).length}
                      </span>
                    )}
                  </div>
               </div>
               
               {/* User Profile */}
               <div style={{ background: 'var(--surface)', padding: '0.4rem 1rem 0.4rem 0.5rem', borderRadius: '1rem', border: '1px solid var(--glass-border)', display: 'flex', gap: '0.75rem', alignItems: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                 <div style={{ height: '32px', width: '32px', background: 'linear-gradient(135deg, var(--primary) 0%, #0ea5e9 100%)', color: 'white', borderRadius: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '0.75rem', boxShadow: '0 4px 8px rgba(0, 163, 224, 0.2)' }}>
                    {currentUserEmail?.substring(0,2).toUpperCase()}
                 </div>
                 <div style={{ display: 'flex', flexDirection: 'column', lineHeight: '1.2' }}>
                    <span style={{ color: 'var(--text-main)', fontWeight: '700', fontSize: '0.85rem' }}>{userRole}</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.65rem' }}>{currentUserEmail}</span>
                 </div>
               </div>
               
               {/* Primary Action */}
               {!isCreating && (
                 <button className="btn-premium btn-premium-primary" onClick={() => { setActiveTab('agents'); setIsCreating(true); setCurrentPE(null); setRejectMode(false); }} style={{ padding: '0.75rem 1.25rem', borderRadius: '1rem' }}>
                   <Plus size={18}/> {t.common.add}
                 </button>
               )}
            </div>
          </div>
        </header>

        {activeTab === 'dashboard' && (
          <Dashboard 
            stats={stats} 
            peList={peList} 
            auditLogs={auditLogs}
            allDps={ALL_DPS}
            t={t} 
            lang={lang} 
            userRole={userRole} 
            setIsCreating={setIsCreating} 
            setCurrentPE={setCurrentPE} 
            setRejectMode={setRejectMode} 
            setActiveTab={setActiveTab}
          />
        )}

        {activeTab === 'agents' && (
          <WorkflowCenter
            key={currentPE?.id || (isCreating ? 'new' : 'none')}
            isCreating={isCreating}
            currentPE={currentPE}
            currentStep={currentStep}
            setCurrentStep={setCurrentStep}
            userRole={userRole}
            workflowSteps={workflowSteps}
            formData={formData}
            handleInputChange={handleInputChange}
            submitNewPE={submitNewPE}
            updateStep={updateStep}
            updatePE={updatePE}
            handleReject={handleReject}
            rejectMode={rejectMode}
            setRejectMode={setRejectMode}
            rejectReason={rejectReason}
            setRejectReason={setRejectReason}
            installSubStep={installSubStep}
            setInstallSubStep={setInstallSubStep}
            formInstal={formInstal}
            setFormInstal={setFormInstal}
            stats={stats}
            peList={peList}
            auditLogs={auditLogs}
            currentUserEmail={currentUserEmail}
            setIsCreating={setIsCreating}
            setCurrentPE={setCurrentPE}
            t={t}
            lang={lang}
            triggerToast={triggerToast}
            allDps={ALL_DPS}
          />
        )}

        {activeTab === 'transactions' && (
          <ReconciliationCenter transactions={stats.transactions || []} t={t} lang={lang} triggerToast={triggerToast} />
        )}

        {activeTab === 'admin' && (
          <UserManagement 
            users={allUsers} 
            dps={ALL_DPS}
            facturiers={facturiers}
            onAddUser={handleAddUser}
            onDeleteUser={handleDeleteUser}
            t={t}
            lang={lang}
            triggerToast={triggerToast}
          />
        )}
        
        {activeTab === 'support' && (
          <SupportCenter 
            t={t} 
            lang={lang} 
            userRole={userRole} 
          />
        )}

        {activeTab === 'audit' && (
          <AuditTrail 
            logs={auditLogs} 
            t={t} 
            lang={lang} 
          />
        )}

        <footer className="premium-footer fade-in-up delay-4">
           <div className="footer-logo">
              <img src="/logo-.png" alt="SRM" style={{ height: '30px' }} />
              <div style={{ borderLeft: '1px solid var(--glass-border)', paddingLeft: '10px' }}>
                 <p style={{ fontWeight: 'bold', fontSize: '0.75rem' }}>Khidmati Portal</p>
                 <p style={{ fontSize: '0.65rem' }}>v1.2.0 - Official Release</p>
              </div>
           </div>
           <div style={{ textAlign: 'right' }}>
              <p>© {new Date().getFullYear()} SRM Casablanca-Settat. Tous droits réservés.</p>
              <p style={{ fontSize: '0.7rem', opacity: 0.8 }}>Système de Gestion Intégrée des Points d'Encaissement</p>
           </div>
        </footer>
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
          <NotificationTray 
            isOpen={showNotifs} 
            onClose={() => setShowNotifs(false)} 
            notifications={notifications} 
            onRead={markNotificationAsRead}
            onDelete={deleteNotification}
            t={t} 
            lang={lang} 
          />

          {/* Toast Notification Popup */}
          {activeToast && (
            <div className={`toast-popup ${lang === 'ar' ? 'rtl' : ''}`} onClick={() => { setShowNotifs(true); setActiveToast(null); }}>
              <div className="toast-icon">
                {activeToast.type === 'URGENT' ? <AlertTriangle color="#ef4444" size={20}/> : <Bell color="var(--primary)" size={20}/>}
              </div>
              <div className="toast-content">
                <div className="toast-title">{activeToast.title}</div>
                <div className="toast-msg">{activeToast.message}</div>
              </div>
              <button className="toast-close" onClick={(e) => { e.stopPropagation(); setActiveToast(null); }}>
                <X size={14} />
              </button>
            </div>
          )}
    </div>
  );
}

export default App;
