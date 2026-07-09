import React, { useState } from 'react';
import {
  FileText, CheckCircle, MapPin, User, Phone,
  Download, Wrench, Zap, CreditCard,
  Search, Upload, Settings, UserCog, BarChart4, ShieldCheck, Clock,
  ChevronLeft, ChevronRight, History, Power, Save, AlertCircle
} from 'lucide-react';

/* ─────────────────────── HELPERS ─────────────────────── */
const STATUS_COLORS = {
  INSCRIPTION: '#0EA5E9',        QUALIFICATION: '#F59E0B',
  VISITE_PE: '#06B6D4',          CALCUL_CAUTION: '#F59E0B',
  PAIEMENT_CAUTION: '#EAB308',   CREATION_COMPTE: '#3B82F6',
  GENERATION_SI: '#8B5CF6',      CONFIGURATION_SI: '#6366F1',
  INSTALLATION_SI: '#10B981',    SIGNATURE_CONTRAT: '#0EA5E9',
  DEPOT_PROVISION: '#22C55E',    VALIDATION_PROVISION: '#16A34A',
  ACTIVATION: '#22C55E',         REJETE: '#EF4444',
  RESILIATION: '#8B5CF6',        EN_ATTENTE: '#94A3B8',
  default: '#94A3B8'
};
const getStatusColor = (s) => STATUS_COLORS[s] || STATUS_COLORS.default;

const getTimeAgo = (dateStr, lang) => {
  if (!dateStr) return '';
  const diff = Math.floor((Date.now() - new Date(dateStr)) / 60000);
  const isAr = lang === 'ar';
  if (diff < 1) return isAr ? 'الآن' : 'À l\'instant';
  if (diff < 60) return isAr ? `${diff} د` : `${diff} min`;
  if (diff < 1440) return isAr ? `${Math.floor(diff / 60)} س` : `${Math.floor(diff / 60)}h`;
  return isAr ? `${Math.floor(diff / 1440)} ي` : `${Math.floor(diff / 1440)}j`;
};

/* ─────────────────────── SUB-COMPONENTS ─────────────────────── */

const StepBadge = ({ label, icon, isActive, isCompleted, isPassedButInvalid }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem', flex: 1, position: 'relative', zIndex: 1 }}>
    <div style={{
      height: '36px', width: '36px', borderRadius: '50%', display: 'flex',
      alignItems: 'center', justifyContent: 'center', border: '2px solid',
      background: isCompleted ? 'rgba(34, 197, 94, 0.15)' : isPassedButInvalid ? 'rgba(239, 68, 68, 0.15)' : 'var(--surface)',
      borderColor: isCompleted ? '#22C55E' : isPassedButInvalid ? '#EF4444' : isActive ? 'var(--primary)' : 'var(--glass-border)',
      color: isCompleted ? '#22C55E' : isPassedButInvalid ? '#EF4444' : isActive ? 'var(--primary)' : 'var(--text-muted)',
      transition: 'all 0.3s ease',
      backdropFilter: (isCompleted || isPassedButInvalid) ? 'blur(4px)' : 'none',
      boxShadow: isActive ? '0 0 0 4px rgba(14,165,233,0.1)' : isCompleted ? '0 4px 12px rgba(34,197,94,0.1)' : isPassedButInvalid ? '0 4px 12px rgba(239,68,68,0.1)' : 'none'
    }}>
      {isCompleted ? <CheckCircle size={18} strokeWidth={3} /> : isPassedButInvalid ? <AlertCircle size={18} strokeWidth={3} /> : React.cloneElement(icon, { size: 18 })}
    </div>
    <span style={{ 
      fontSize: '0.65rem', 
      fontWeight: isActive ? '800' : '600', 
      color: isPassedButInvalid ? '#EF4444' : isActive ? 'var(--primary)' : 'var(--text-muted)', 
      textAlign: 'center', 
      maxWidth: '75px', 
      lineHeight: 1.1
    }}>
      {label}
    </span>
  </div>
);

const WorkflowCenter = (props) => {
  const { 
    peList = [], isCreating, setIsCreating, currentPE, setCurrentPE, 
    submitNewPE, updateStep, updatePE, auditLogs = [], t, lang, triggerToast, allDps = []
  } = props;
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('Informations');
  const initialForm = { 
    nomPrenom: '', adresse: '', coordonneesGps: '', superficie: '', telephone: '', dp: '', 
    typePE: '', statutJuridique: '', rc: '', ice: '', idFiscal: '', patente: '',
    terminalId: '', activationKey: '', configProfile: '', ipAddress: '', 
    installerName: '', installationDate: '', serialNumber: '', 
    contractDate: '', activationCode: '', provisionRef: '' 
  };
  const [formData, setFormData] = useState(currentPE ? { ...initialForm, ...currentPE } : initialForm);
  const [uploadedDocs, setUploadedDocs] = useState({});
  const [viewStepIndex, setViewStepIndex] = useState(null);

  const handleFileUpload = (docName, file) => {
    if (file) {
      setUploadedDocs(prev => ({ ...prev, [docName]: file.name }));
      triggerToast("Succès", `Document uploadé avec succès`, "INFO");
    }
  };

  const workflowSteps = [
    { id: 1,  key: 'INSCRIPTION', label: (lang === 'ar' ? 'تقديم الطلب' : lang === 'en' ? 'Submission' : 'Dépôt demande'), icon: <FileText /> },
    { id: 2,  key: 'QUALIFICATION', label: (lang === 'ar' ? 'التأهيل' : lang === 'en' ? 'Qualification' : 'Qualification'), icon: <CheckCircle /> },
    { id: 3,  key: 'VISITE_PE', label: (lang === 'ar' ? 'زيارة ميدانية' : lang === 'en' ? 'Site Visit' : 'Visite PE'), icon: <MapPin /> },
    { id: 4,  key: 'CALCUL_CAUTION', label: (lang === 'ar' ? 'حساب الضمان' : lang === 'en' ? 'Security Deposit' : 'Calcul Caution'), icon: <BarChart4 /> },
    { id: 5,  key: 'PAIEMENT_CAUTION', label: (lang === 'ar' ? 'دفع الضمان' : lang === 'en' ? 'Deposit Payment' : 'Paiement Caution'), icon: <CreditCard /> },
    { id: 6,  key: 'CREATION_COMPTE', label: (lang === 'ar' ? 'إنشاء الحساب' : lang === 'en' ? 'Account Creation' : 'Création Compte'), icon: <UserCog /> },
    { id: 7,  key: 'GENERATION_SI', label: (lang === 'ar' ? 'إنشاء النظام' : lang === 'en' ? 'IT Generation' : 'Génération SI'), icon: <Wrench /> },
    { id: 8,  key: 'CONFIGURATION_SI', label: (lang === 'ar' ? 'إعداد النظام' : lang === 'en' ? 'IT Config' : 'Config. SI'), icon: <Settings /> },
    { id: 9,  key: 'INSTALLATION_SI', label: (lang === 'ar' ? 'تثبيت النظام' : lang === 'en' ? 'IT Installation' : 'Installation SI'), icon: <Power /> },
    { id: 10, key: 'SIGNATURE_CONTRAT', label: (lang === 'ar' ? 'توقيع العقد' : lang === 'en' ? 'Contract Signing' : 'Signature Contrat'), icon: <FileText /> },
    { id: 11, key: 'DEPOT_PROVISION', label: (lang === 'ar' ? 'إيداع الرصيد' : lang === 'en' ? 'Balance Deposit' : 'Dépôt Provision'), icon: <Download /> },
    { id: 12, key: 'VALIDATION_PROVISION', label: (lang === 'ar' ? 'تأكيد الرصيد' : lang === 'en' ? 'Validation' : 'Validation Prov.'), icon: <ShieldCheck /> },
    { id: 13, key: 'ACTIVATION', label: (lang === 'ar' ? 'تفعيل' : lang === 'en' ? 'Activation' : 'Activation'), icon: <Zap /> },
  ];

  const currentStepIndex = currentPE ? workflowSteps.findIndex(s => s.key === currentPE.statut) : 0;
  const displayStepIndex = viewStepIndex !== null ? viewStepIndex : currentStepIndex;

  const checkStepValid = (idx) => {
    if (idx === 0) return !!(formData.nomPrenom && formData.telephone && formData.adresse && formData.coordonneesGps && formData.superficie);
    if (idx === 1) return !!(formData.typePE && formData.statutJuridique && formData.dp && formData.ice && formData.rc && formData.idFiscal && formData.patente);
    if (idx === 2) {
      const requiredDocs = ['Carte d\'Identité (CIN)', 'Registre de Commerce (RC)', 'Attestation d\'Identifiant Fiscal', 'Photos du Local'];
      return requiredDocs.every(d => uploadedDocs[d]);
    }
    if (idx === 3) return true; // Calcul Caution (automatic)
    if (idx === 4) return !!(formData.provisionRef); // Paiement Caution (receipt/ref required)
    if (idx === 5) return true; // Creation Compte (automatic)
    if (idx === 6) return !!(formData.terminalId && formData.activationKey); // Generation SI
    if (idx === 7) return !!(formData.configProfile && formData.ipAddress); // Config SI
    if (idx === 8) return !!(formData.installerName && formData.installationDate && formData.serialNumber); // Installation SI
    if (idx === 9) return !!(formData.contractDate); // Signature Contrat
    if (idx === 10) return !!(formData.provisionRef); // Depot Provision
    if (idx === 11) return true; // Validation Provision
    if (idx === 12) return !!(formData.activationCode); // Activation
    return true;
  };


  const filteredList = peList.filter(pe => {
    const matchesSearch = pe.nomPrenom?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  // Use real audit logs filtered for the current PE
  const timelineLogs = currentPE ? auditLogs.filter(log => log.entityId === currentPE.id || log.peId === currentPE.id || log.message?.includes(currentPE.nomPrenom)) : [];

  return (
    <div className="workflow-center-premium fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', minHeight: 'calc(100vh - 140px)', paddingBottom: '100px', direction: (lang === 'ar' ? 'rtl' : lang === 'en' ? 'ltr' : 'ltr') }}>
      
      {/* ── TOP: FULL WIDTH STEPPER ──────────────────────────────── */}
      <div className="glass-panel stepper-container" style={{ padding: '1.25rem', overflowX: 'auto', flexShrink: 0, background: 'var(--surface)', borderRadius: '1rem', border: '1px solid var(--glass-border)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', minWidth: '1050px', position: 'relative', margin: '0 auto' }}>
          <div style={{ position: 'absolute', top: '18px', left: '2%', right: '2%', height: '2px', background: 'var(--glass-border)', zIndex: 0 }}></div>
          {workflowSteps.map((step, idx) => (
            <div 
              key={step.id} 
              onClick={() => {
                if (!isCreating && idx <= currentStepIndex) setViewStepIndex(idx);
              }}
              style={{ flex: 1, cursor: (!isCreating && idx <= currentStepIndex) ? 'pointer' : 'default' }}
              title={(!isCreating && idx <= currentStepIndex) ? (lang === 'ar' ? "انقر لعرض/تعديل هذه الخطوة" : lang === 'en' ? "Click to view/edit this step" : "Cliquer pour voir/modifier cette étape") : ""}
            >
              <StepBadge 
                label={step.label} 
                icon={step.icon} 
                isActive={displayStepIndex === idx}
                isCompleted={currentStepIndex > idx && checkStepValid(idx)}
                isPassedButInvalid={currentStepIndex > idx && !checkStepValid(idx)}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="workflow-main-layout" style={{ gap: '1.5rem', flex: 1, minHeight: 0 }}>
      
        {/* ── LEFT: DOSSIER LIST ────────────────────────────────────── */}
        <div style={{ position: 'relative', height: '100%', minHeight: '400px' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', flexDirection: 'column', gap: '1rem', overflow: 'hidden' }}>
          
          <div className="glass-panel" style={{ padding: '1rem', background: 'var(--surface)', borderRadius: '1rem', border: '1px solid var(--glass-border)', flexShrink: 0 }}>
            <div style={{ position: 'relative', marginBottom: '1rem' }}>
              <Search size={16} style={{ position: 'absolute', [(lang === 'ar' ? 'right' : 'left')]: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input 
                type="text" 
                placeholder={t.common.search}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ width: '100%', padding: (lang === 'ar' ? '0.65rem 2.5rem 0.65rem 1rem' : '0.65rem 1rem 0.65rem 2.5rem'), borderRadius: '0.5rem', background: 'var(--surface-alt)', border: '1px solid var(--glass-border)', fontSize: '0.85rem', outline: 'none' }}
              />
            </div>
            <select style={{ width: '100%', padding: '0.65rem 1rem', borderRadius: '0.5rem', background: 'var(--surface-alt)', border: '1px solid var(--glass-border)', fontSize: '0.85rem', outline: 'none' }}>
              <option>{lang === 'ar' ? 'كل المديريات' : lang === 'en' ? 'All DPs' : 'Toutes les DP'}</option>
              {allDps.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>

          <div className="glass-panel custom-scrollbar" style={{ flex: 1, padding: '1rem', background: 'var(--surface)', borderRadius: '1rem', border: '1px solid var(--glass-border)', overflowY: 'auto' }}>
            <h4 style={{ fontSize: '0.75rem', fontWeight: '800', color: 'var(--text-muted)', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '1px', textAlign: (lang === 'ar' ? 'right' : 'left') }}>
              {filteredList.length} {lang === 'ar' ? 'ملفات' : lang === 'en' ? 'DOSSIERS' : 'DOSSIERS'}
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {filteredList.map(pe => (
                <div 
                  key={pe.id} 
                  onClick={() => { setCurrentPE(pe); setIsCreating(false); }}
                  className={`pe-list-item ${currentPE?.id === pe.id ? 'active' : ''}`}
                  style={{ 
                    padding: '1rem', borderRadius: '0.5rem', cursor: 'pointer', transition: 'all 0.2s', 
                    background: currentPE?.id === pe.id ? 'var(--surface-alt)' : 'transparent', 
                    border: '1px solid', borderColor: currentPE?.id === pe.id ? 'var(--glass-border)' : 'transparent',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexDirection: (lang === 'ar' ? 'row-reverse' : 'row') }}>
                    <MapPin size={18} color="#EF4444" />
                    <span style={{ fontSize: '0.9rem', fontWeight: '800', color: 'var(--text-main)' }}>{pe.nomPrenom || 'Dummy PE'}</span>
                  </div>
                  <span style={{ 
                    fontSize: '0.65rem', 
                    fontWeight: '800', 
                    background: getStatusColor(pe.statut || 'EN_ATTENTE'), 
                    color: 'white', 
                    padding: '0.25rem 0.6rem', 
                    borderRadius: '1rem',
                    boxShadow: `0 2px 4px ${getStatusColor(pe.statut || 'EN_ATTENTE')}40`
                  }}>
                    {pe.statut ? pe.statut.replace(/_/g, ' ') : (lang === 'ar' ? 'قيد الانتظار' : lang === 'en' ? 'PENDING' : 'EN ATTENTE')}
                  </span>
                </div>
              ))}
            </div>
          </div>
          </div>
        </div>

        {/* ── CENTER: TABS & DETAILS FORM ──────────────────────────────── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Tabs */}
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {['Informations', 'Documents', 'Commissions'].map(tab => {
              const isDisabled = isCreating && tab !== 'Informations';
              return (
              <button 
                key={tab}
                onClick={() => !isDisabled && setActiveTab(tab)}
                style={{ 
                  flex: 1, padding: '0.75rem', borderRadius: '0.75rem', fontSize: '0.9rem', fontWeight: '800',
                  background: activeTab === tab ? 'var(--primary)' : 'var(--surface)',
                  color: activeTab === tab ? 'white' : 'var(--text-muted)',
                  border: activeTab === tab ? 'none' : '1px solid var(--glass-border)',
                  cursor: isDisabled ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                  boxShadow: activeTab === tab ? '0 4px 12px rgba(14,165,233,0.2)' : 'none',
                  transition: 'all 0.2s',
                  opacity: isDisabled ? 0.4 : 1,
                  flexDirection: (lang === 'ar' ? 'row-reverse' : 'row')
                }}
              >
                {tab === 'Informations' && <FileText size={18} color={activeTab === tab ? 'white' : 'var(--text-muted)'} />}
                {tab === 'Documents' && <Upload size={18} color={activeTab === tab ? 'white' : isDisabled ? 'var(--text-muted)' : '#F59E0B'} />}
                {tab === 'Commissions' && <CreditCard size={18} color={activeTab === tab ? 'white' : isDisabled ? 'var(--text-muted)' : '#F97316'} />}
                {tab === 'Informations' ? (lang === 'ar' ? 'المعلومات' : lang === 'en' ? 'Information' : 'Informations') : 
                 tab === 'Documents' ? (lang === 'ar' ? 'الوثائق' : lang === 'en' ? 'Documents' : 'Documents') : 
                 (lang === 'ar' ? 'العمولات' : lang === 'en' ? 'Commissions' : 'Commissions')}
              </button>
            )})}
          </div>

          {/* Form Card */}
          {activeTab === 'Informations' && (
          <div className="glass-panel" style={{ padding: '1.15rem', background: 'var(--surface)', borderRadius: '1rem', border: '1px solid var(--glass-border)' }}>

            {/* Card Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexDirection: (lang === 'ar' ? 'row-reverse' : 'row') }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexDirection: (lang === 'ar' ? 'row-reverse' : 'row') }}>
                <div style={{ padding: '0.6rem', borderRadius: '0.75rem', background: 'rgba(14,165,233,0.1)' }}>
                  <User size={20} color="var(--primary)" />
                </div>
                <div style={{ textAlign: (lang === 'ar' ? 'right' : 'left') }}>
                  <h2 style={{ fontSize: '1rem', fontWeight: '800', margin: 0, color: 'var(--text-main)' }}>
                    {isCreating ? (lang === 'ar' ? "إنشاء ملف جديد" : lang === 'en' ? "Create PE Dossier" : "Création d'un Dossier PE") : (lang === 'ar' ? "تفاصيل المستغل" : lang === 'en' ? "Operator Details" : "Détails de l'Exploitant")}
                  </h2>
                  {currentPE && !isCreating && (
                    <span style={{ fontSize: '0.68rem', padding: '0.15rem 0.6rem', borderRadius: '2rem', background: getStatusColor(currentPE.statut) + '15', color: getStatusColor(currentPE.statut), fontWeight: '800' }}>
                      {currentPE.statut}
                    </span>
                  )}
                </div>
              </div>
              <button 
                onClick={() => {
                  if (isCreating) {
                    if (submitNewPE) submitNewPE(formData);
                  } else {
                    if (updatePE) updatePE(currentPE?.id, formData);
                    triggerToast("Succès", (lang === 'ar' ? "تم حفظ المعلومات" : lang === 'en' ? "Information saved" : "Informations sauvegardées"), "INFO");
                  }
                }}
                style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.78rem', fontWeight: '700', color: 'var(--primary)', background: 'rgba(14,165,233,0.1)', border: '1px solid rgba(14,165,233,0.2)', padding: '0.5rem 1rem', borderRadius: '0.6rem', cursor: 'pointer', transition: 'all 0.2s', flexDirection: (lang === 'ar' ? 'row-reverse' : 'row') }}>
                <Save size={14} /> {lang === 'ar' ? 'حفظ' : lang === 'en' ? 'Save' : 'Enregistrer'}
              </button>
            </div>

            {/* ── ÉTAPE 0: DÉPÔT DEMANDE ─────────────────────────── */}
            {displayStepIndex === 0 && (
              <div className="fade-in">
                <div className="form-section-header" style={{ flexDirection: (lang === 'ar' ? 'row-reverse' : 'row'), borderLeft: (lang === 'ar' ? 'none' : '3px solid var(--primary)'), borderRight: (lang === 'ar' ? '3px solid var(--primary)' : 'none'), borderRadius: (lang === 'ar' ? '0.4rem 0 0 0.4rem' : '0 0.4rem 0.4rem 0') }}><User size={13} /> {lang === 'ar' ? 'هوية المستغل' : lang === 'en' ? 'Operator Identity' : 'Identité de l\'Exploitant'}</div>
                <div className="workflow-form-grid" style={{ gap: '0.75rem', marginBottom: '1.25rem', textAlign: (lang === 'ar' ? 'right' : 'left') }}>
                  <div className="form-group-v">
                    <label>{lang === 'ar' ? 'الاسم واللقب' : lang === 'en' ? 'Full Name' : 'Nom et Prénom'}</label>
                    <input type="text" placeholder="Ex : Mohamed Alami" value={formData.nomPrenom} onChange={e=>setFormData({...formData, nomPrenom: e.target.value})} style={{ textAlign: (lang === 'ar' ? 'right' : 'left') }} />
                  </div>
                  <div className="form-group-v">
                    <label>{lang === 'ar' ? 'الهاتف' : lang === 'en' ? 'Phone' : 'Téléphone'}</label>
                    <div style={{ position: 'relative' }}>
                      <input type="tel" placeholder="06 XX XX XX XX" value={formData.telephone} onChange={e=>setFormData({...formData, telephone: e.target.value})} style={{ width: '100%', paddingLeft: (lang === 'ar' ? '2.5rem' : '1rem'), paddingRight: (lang === 'ar' ? '1rem' : '2.5rem'), textAlign: (lang === 'ar' ? 'right' : 'left') }} />
                      <Phone size={14} color="var(--text-muted)" style={{ position: 'absolute', [(lang === 'ar' ? 'left' : 'right')]: '10px', top: '50%', transform: 'translateY(-50%)' }} />
                    </div>
                  </div>
                </div>

                <div className="form-section-header" style={{ flexDirection: (lang === 'ar' ? 'row-reverse' : 'row'), borderLeft: (lang === 'ar' ? 'none' : '3px solid var(--primary)'), borderRight: (lang === 'ar' ? '3px solid var(--primary)' : 'none'), borderRadius: (lang === 'ar' ? '0.4rem 0 0 0.4rem' : '0 0.4rem 0.4rem 0') }}><MapPin size={13} /> {lang === 'ar' ? 'موقع نقطة التحصيل' : lang === 'en' ? 'Collection Point Location' : 'Localisation du Point d\'Encaissement'}</div>
                <div className="workflow-form-grid" style={{ gap: '0.75rem', marginBottom: '1.25rem', textAlign: (lang === 'ar' ? 'right' : 'left') }}>
                  <div className="form-group-v">
                    <label>{lang === 'ar' ? 'عنوان المحل' : lang === 'en' ? 'Shop Address' : 'Adresse du Local'}</label>
                    <div style={{ position: 'relative' }}>
                      <input type="text" placeholder="N° rue, quartier, ville…" value={formData.adresse} onChange={e=>setFormData({...formData, adresse: e.target.value})} style={{ width: '100%', paddingLeft: (lang === 'ar' ? '2.5rem' : '1rem'), paddingRight: (lang === 'ar' ? '1rem' : '2.5rem'), textAlign: (lang === 'ar' ? 'right' : 'left') }} />
                      <MapPin size={14} color="var(--text-muted)" style={{ position: 'absolute', [(lang === 'ar' ? 'left' : 'right')]: '10px', top: '50%', transform: 'translateY(-50%)' }} />
                    </div>
                  </div>
                  <div className="form-group-v">
                    <label>{lang === 'ar' ? 'إحداثيات GPS' : lang === 'en' ? 'GPS Coordinates' : 'Coordonnées GPS'}</label>
                    <input type="text" placeholder="33.5731, -7.5898" value={formData.coordonneesGps} onChange={e=>setFormData({...formData, coordonneesGps: e.target.value})} style={{ textAlign: (lang === 'ar' ? 'right' : 'left') }} />
                  </div>
                  <div className="form-group-v">
                    <label>{lang === 'ar' ? 'المساحة (م²)' : lang === 'en' ? 'Surface (m²)' : 'Superficie (m²)'}</label>
                    <input type="number" placeholder="Ex : 20" value={formData.superficie} onChange={e=>setFormData({...formData, superficie: e.target.value})} style={{ textAlign: (lang === 'ar' ? 'right' : 'left') }} />
                  </div>
                </div>
              </div>
            )}

            {/* ── ÉTAPE 1: QUALIFICATION ────────────────────── */}
            {displayStepIndex === 1 && (
              <div className="fade-in">
                <div className="form-section-header" style={{ flexDirection: (lang === 'ar' ? 'row-reverse' : 'row'), borderLeft: (lang === 'ar' ? 'none' : '3px solid var(--primary)'), borderRight: (lang === 'ar' ? '3px solid var(--primary)' : 'none'), borderRadius: (lang === 'ar' ? '0.4rem 0 0 0.4rem' : '0 0.4rem 0.4rem 0') }}><Settings size={13} /> {lang === 'ar' ? 'التصنيف والتعيين' : lang === 'en' ? 'Classification & Assignment' : 'Classification & Affectation'}</div>
                <div className="workflow-form-grid" style={{ gap: '0.75rem', marginBottom: '1.25rem', textAlign: (lang === 'ar' ? 'right' : 'left') }}>
                  <div className="form-group-v">
                    <label>{lang === 'ar' ? 'نوع نقطة التحصيل' : lang === 'en' ? 'PE Type' : 'Type de PE'}</label>
                    <select value={formData.typePE} onChange={e=>setFormData({...formData, typePE: e.target.value})} style={{ textAlign: (lang === 'ar' ? 'right' : 'left') }}>
                      <option value="">-- {lang === 'ar' ? 'اختر' : 'Select'} --</option>
                      <option value="Kiosque">🏪 {lang === 'ar' ? 'كشك' : 'Kiosque'}</option>
                      <option value="Téléboutique">📱 {lang === 'ar' ? 'مخدع هاتف' : 'Téléboutique'}</option>
                      <option value="Agence">🏢 {lang === 'ar' ? 'وكالة' : 'Agence'}</option>
                      <option value="Cybercafé">💻 {lang === 'ar' ? 'مقهى إنترنت' : 'Cybercafé'}</option>
                      <option value="Superette">🛒 {lang === 'ar' ? 'سوبر ماركت' : 'Superette'}</option>
                      <option value="Pharmacie">💊 {lang === 'ar' ? 'صيدلية' : 'Pharmacie'}</option>
                      <option value="Voyage">✈️ {lang === 'ar' ? 'وكالة أسفار' : 'Agence de voyage'}</option>
                    </select>
                  </div>
                  <div className="form-group-v">
                    <label>{lang === 'ar' ? 'الوضع القانوني' : lang === 'en' ? 'Legal Status' : 'Statut Juridique'}</label>
                    <select value={formData.statutJuridique} onChange={e=>setFormData({...formData, statutJuridique: e.target.value})} style={{ textAlign: (lang === 'ar' ? 'right' : 'left') }}>
                      <option value="">-- {lang === 'ar' ? 'اختر' : 'Select'} --</option>
                      <option value="Physique">👤 {lang === 'ar' ? 'شخص ذاتي' : 'Personne Physique'}</option>
                      <option value="Auto-entrepreneur">🛠 {lang === 'ar' ? 'مقاول ذاتي' : 'Auto-entrepreneur'}</option>
                      <option value="SARL">🏛 {lang === 'ar' ? 'ش.م.م' : 'SARL'}</option>
                      <option value="SA">🏦 {lang === 'ar' ? 'ش.م' : 'SA'}</option>
                      <option value="SNC">🤝 {lang === 'ar' ? 'ش.ت.ج' : 'SNC'}</option>
                      <option value="Cooperative">🚜 {lang === 'ar' ? 'تعاونية' : 'Coopérative'}</option>
                    </select>
                  </div>
                  <div className="form-group-v">
                    <label>{lang === 'ar' ? 'المديرية الإقليمية' : lang === 'en' ? 'Provincial Directorate' : 'Direction Provinciale'}</label>
                    <select value={formData.dp} onChange={e=>setFormData({...formData, dp: e.target.value})} style={{ textAlign: (lang === 'ar' ? 'right' : 'left') }}>
                      <option value="">-- {lang === 'ar' ? 'اختر DP' : 'Select DP'} --</option>
                      {allDps.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                </div>

                <div className="form-section-header" style={{ flexDirection: (lang === 'ar' ? 'row-reverse' : 'row'), borderLeft: (lang === 'ar' ? 'none' : '3px solid var(--primary)'), borderRight: (lang === 'ar' ? '3px solid var(--primary)' : 'none'), borderRadius: (lang === 'ar' ? '0.4rem 0 0 0.4rem' : '0 0.4rem 0.4rem 0') }}><FileText size={13} /> {lang === 'ar' ? 'المعرفات القانونية والمالية' : lang === 'en' ? 'Legal & Financial IDs' : 'Identifiants Légaux & Financiers'}</div>
                <div className="workflow-form-grid" style={{ gap: '0.75rem', marginBottom: '1rem', textAlign: (lang === 'ar' ? 'right' : 'left') }}>
                  <div className="form-group-v">
                    <label>ICE</label>
                    <input type="text" placeholder="000000000000000" value={formData.ice} onChange={e=>setFormData({...formData, ice: e.target.value})} style={{ textAlign: (lang === 'ar' ? 'right' : 'left') }} />
                  </div>
                  <div className="form-group-v">
                    <label>{lang === 'ar' ? 'رقم السجل التجاري' : 'N° RC'}</label>
                    <input type="text" placeholder="RC-XXXXX" value={formData.rc} onChange={e=>setFormData({...formData, rc: e.target.value})} style={{ textAlign: (lang === 'ar' ? 'right' : 'left') }} />
                  </div>
                  <div className="form-group-v">
                    <label>{lang === 'ar' ? 'المعرف الضريبي' : 'Id Fiscal (IF)'}</label>
                    <input type="text" placeholder="XXXXXXXX" value={formData.idFiscal} onChange={e=>setFormData({...formData, idFiscal: e.target.value})} style={{ textAlign: (lang === 'ar' ? 'right' : 'left') }} />
                  </div>
                  <div className="form-group-v">
                    <label>{lang === 'ar' ? 'رقم الضريبة المهنية' : 'N° Patente'}</label>
                    <input type="text" placeholder="XXXXXXXX" value={formData.patente} onChange={e=>setFormData({...formData, patente: e.target.value})} style={{ textAlign: (lang === 'ar' ? 'right' : 'left') }} />
                  </div>
                </div>
              </div>
            )}

            {/* ── ÉTAPE 2: VISITE PE ────────────────────── */}
            {displayStepIndex === 2 && (
              <div className="fade-in" style={{ padding: '2rem', textAlign: 'center', background: 'rgba(245,158,11,0.05)', borderRadius: '1rem', border: '1px dashed #F59E0B' }}>
                <MapPin size={48} color="#F59E0B" style={{ marginBottom: '1rem' }} />
                <h3 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-main)' }}>{lang === 'ar' ? 'زيارة تقنية للمحل' : lang === 'en' ? 'Technical Site Visit' : 'Visite Technique sur site'}</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{lang === 'ar' ? 'الزيارة الميدانية قيد الإنجاز. يرجى استخدام تبويب الوثائق لتحميل صور المحل وتقرير الزيارة.' : lang === 'en' ? 'Site visit in progress. Please use the Documents tab to upload photos and the visit report.' : 'La visite terrain est en cours. Veuillez utiliser l\'onglet Documents pour uploader les photos du local et le rapport de visite.'}</p>
              </div>
            )}

            {/* ── ÉTAPE 3 & 4: CAUTION ────────────────── */}
            {(displayStepIndex === 3 || displayStepIndex === 4) && (
              <div className="fade-in">
                <div className="form-section-header" style={{ flexDirection: (lang === 'ar' ? 'row-reverse' : 'row'), borderLeft: (lang === 'ar' ? 'none' : '3px solid var(--primary)'), borderRight: (lang === 'ar' ? '3px solid var(--primary)' : 'none'), borderRadius: (lang === 'ar' ? '0.4rem 0 0 0.4rem' : '0 0.4rem 0.4rem 0') }}><CreditCard size={13} /> {displayStepIndex === 3 ? (lang === 'ar' ? 'حساب الضمان' : lang === 'en' ? 'Deposit Calculation' : 'Calcul de la Caution') : (lang === 'ar' ? 'دفع الضمان' : lang === 'en' ? 'Deposit Payment' : 'Paiement de la Caution')}</div>
                <div style={{ padding: '1.5rem', borderRadius: '0.6rem', background: 'rgba(34,197,94,0.05)', border: '1px solid rgba(34,197,94,0.2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexDirection: (lang === 'ar' ? 'row-reverse' : 'row') }}>
                  <div style={{ textAlign: (lang === 'ar' ? 'right' : 'left') }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: '700', color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>{lang === 'ar' ? 'المبلغ المطلوب' : lang === 'en' ? 'Amount required' : 'Montant exigé'}</span>
                    <span style={{ fontSize: '1.2rem', fontWeight: '900', color: '#22c55e' }}>5 000.00 MAD</span>
                  </div>
                  {displayStepIndex === 4 && (
                    <button className="btn-premium btn-premium-secondary" style={{ padding: '0.6rem 1.25rem', fontSize: '0.8rem', flexDirection: (lang === 'ar' ? 'row-reverse' : 'row') }}>
                      <Upload size={14} /> {lang === 'ar' ? 'إرفاق الوصل' : lang === 'en' ? 'Attach Receipt' : 'Joindre reçu'}
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* ── ÉTAPE 5: CRÉATION COMPTE ────────────────── */}
            {displayStepIndex === 5 && (
              <div className="fade-in">
                <div className="form-section-header" style={{ flexDirection: (lang === 'ar' ? 'row-reverse' : 'row'), borderLeft: (lang === 'ar' ? 'none' : '3px solid var(--primary)'), borderRight: (lang === 'ar' ? '3px solid var(--primary)' : 'none'), borderRadius: (lang === 'ar' ? '0.4rem 0 0 0.4rem' : '0 0.4rem 0.4rem 0') }}><UserCog size={13} /> {lang === 'ar' ? 'إنشاء حساب المستخدم' : lang === 'en' ? 'User Account Creation' : 'Création du Compte Utilisateur'}</div>
                <div className="workflow-form-grid" style={{ gap: '0.75rem', marginBottom: '1.25rem', textAlign: (lang === 'ar' ? 'right' : 'left') }}>
                  <div className="form-group-v">
                    <label>{lang === 'ar' ? 'اسم المستخدم (Login)' : lang === 'en' ? 'Username' : 'Nom d\'utilisateur (Login)'}</label>
                    <input type="text" placeholder={lang === 'ar' ? 'معرف فريد' : 'Identifiant unique'} defaultValue={formData.nomPrenom ? formData.nomPrenom.toLowerCase().replace(/\s+/g, '.') : ''} style={{ textAlign: (lang === 'ar' ? 'right' : 'left') }} />
                  </div>
                  <div className="form-group-v">
                    <label>{lang === 'ar' ? 'كلمة السر المؤقتة' : lang === 'en' ? 'Temporary Password' : 'Mot de passe provisoire'}</label>
                    <input type="text" placeholder={lang === 'ar' ? 'يتم إنشاؤها تلقائيا' : 'Généré automatiquement'} defaultValue="Khidmati2024!" style={{ textAlign: (lang === 'ar' ? 'right' : 'left') }} />
                  </div>
                  <div className="form-group-v">
                    <label>{lang === 'ar' ? 'البريد الإلكتروني للإشعارات' : lang === 'en' ? 'Notification Email' : 'Email de notification'}</label>
                    <input type="email" placeholder="contact@exploitant.ma" style={{ textAlign: (lang === 'ar' ? 'right' : 'left') }} />
                  </div>
                  <div className="form-group-v">
                    <label>{lang === 'ar' ? 'ملف التعريف' : lang === 'en' ? 'Access Profile' : 'Profil d\'accès'}</label>
                    <select style={{ textAlign: (lang === 'ar' ? 'right' : 'left') }}>
                      <option>{lang === 'ar' ? 'مستغل عادي' : lang === 'en' ? 'Standard Operator Profile' : 'Profil Exploitant Standard'}</option>
                      <option>{lang === 'ar' ? 'امتياز (Franchise)' : lang === 'en' ? 'Franchise Profile' : 'Profil Franchise'}</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* ── ÉTAPE 6: GÉNÉRATION SI ────────────────── */}
            {displayStepIndex === 6 && (
              <div className="fade-in">
                <div className="form-section-header" style={{ flexDirection: (lang === 'ar' ? 'row-reverse' : 'row'), borderLeft: (lang === 'ar' ? 'none' : '3px solid var(--primary)'), borderRight: (lang === 'ar' ? '3px solid var(--primary)' : 'none'), borderRadius: (lang === 'ar' ? '0.4rem 0 0 0.4rem' : '0 0.4rem 0.4rem 0') }}><Wrench size={13} /> {lang === 'ar' ? 'إنشاء هوية النظام' : lang === 'en' ? 'IT Identity Generation' : 'Génération Identifiants SI'}</div>
                <div className="workflow-form-grid" style={{ gap: '0.75rem', marginBottom: '1.25rem', textAlign: (lang === 'ar' ? 'right' : 'left') }}>
                  <div className="form-group-v">
                    <label>{lang === 'ar' ? 'معرف الجهاز (Terminal ID)' : 'Terminal ID'}</label>
                    <input type="text" placeholder="Ex: T00123" value={formData.terminalId} onChange={e=>setFormData({...formData, terminalId: e.target.value})} style={{ textAlign: (lang === 'ar' ? 'right' : 'left') }} />
                  </div>
                  <div className="form-group-v">
                    <label>{lang === 'ar' ? 'مفتاح التفعيل' : 'Clé d\'activation'}</label>
                    <input type="text" placeholder="XXXX-XXXX-XXXX" value={formData.activationKey} onChange={e=>setFormData({...formData, activationKey: e.target.value})} style={{ textAlign: (lang === 'ar' ? 'right' : 'left') }} />
                  </div>
                </div>
              </div>
            )}

            {/* ── ÉTAPE 7: CONFIGURATION SI ────────────────── */}
            {displayStepIndex === 7 && (
              <div className="fade-in">
                <div className="form-section-header" style={{ flexDirection: (lang === 'ar' ? 'row-reverse' : 'row'), borderLeft: (lang === 'ar' ? 'none' : '3px solid var(--primary)'), borderRight: (lang === 'ar' ? '3px solid var(--primary)' : 'none'), borderRadius: (lang === 'ar' ? '0.4rem 0 0 0.4rem' : '0 0.4rem 0.4rem 0') }}><Settings size={13} /> {lang === 'ar' ? 'إعدادات الاتصال' : lang === 'en' ? 'Connection Settings' : 'Paramétrage de Connexion'}</div>
                <div className="workflow-form-grid" style={{ gap: '0.75rem', marginBottom: '1.25rem', textAlign: (lang === 'ar' ? 'right' : 'left') }}>
                  <div className="form-group-v">
                    <label>{lang === 'ar' ? 'ملف الإعدادات' : 'Profil Config'}</label>
                    <select value={formData.configProfile} onChange={e=>setFormData({...formData, configProfile: e.target.value})} style={{ textAlign: (lang === 'ar' ? 'right' : 'left') }}>
                      <option value="">-- {lang === 'ar' ? 'اختر' : 'Select'} --</option>
                      <option value="Standard">Standard</option>
                      <option value="Express">Express</option>
                    </select>
                  </div>
                  <div className="form-group-v">
                    <label>{lang === 'ar' ? 'عنوان IP' : 'Adresse IP'}</label>
                    <input type="text" placeholder="192.168.1.100" value={formData.ipAddress} onChange={e=>setFormData({...formData, ipAddress: e.target.value})} style={{ textAlign: (lang === 'ar' ? 'right' : 'left') }} />
                  </div>
                </div>
              </div>
            )}

            {/* ── ÉTAPE 8: INSTALLATION SI ────────────────── */}
            {displayStepIndex === 8 && (
              <div className="fade-in">
                <div className="form-section-header" style={{ flexDirection: (lang === 'ar' ? 'row-reverse' : 'row'), borderLeft: (lang === 'ar' ? 'none' : '3px solid var(--primary)'), borderRight: (lang === 'ar' ? '3px solid var(--primary)' : 'none'), borderRadius: (lang === 'ar' ? '0.4rem 0 0 0.4rem' : '0 0.4rem 0.4rem 0') }}><Power size={13} /> {lang === 'ar' ? 'تقني التثبيت' : lang === 'en' ? 'Installation Technician' : 'Technicien d\'Installation'}</div>
                <div className="workflow-form-grid" style={{ gap: '0.75rem', marginBottom: '1.25rem', textAlign: (lang === 'ar' ? 'right' : 'left') }}>
                  <div className="form-group-v">
                    <label>{lang === 'ar' ? 'اسم التقني' : 'Nom du Technicien'}</label>
                    <input type="text" placeholder="Hassan" value={formData.installerName} onChange={e=>setFormData({...formData, installerName: e.target.value})} style={{ textAlign: (lang === 'ar' ? 'right' : 'left') }} />
                  </div>
                  <div className="form-group-v">
                    <label>{lang === 'ar' ? 'تاريخ التثبيت' : 'Date d\'installation'}</label>
                    <input type="date" value={formData.installationDate} onChange={e=>setFormData({...formData, installationDate: e.target.value})} style={{ textAlign: (lang === 'ar' ? 'right' : 'left') }} />
                  </div>
                  <div className="form-group-v">
                    <label>{lang === 'ar' ? 'الرقم التسلسلي' : 'N° de Série'}</label>
                    <input type="text" placeholder="SN-889900" value={formData.serialNumber} onChange={e=>setFormData({...formData, serialNumber: e.target.value})} style={{ textAlign: (lang === 'ar' ? 'right' : 'left') }} />
                  </div>
                </div>
              </div>
            )}

            {/* ── ÉTAPE 9: SIGNATURE CONTRAT ────────────────── */}
            {displayStepIndex === 9 && (
              <div className="fade-in">
                <div className="form-section-header" style={{ flexDirection: (lang === 'ar' ? 'row-reverse' : 'row'), borderLeft: (lang === 'ar' ? 'none' : '3px solid var(--primary)'), borderRight: (lang === 'ar' ? '3px solid var(--primary)' : 'none'), borderRadius: (lang === 'ar' ? '0.4rem 0 0 0.4rem' : '0 0.4rem 0.4rem 0') }}><FileText size={13} /> {lang === 'ar' ? 'توقيع العقد' : lang === 'en' ? 'Contract Signature' : 'Signature du Contrat'}</div>
                <div className="workflow-form-grid" style={{ gap: '0.75rem', marginBottom: '1.25rem', textAlign: (lang === 'ar' ? 'right' : 'left') }}>
                  <div className="form-group-v">
                    <label>{lang === 'ar' ? 'تاريخ التوقيع' : 'Date de signature'}</label>
                    <input type="date" value={formData.contractDate} onChange={e=>setFormData({...formData, contractDate: e.target.value})} style={{ textAlign: (lang === 'ar' ? 'right' : 'left') }} />
                  </div>
                </div>
              </div>
            )}

            {/* ── ÉTAPE 10: DÉPÔT PROVISION ────────────────── */}
            {displayStepIndex === 10 && (
              <div className="fade-in">
                <div className="form-section-header" style={{ flexDirection: (lang === 'ar' ? 'row-reverse' : 'row'), borderLeft: (lang === 'ar' ? 'none' : '3px solid var(--primary)'), borderRight: (lang === 'ar' ? '3px solid var(--primary)' : 'none'), borderRadius: (lang === 'ar' ? '0.4rem 0 0 0.4rem' : '0 0.4rem 0.4rem 0') }}><Download size={13} /> {lang === 'ar' ? 'إيداع الرصيد الأولي' : lang === 'en' ? 'Initial Deposit' : 'Dépôt de Provision Initial'}</div>
                <div className="workflow-form-grid" style={{ gap: '0.75rem', marginBottom: '1.25rem', textAlign: (lang === 'ar' ? 'right' : 'left') }}>
                  <div className="form-group-v">
                    <label>{lang === 'ar' ? 'المبلغ' : 'Montant'}</label>
                    <input type="number" placeholder="10000" value={formData.provisionAmount} onChange={e=>setFormData({...formData, provisionAmount: e.target.value})} style={{ textAlign: (lang === 'ar' ? 'right' : 'left') }} />
                  </div>
                  <div className="form-group-v">
                    <label>{lang === 'ar' ? 'مرجع التحويل' : 'Référence'}</label>
                    <input type="text" placeholder="REF-XXXX" value={formData.provisionRef} onChange={e=>setFormData({...formData, provisionRef: e.target.value})} style={{ textAlign: (lang === 'ar' ? 'right' : 'left') }} />
                  </div>
                </div>
              </div>
            )}

            {/* ── ÉTAPE 11: VALIDATION PROVISION ────────────────── */}
            {displayStepIndex === 11 && (
              <div className="fade-in" style={{ padding: '2rem', textAlign: 'center', background: 'rgba(34,197,94,0.05)', borderRadius: '1rem', border: '1px solid #22C55E' }}>
                <ShieldCheck size={48} color="#22C55E" style={{ marginBottom: '1rem' }} />
                <h3 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-main)' }}>{lang === 'ar' ? 'تأكيد الرصيد' : lang === 'en' ? 'Balance Validation' : 'Validation de la Provision'}</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{lang === 'ar' ? 'الرصيد في انتظار تأكيد الإدارة المالية.' : lang === 'en' ? 'Deposit is pending financial validation.' : 'La provision est en attente de validation par la Direction Financière.'}</p>
              </div>
            )}

            {/* ── ÉTAPE 12: ACTIVATION ────────────────── */}
            {displayStepIndex === 12 && (
              <div className="fade-in">
                <div className="form-section-header" style={{ flexDirection: (lang === 'ar' ? 'row-reverse' : 'row'), borderLeft: (lang === 'ar' ? 'none' : '3px solid var(--primary)'), borderRight: (lang === 'ar' ? '3px solid var(--primary)' : 'none'), borderRadius: (lang === 'ar' ? '0.4rem 0 0 0.4rem' : '0 0.4rem 0.4rem 0') }}><Zap size={13} /> {lang === 'ar' ? 'تفعيل الخدمة' : lang === 'en' ? 'Service Activation' : 'Activation du Service'}</div>
                <div className="workflow-form-grid" style={{ gap: '0.75rem', marginBottom: '1.25rem', textAlign: (lang === 'ar' ? 'right' : 'left') }}>
                  <div className="form-group-v">
                    <label>{lang === 'ar' ? 'كود التفعيل النهائي' : 'Code d\'activation final'}</label>
                    <input type="text" placeholder="ACT-8877" value={formData.activationCode} onChange={e=>setFormData({...formData, activationCode: e.target.value})} style={{ textAlign: (lang === 'ar' ? 'right' : 'left') }} />
                  </div>
                </div>
              </div>
            )}
          </div>
          )}

          {/* Documents Tab */}
          {activeTab === 'Documents' && (
            <div className="glass-panel" style={{ padding: '1.15rem', background: 'var(--surface)', borderRadius: '1rem', border: '1px solid var(--glass-border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <div style={{ padding: '0.6rem', borderRadius: '0.75rem', background: 'rgba(245,158,11,0.1)' }}>
                    <Upload size={20} color="#F59E0B" />
                  </div>
                  <div>
                    <h2 style={{ fontSize: '1rem', fontWeight: '800', margin: 0, color: 'var(--text-main)' }}>{lang === 'ar' ? 'الوثائق المطلوبة' : lang === 'en' ? 'Required Documents' : 'Documents Requis'}</h2>
                    <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>{lang === 'ar' ? 'يرجى تحميل الوثائق الثبوتية' : lang === 'en' ? 'Please upload supporting documents' : 'Veuillez uploader les pièces justificatives'}</span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {['Carte d\'Identité (CIN)', 'Registre de Commerce (RC)', 'Attestation d\'Identifiant Fiscal', 'Photos du Local'].map((doc, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'var(--surface-alt)', borderRadius: '0.75rem', border: '1px solid var(--glass-border)', flexDirection: (lang === 'ar' ? 'row-reverse' : 'row') }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexDirection: (lang === 'ar' ? 'row-reverse' : 'row') }}>
                      <FileText size={18} color={uploadedDocs[doc] ? '#10B981' : 'var(--text-muted)'} />
                      <div style={{ textAlign: (lang === 'ar' ? 'right' : 'left') }}>
                        <div style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-main)' }}>{doc}</div>
                        <div style={{ fontSize: '0.7rem', color: uploadedDocs[doc] ? '#10B981' : 'var(--text-muted)' }}>
                          {uploadedDocs[doc] ? `${lang === 'ar' ? 'ملف:' : 'Fichier:'} ${uploadedDocs[doc]}` : (lang === 'ar' ? 'نقبل PDF أو JPG' : lang === 'en' ? 'PDF or JPG accepted' : 'Format PDF ou JPG accepté')}
                        </div>
                      </div>
                    </div>
                    {uploadedDocs[doc] ? (
                      <span style={{ fontSize: '0.75rem', fontWeight: '800', color: '#10B981', display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 1rem', flexDirection: (lang === 'ar' ? 'row-reverse' : 'row') }}>
                        <CheckCircle size={14} /> {lang === 'ar' ? 'مؤكد' : lang === 'en' ? 'Validated' : 'Validé'}
                      </span>
                    ) : (
                      <label className="btn-premium btn-premium-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.75rem', borderRadius: '0.5rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', flexDirection: (lang === 'ar' ? 'row-reverse' : 'row') }}>
                        <Upload size={14} /> {lang === 'ar' ? 'تحميل' : lang === 'en' ? 'Upload' : 'Uploader'}
                        <input type="file" style={{ display: 'none' }} onChange={(e) => handleFileUpload(doc, e.target.files[0])} />
                      </label>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Commissions Tab */}
          {activeTab === 'Commissions' && (
            <div className="glass-panel" style={{ padding: '1.15rem', background: 'var(--surface)', borderRadius: '1rem', border: '1px solid var(--glass-border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <div style={{ padding: '0.6rem', borderRadius: '0.75rem', background: 'rgba(249,115,22,0.1)' }}>
                    <CreditCard size={20} color="#F97316" />
                  </div>
                  <div>
                    <h2 style={{ fontSize: '1rem', fontWeight: '800', margin: 0, color: 'var(--text-main)' }}>{lang === 'ar' ? 'شبكة التعريفات' : lang === 'en' ? 'Fee Schedule' : 'Grille Tarifaire'}</h2>
                    <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>{lang === 'ar' ? 'العمولات المطبقة لهذا المستغل' : lang === 'en' ? 'Applicable commissions for this PE' : 'Commissions applicables pour ce PE'}</span>
                  </div>
                </div>
                <div style={{ background: 'rgba(34,197,94,0.1)', color: '#22c55e', padding: '0.3rem 0.75rem', borderRadius: '2rem', fontSize: '0.75rem', fontWeight: '800' }}>
                  {lang === 'ar' ? 'الخطة العادية' : lang === 'en' ? 'Standard Plan' : 'Plan Standard'}
                </div>
              </div>

              <div style={{ background: 'var(--surface-alt)', borderRadius: '0.75rem', border: '1px solid var(--glass-border)', overflow: 'hidden' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', padding: '0.85rem 1rem', background: 'rgba(0,0,0,0.02)', borderBottom: '1px solid var(--glass-border)', fontSize: '0.75rem', fontWeight: '800', color: 'var(--text-muted)', flexDirection: (lang === 'ar' ? 'row-reverse' : 'row') }}>
                  <div style={{ textAlign: (lang === 'ar' ? 'right' : 'left') }}>{lang === 'ar' ? 'نوع الخدمة' : lang === 'en' ? 'SERVICE TYPE' : 'TYPE DE SERVICE'}</div>
                  <div style={{ textAlign: (lang === 'ar' ? 'left' : 'right') }}>{lang === 'ar' ? 'عمولة PE' : lang === 'en' ? 'PE COMM' : 'COMMISSION PE'}</div>
                  <div style={{ textAlign: (lang === 'ar' ? 'left' : 'right') }}>{lang === 'ar' ? 'رسوم الزبون' : lang === 'en' ? 'CLIENT FEE' : 'FRAIS CLIENT'}</div>
                </div>
                {[
                  { service: (lang === 'ar' ? 'أداء فواتير الماء/الكهرباء' : lang === 'en' ? 'Water/Elec Bill Payment' : 'Paiement Factures Eau/Élec'), comm: '1.50 MAD', frais: '3.00 MAD' },
                  { service: (lang === 'ar' ? 'تعبئة الهاتف' : lang === 'en' ? 'Phone Recharge' : 'Recharge Téléphonique'), comm: '2.00 %', frais: (lang === 'ar' ? 'مجانًا' : lang === 'en' ? 'Free' : 'Gratuit') },
                  { service: (lang === 'ar' ? 'أداء الضريبة على السيارات' : lang === 'en' ? 'Vignette Payment' : 'Paiement Vignette'), comm: '5.00 MAD', frais: '10.00 MAD' },
                  { service: (lang === 'ar' ? 'تحويل الأموال' : lang === 'en' ? 'Money Transfer' : 'Transfert d\'Argent'), comm: '1.20 %', frais: (lang === 'ar' ? 'حسب المبلغ' : lang === 'en' ? 'By amount' : 'Selon montant') },
                ].map((item, idx) => (
                  <div key={idx} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', padding: '0.85rem 1rem', borderBottom: idx < 3 ? '1px solid var(--glass-border)' : 'none', fontSize: '0.85rem', color: 'var(--text-main)', flexDirection: (lang === 'ar' ? 'row-reverse' : 'row') }}>
                    <div style={{ fontWeight: '600', textAlign: (lang === 'ar' ? 'right' : 'left') }}>{item.service}</div>
                    <div style={{ textAlign: (lang === 'ar' ? 'left' : 'right'), fontWeight: '800', color: 'var(--primary)' }}>{item.comm}</div>
                    <div style={{ textAlign: (lang === 'ar' ? 'left' : 'right'), color: 'var(--text-muted)' }}>{item.frais}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        
        {/* ── RIGHT: STATUS, ACTIONS & TIMELINE ─────────────────────────────── */}
        <div style={{ position: 'relative', height: '100%', minHeight: '400px' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Top Card: Etape & Actions */}
          <div className="glass-panel" style={{ padding: '1.15rem', background: 'var(--surface)', borderRadius: '1rem', border: '1px solid var(--glass-border)', flexShrink: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', flexDirection: (lang === 'ar' ? 'row-reverse' : 'row') }}>
              <div style={{ width: '18px', height: '18px', border: '2px solid var(--primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ width: '8px', height: '8px', background: 'transparent', borderRadius: '50%' }}></div>
              </div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '800', margin: 0 }}>{lang === 'ar' ? 'المرحلة' : 'Étape'} {currentStepIndex + 1}/{workflowSteps.length}</h3>
            </div>

            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '2rem', textAlign: 'center' }}>
              {lang === 'ar' ? 'الملف قيد المعالجة' : lang === 'en' ? 'Dossier in process' : 'Dossier en cours de traitement'}
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
              {!isCreating && currentStepIndex > 0 && (
                <button 
                  onClick={() => { if(updateStep) updateStep(Math.max(1, currentStepIndex)); }}
                  style={{ flex: 1, padding: '0.85rem', borderRadius: '0.5rem', border: '1px solid var(--glass-border)', background: 'var(--surface)', color: 'var(--text-main)', fontWeight: '700', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', cursor: 'pointer', flexDirection: (lang === 'ar' ? 'row-reverse' : 'row') }}
                >
                  {lang === 'ar' ? <ChevronRight size={16} /> : <ChevronLeft size={16} />} {lang === 'ar' ? 'رجوع' : lang === 'en' ? 'Back' : 'Retour'}
                </button>
              )}
              <button 
                onClick={() => {
                  if (isCreating) {
                    if (submitNewPE) submitNewPE(formData);
                  } else {
                    if (viewStepIndex !== null && viewStepIndex !== currentStepIndex) {
                      // We are just editing a past step
                      if (updatePE) updatePE(currentPE?.id, formData);
                      triggerToast("Succès", "Modifications enregistrées avec succès.", "INFO");
                      setViewStepIndex(null); // return to current step view
                    } else {
                      // We are advancing
                      if (updatePE) updatePE(currentPE?.id, formData);
                      if (updateStep) updateStep(currentStepIndex + 2);
                    }
                  }
                }}
                style={{ flex: 1, padding: '0.85rem', borderRadius: '0.5rem', border: 'none', background: 'var(--primary)', color: 'white', fontWeight: '700', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', cursor: 'pointer', boxShadow: '0 4px 12px rgba(14,165,233,0.3)', flexDirection: (lang === 'ar' ? 'row-reverse' : 'row') }}
              >
                {isCreating ? (lang === 'ar' ? 'إنشاء الملف' : lang === 'en' ? 'Create Dossier' : 'Créer le Dossier') : (viewStepIndex !== null && viewStepIndex !== currentStepIndex) ? (lang === 'ar' ? 'حفظ التعديلات' : lang === 'en' ? 'Save Changes' : 'Enregistrer Modification') : (lang === 'ar' ? 'حفظ ومتابعة' : lang === 'en' ? 'Save & Next' : 'Enregistrer & Suivant')} {lang === 'ar' ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
              </button>
            </div>
          </div>

          {/* Bottom Card: Timeline */}
          <div className="glass-panel custom-scrollbar" style={{ flex: 1, padding: '1.15rem', background: 'var(--surface)', borderRadius: '1rem', border: '1px solid var(--glass-border)', overflowY: 'auto' }}>
            <h4 style={{ fontSize: '1rem', fontWeight: '800', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', flexDirection: (lang === 'ar' ? 'row-reverse' : 'row') }}>
               <History size={18} color="var(--primary)" /> {lang === 'ar' ? 'سجل الملف' : lang === 'en' ? 'Dossier History' : 'Historique du Dossier'}
            </h4>
            
            <div style={{ position: 'relative', [(lang === 'ar' ? 'paddingRight' : 'paddingLeft')]: '1.5rem' }}>
              {/* Vertical line */}
              <div style={{ position: 'absolute', [(lang === 'ar' ? 'right' : 'left')]: '7px', top: '8px', bottom: '8px', width: '2px', background: 'var(--glass-border)' }}></div>
              
              {timelineLogs.map((log, index) => (
                <div key={log.id} style={{ position: 'relative', marginBottom: index === timelineLogs.length - 1 ? 0 : '1.5rem', textAlign: (lang === 'ar' ? 'right' : 'left') }}>
                  {/* Dot */}
                  <div style={{ position: 'absolute', [(lang === 'ar' ? 'right' : 'left')]: '-1.5rem', top: '4px', width: '10px', height: '10px', borderRadius: '50%', background: index === 0 ? '#22C55E' : 'var(--primary)', border: '2px solid var(--surface)', zIndex: 2 }}></div>
                  
                  <div style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-main)', marginBottom: '0.2rem' }}>{log.action || log.message}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{log.userEmail || log.username || 'System'}</div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{getTimeAgo(log.date || log.timestamp, lang)}</div>
                </div>
              ))}

              {timelineLogs.length === 0 && (
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center' }}>{lang === 'ar' ? 'لا يوجد سجل' : lang === 'en' ? 'No history' : 'Aucun historique'}</div>
              )}
            </div>
          </div>
          </div>
        </div>

      </div>

      <style>{`
        .hide-scroll::-webkit-scrollbar { display: none; }
        .hide-scroll { -ms-overflow-style: none; scrollbar-width: none; }
        
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(14, 165, 233, 0.3); border-radius: 6px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: var(--primary); }
        
        .stepper-container::-webkit-scrollbar { height: 4px; }
        .stepper-container::-webkit-scrollbar-track { background: transparent; }
        .stepper-container::-webkit-scrollbar-thumb { background: var(--glass-border); border-radius: 4px; }
        .pe-list-item:hover { background: rgba(14,165,233,0.02) !important; }
        .form-group-v { display: flex; flex-direction: column; gap: 0.35rem; }
        .form-group-v label { font-size: 0.75rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.02em; }
        .form-group-v input, .form-group-v select { 
          padding: 0.85rem 1rem; 
          border-radius: 0.5rem; 
          border: 1px solid var(--glass-border); 
          background: var(--surface); 
          font-size: 0.9rem; 
          color: var(--text-main); 
          transition: all 0.2s; 
          outline: none; 
          width: 100%;
        }
        .form-group-v input:focus, .form-group-v select:focus { border-color: var(--primary); box-shadow: 0 0 0 3px rgba(14,165,233,0.1); }
        .form-section-header { 
          display: flex; align-items: center; gap: 0.4rem;
          font-size: 0.72rem; font-weight: 800; text-transform: uppercase; 
          letter-spacing: 0.06em; color: var(--text-muted);
          padding: 0.5rem 0.75rem; margin-bottom: 0.75rem;
          border-left: 3px solid var(--primary);
          background: rgba(14,165,233,0.04);
          border-radius: 0 0.4rem 0.4rem 0;
        }
      `}</style>
    </div>
  );
};

export default WorkflowCenter;
