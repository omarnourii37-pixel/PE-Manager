import React, { useState } from 'react';
import { 
  Users, UserPlus, Shield, MapPin, CheckCircle, XCircle, 
  Search, Trash2, Settings, Plus, Save, AlertCircle, 
  Layers, Globe, CreditCard, ChevronRight, Download
} from 'lucide-react';

const UserManagement = ({ users, dps = [], facturiers = [], onAddUser, onDeleteUser, t, lang, triggerToast }) => {
  const [activeTab, setActiveTab] = useState('users'); // users, config
  const [showAddForm, setShowAddForm] = useState(false);
  const [search, setSearch] = useState('');
  
  const [newChoice, setNewChoice] = useState('');
  const [targetConfig, setTargetConfig] = useState('DP'); // DP or FACTURIER

  const [localDps, setLocalDps] = useState(dps);
  const [localFacturiers, setLocalFacturiers] = useState(facturiers);
  const [formData, setFormData] = useState({ 
    fullname: '', 
    email: '', 
    password: '', 
    role: 'AGENT', 
    dp: 'Casablanca-Anfa' 
  });

  // Sync with props
  React.useEffect(() => { setLocalDps(dps); }, [dps]);
  React.useEffect(() => { setLocalFacturiers(facturiers); }, [facturiers]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onAddUser) {
      onAddUser({ ...formData, statut: 'Actif' });
    }
    setShowAddForm(false);
    setFormData({ fullname: '', email: '', password: '', role: 'AGENT', dp: 'Casablanca-Anfa' });
  };
  // Export users to CSV
  const exportCSV = () => {
    const headers = ['Nom', 'Email', 'Rôle', 'DP'];
    const rows = (users || []).map(u => [u.nomPrenom, u.email, u.role, u.dp]);
    const csvContent = [headers, ...rows]
      .map(e => e.map(v => `"${v ?? ''}"`).join(','))
      .join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'users_export.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const addChoice = () => {
    if (!newChoice.trim()) return;
    if (targetConfig === 'DP') {
      setLocalDps([...localDps, newChoice.trim()]);
    } else {
      setLocalFacturiers([...localFacturiers, newChoice.trim()]);
    }
    setNewChoice('');
    if (triggerToast) triggerToast("Succès", lang === 'ar' ? "تمت الإضافة بنجاح" : "Ajouté avec succès", "INFO");
  };

  const deleteChoice = (val, type) => {
    if (type === 'DP') {
      setLocalDps(localDps.filter(d => d !== val));
    } else {
      setLocalFacturiers(localFacturiers.filter(f => f !== val));
    }
    if (triggerToast) triggerToast("Succès", lang === 'ar' ? "تم الحذف بنجاح" : "Supprimé avec succès", "INFO");
  };

  const filteredUsers = (users || []).filter(u => 
    u.nomPrenom?.toLowerCase().includes(search.toLowerCase()) || 
    u.email?.toLowerCase().includes(search.toLowerCase()) ||
    u.role?.toLowerCase().includes(search.toLowerCase())
  );

  const ROLES = ['AGENT', 'ADMIN', 'CLIENT'];
  const isRTL = lang === 'ar';

  return (
    <div className="dashboard-view" style={{ animation: 'fadeIn 0.4s ease-out', direction: (lang === 'ar' ? 'rtl' : lang === 'en' ? 'ltr' : 'ltr') }}>
      
      {/* Header Area */}
      <div className="glass-panel reconciliation-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.15rem 2rem', borderRadius: '1.25rem', marginBottom: '2rem', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
          <div style={{ background: 'linear-gradient(135deg, var(--primary) 0%, #0ea5e9 100%)', padding: '0.85rem', borderRadius: '1rem' }}>
            <Settings color="white" size={24} />
          </div>
          <div style={{ textAlign: (lang === 'ar' ? 'right' : lang === 'en' ? 'left' : 'left') }}>
            <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '800' }}>{t.admin.title}</h2>
            <p className="no-mobile" style={{ margin: '0.2rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>{t.admin.subtitle}</p>
          </div>
        </div>
        <div className="reconciliation-tabs" style={{ display: 'flex', gap: '0.5rem', background: 'var(--surface-alt)', padding: '0.35rem', borderRadius: '0.85rem', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
          <button 
            className={`btn-premium btn-premium-secondary ${activeTab === 'users' ? 'active-tab' : ''}`} 
            onClick={() => setActiveTab('users')}
            style={{ border: 'none', background: activeTab === 'users' ? 'var(--surface)' : 'transparent', color: activeTab === 'users' ? 'var(--primary)' : 'var(--text-muted)', fontWeight: '700', padding: '0.6rem 1.2rem' }}
          >
            <Users size={16} /> <span className="no-mobile">{(lang === 'ar' ? 'المستخدمين' : lang === 'en' ? 'Users' : 'Utilisateurs')}</span>
          </button>
          <button 
            className={`btn-premium btn-premium-secondary ${activeTab === 'config' ? 'active-tab' : ''}`} 
            onClick={() => setActiveTab('config')}
            style={{ border: 'none', background: activeTab === 'config' ? 'var(--surface)' : 'transparent', color: activeTab === 'config' ? 'var(--primary)' : 'var(--text-muted)', fontWeight: '700', padding: '0.6rem 1.2rem' }}
          >
            <Layers size={16} /> <span className="no-mobile">{(lang === 'ar' ? 'إعدادات النظام' : lang === 'en' ? 'Configuration' : 'Configuration')}</span>
          </button>
        </div>
      </div>

      {/* ══ USERS MANAGEMENT ══════════════════════════════════════════ */}
      {activeTab === 'users' && (
        <>
          <div style={{ display: 'flex', justifyContent: (lang === 'ar' ? 'flex-start' : lang === 'en' ? 'flex-end' : 'flex-end'), marginBottom: '1.5rem', gap: '0.5rem' }}>
            <button className="btn-premium btn-premium-primary" onClick={() => setShowAddForm(!showAddForm)} style={{ gap: '0.5rem' }}>
              <UserPlus size={18} /> {showAddForm ? (lang === 'ar' ? 'إلغاء' : lang === 'en' ? 'Cancel' : 'Annuler') : (lang === 'ar' ? 'إضافة مستخدم' : lang === 'en' ? 'Add Agent' : 'Ajouter un Agent')}
            </button> 
            <button className="btn-premium btn-premium-secondary" onClick={exportCSV} style={{ gap: '0.4rem', display: 'flex', alignItems: 'center' }}>
              <Download size={16} /> {t.common.export || 'Export'}
            </button>
          </div>

          {showAddForm && (
            <form onSubmit={handleSubmit} className="stat-card" style={{ padding: '2rem', marginBottom: '2rem', border: '1px solid var(--primary)', animation: 'fadeIn 0.3s', textAlign: (lang === 'ar' ? 'right' : lang === 'en' ? 'left' : 'left') }}>
              <h4 style={{ marginBottom: '1.5rem', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
                <Shield size={20} color="var(--primary)" /> {(lang === 'ar' ? 'إنشاء حساب جديد' : lang === 'en' ? 'Create New Account' : 'Créer un nouveau compte')}
              </h4>
              <div className="workflow-form-grid" style={{ gap: '1.25rem' }}>
                <div className="form-group-p">
                  <label>{t.workflow.form.fullname}</label>
                  <input type="text" value={formData.fullname} onChange={e=>setFormData({...formData, fullname: e.target.value})} required />
                </div>
                <div className="form-group-p">
                  <label>{(lang === 'ar' ? 'البريد الإلكتروني' : lang === 'en' ? 'Email' : 'Email')}</label>
                  <input type="email" value={formData.email} onChange={e=>setFormData({...formData, email: e.target.value})} required />
                </div>
                <div className="form-group-p">
                  <label>{(lang === 'ar' ? 'كلمة المرور' : lang === 'en' ? 'Password' : 'Mot de passe')}</label>
                  <input type="password" value={formData.password} onChange={e=>setFormData({...formData, password: e.target.value})} required />
                </div>
                <div className="form-group-p">
                  <label>{(lang === 'ar' ? 'الدور' : lang === 'en' ? 'Role' : 'Rôle')}</label>
                  <select value={formData.role} onChange={e=>setFormData({...formData, role: e.target.value})}>
                    {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <div className="form-group-p">
                  <label>{t.workflow.form.dp}</label>
                  <select value={formData.dp} onChange={e=>setFormData({...formData, dp: e.target.value})}>
                    {localDps.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              </div>
              <button type="submit" className="btn-premium btn-premium-primary" style={{ marginTop: '1.5rem', width: '100%' }}>
                <Save size={18} /> {t.common.save}
              </button>
            </form>
          )}

          <div className="glass-panel" style={{ padding: '0', borderRadius: '1.25rem', overflow: 'hidden' }}>
            <div style={{ padding: '1.25rem 2rem', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
               <h4 style={{ margin: 0, fontWeight: '800' }}>{(lang === 'ar' ? 'قائمة المستخدمين' : lang === 'en' ? 'Users List' : 'Liste des Utilisateurs')}</h4>
               <div style={{ position: 'relative', width: '300px' }}>
                  <Search size={16} style={{ position: 'absolute', [(lang === 'ar' ? 'right' : lang === 'en' ? 'left' : 'left')]: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input type="text" placeholder={t.common.search} value={search} onChange={e=>setSearch(e.target.value)} style={{ width: '100%', padding: (lang === 'ar' ? '0.6rem 2.5rem 0.6rem 1rem' : lang === 'en' ? '0.6rem 1rem 0.6rem 2.5rem' : '0.6rem 1rem 0.6rem 2.5rem'), borderRadius: '0.75rem', background: 'var(--surface-alt)', border: '1px solid var(--glass-border)' }} />
               </div>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: (lang === 'ar' ? 'right' : lang === 'en' ? 'left' : 'left') }}>
                <thead style={{ background: 'var(--surface-alt)' }}>
                  <tr>
                    <th style={{ padding: '1.25rem 1rem' }}>{t.admin.table.agent}</th>
                    <th style={{ padding: '1.25rem 1rem' }}>{t.admin.table.role}</th>
                    <th style={{ padding: '1.25rem 1rem' }}>{t.admin.table.dp}</th>
                    <th style={{ padding: '1.25rem 1rem', textAlign: 'center' }}>{t.admin.table.status}</th>
                    <th style={{ padding: '1.25rem 1rem', textAlign: 'center' }}>{t.admin.table.actions}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map(user => (
                    <tr key={user.id} style={{ borderTop: '1px solid var(--glass-border)' }}>
                      <td style={{ padding: '1.25rem 1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
                           <div style={{ height: '36px', width: '36px', background: 'rgba(0,163,224,0.1)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', color: 'var(--primary)', fontSize: '0.75rem' }}>
                              {(user.fullname || user.nomPrenom || 'U')?.substring(0,2).toUpperCase()}
                           </div>
                           <div style={{ textAlign: (lang === 'ar' ? 'right' : lang === 'en' ? 'left' : 'left') }}>
                              <div style={{ fontWeight: '700', color: 'var(--text-main)' }}>{user.fullname || user.nomPrenom}</div>
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user.email}</div>
                           </div>
                        </div>
                      </td>
                      <td style={{ padding: '1.25rem 1rem' }}>
                        <span style={{ 
                          padding: '0.35rem 0.75rem', borderRadius: '2rem', fontSize: '0.75rem', fontWeight: '700',
                          background: user.role === 'ADMIN' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(14, 165, 233, 0.1)',
                          color: user.role === 'ADMIN' ? 'var(--tertiary)' : 'var(--primary)',
                          display: 'inline-flex', alignItems: 'center', gap: '0.3rem', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row')
                        }}>
                          <Shield size={12} /> {user.role}
                        </span>
                      </td>
                      <td style={{ padding: '1.25rem 1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
                           <MapPin size={14} color="var(--primary)" /> {user.dp || 'Casablanca-Anfa'}
                        </div>
                      </td>
                      <td style={{ padding: '1.25rem 1rem', textAlign: 'center' }}>
                        <span style={{ padding: '0.3rem 0.8rem', borderRadius: '0.5rem', background: 'rgba(34, 197, 94, 0.1)', color: 'var(--secondary)', fontSize: '0.7rem', fontWeight: '700' }}>
                           {(lang === 'ar' ? 'نشط' : lang === 'en' ? 'Active' : 'Actif')}
                        </span>
                      </td>
                      <td style={{ padding: '1.25rem 1rem', textAlign: 'center' }}>
                        <button 
                          style={{ padding: '0.5rem', color: '#ef4444', border: 'none', background: 'rgba(239, 68, 68, 0.05)', borderRadius: '0.5rem', cursor: 'pointer' }} 
                          onClick={() => onDeleteUser && onDeleteUser(user.id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ══ SYSTEM CONFIGURATION ═══════════════ */}
      {activeTab === 'config' && (
        <div className="dashboard-monitoring-grid" style={{ gap: '2rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', order: isRTL ? 2 : 1 }}>
             <div className="stat-card" onClick={() => setTargetConfig('DP')} style={{ padding: '1.5rem', cursor: 'pointer', border: targetConfig === 'DP' ? '2px solid var(--primary)' : '1px solid var(--glass-border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
                   <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
                      <MapPin size={20} color="var(--primary)" />
                      <div style={{ textAlign: (lang === 'ar' ? 'right' : lang === 'en' ? 'left' : 'left') }}>
                         <div style={{ fontWeight: '700' }}>{(lang === 'ar' ? 'المديريات الإقليمية' : lang === 'en' ? 'Provincial Directorates' : 'Directions Provinciales')}</div>
                         <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{localDps.length} options</div>
                      </div>
                   </div>
                   <ChevronRight size={18} style={{ transform: (lang === 'ar' ? 'rotate(180deg)' : 'none') }} />
                </div>
             </div>
             <div className="stat-card" onClick={() => setTargetConfig('FACTURIER')} style={{ padding: '1.5rem', cursor: 'pointer', border: targetConfig === 'FACTURIER' ? '2px solid var(--primary)' : '1px solid var(--glass-border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
                   <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
                      <CreditCard size={20} color="var(--primary)" />
                      <div style={{ textAlign: (lang === 'ar' ? 'right' : lang === 'en' ? 'left' : 'left') }}>
                         <div style={{ fontWeight: '700' }}>{(lang === 'ar' ? 'قائمة المفوترين' : lang === 'en' ? 'Billers List' : 'Liste des Facturiers')}</div>
                         <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{localFacturiers.length} partenaires</div>
                      </div>
                   </div>
                   <ChevronRight size={18} style={{ transform: (lang === 'ar' ? 'rotate(180deg)' : 'none') }} />
                </div>
             </div>
          </div>
          
          <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem', order: isRTL ? 1 : 2 }}>
             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
                <h4 style={{ margin: 0, fontWeight: '800' }}>{targetConfig === 'DP' ? ((lang === 'ar' ? 'المديريات الإقليمية' : lang === 'en' ? 'Provincial Directorates' : 'Directions Provinciales')) : ((lang === 'ar' ? 'قائمة المفوترين' : lang === 'en' ? 'Facturiers Partenaires' : 'Facturiers Partenaires'))}</h4>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                   <input 
                     type="text" 
                     placeholder={(lang === 'ar' ? 'إضافة...' : lang === 'en' ? 'Add...' : 'Ajouter...')}
                     value={newChoice}
                     onChange={e => setNewChoice(e.target.value)}
                     style={{ padding: '0.4rem 0.75rem', borderRadius: '0.5rem', border: '1px solid var(--glass-border)', fontSize: '0.85rem' }}
                   />
                   <button onClick={addChoice} style={{ padding: '0.4rem 0.8rem', borderRadius: '0.5rem', border: 'none', background: 'var(--primary)', color: 'white', cursor: 'pointer' }}>
                      <Plus size={16} />
                   </button>
                </div>
             </div>

              <div className="workflow-form-grid" style={{ gap: '0.75rem' }}>
                {(targetConfig === 'DP' ? localDps : localFacturiers).map(item => (
                   <div key={item} style={{ padding: '0.75rem 1rem', background: 'var(--surface-alt)', borderRadius: '0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid var(--glass-border)', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: '600' }}>{item}</span>
                      <button onClick={() => deleteChoice(item, targetConfig)} style={{ border: 'none', background: 'transparent', color: '#ef4444', cursor: 'pointer', padding: '0.2rem' }}>
                         <Trash2 size={14} />
                      </button>
                   </div>
                ))}
             </div>
          </div>
        </div>
      )}

      <style>{`
        .form-group-p { display: flex; flex-direction: column; gap: 0.4rem; }
        .form-group-p label { font-size: 0.75rem; font-weight: 700; color: var(--text-muted); }
        .form-group-p input, .form-group-p select { padding: 0.7rem; border-radius: 0.5rem; border: 1px solid var(--glass-border); background: var(--surface-alt); }
      `}</style>
    </div>
  );
};

export default UserManagement;
