import React, { useState } from 'react';
import { 
  CreditCard, Search, Download, Printer, CheckCircle, FileText, 
  BarChart4, Filter, Eye, TrendingUp, ArrowUpRight, ArrowDownLeft,
  Calendar, AlertCircle, RefreshCw, Layers, XCircle, Upload, History, FileCheck, Share2
} from 'lucide-react';
import * as XLSX from 'xlsx';

const ReconciliationCenter = ({ transactions, t, lang, triggerToast }) => {
  const [activeTab, setActiveTab] = useState('rapprochement'); // rapprochement, reporting, annulations, facturation
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');

  const isRTL = lang === 'ar';

  const [activeModal, setActiveModal] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);

  // Mock data for new features
  const [annulations, setAnnulations] = useState([
    { id: 'ANN-001', txId: 'TX-2026-005', pe: 'Ali Ouali', montant: 2300.00, motif: 'Erreur montant', statut: 'En attente', date: '2026-03-24' },
    { id: 'ANN-002', txId: 'TX-2026-012', pe: 'Siham Alaoui', montant: 450.00, motif: 'Double saisie', statut: 'Validée', date: '2026-03-23' }
  ]);

  const [factures, setFactures] = useState([
    { id: 'FACT-2026-03', pe: 'Mourad IT', periode: 'Mars 2026', montant: 12450.00, statut: 'Émise', echeance: '2026-04-05' },
    { id: 'FACT-2026-02', pe: 'Ali Ouali', periode: 'Février 2026', montant: 8900.00, statut: 'Payée', echeance: '2026-03-05' }
  ]);

  const [resiliations, setResiliations] = useState([
    { id: 'RES-001', pe: 'Ahmed Mansour', step: 'Matériel à récupérer', status: 'En cours', progress: 50 },
    { id: 'RES-002', pe: 'Hassan', step: 'Calcul Solde Final', status: 'En attente DAF', progress: 75 }
  ]);

  if (!t || !t.finances) return <div style={{ padding: '2rem', textAlign: 'center' }}>Chargement...</div>;
  
  

  const txList = transactions?.length > 0 ? transactions : [
    { id: 'TX-2026-001', dateTransaction: new Date().toISOString(), type: 'DEPOT', montant: 45000.00, facturier: '', pe: { nomPrenom: 'Ali Ouali' }, statut: 'RAPPROCHEE', modePaiement: 'VERSEMENT' },
    { id: 'TX-2026-002', dateTransaction: new Date().toISOString(), type: 'ENCAISSEMENT', montant: 850.40, facturier: 'LYDEC', pe: { nomPrenom: 'Mourad IT' }, statut: 'RAPPROCHEE', modePaiement: 'CARTE' },
    { id: 'TX-2026-003', dateTransaction: new Date(Date.now() - 86400000).toISOString(), type: 'DEPOT', montant: 12000.00, facturier: '', pe: { nomPrenom: 'Hassan' }, statut: 'EN_ATTENTE', modePaiement: 'ESPECES' },
    { id: 'TX-2026-005', dateTransaction: new Date(Date.now() - 259200000).toISOString(), type: 'ENCAISSEMENT', montant: 2300.00, facturier: 'REDAL', pe: { nomPrenom: 'Ahmed Mansour' }, statut: 'REJETEE', modePaiement: 'VIREMENT' },
  ];

  const filteredTx = txList.filter(tx => {
    const matchesSearch = (tx.pe?.nomPrenom || '').toLowerCase().includes(search.toLowerCase()) || (tx.id || '').toLowerCase().includes(search.toLowerCase());
    return matchesSearch;
  });

  const handleExport = () => {
    if (filteredTx.length === 0) {
      if (triggerToast) triggerToast("Attention", (lang === 'ar' ? 'لا توجد بيانات للتصدير' : 'Aucune donnée à exporter'), "URGENT");
      return;
    }

    try {
      const dataToExport = filteredTx.map(tx => ({
        Reference: tx.id, 
        Date: tx.dateTransaction ? new Date(tx.dateTransaction).toLocaleDateString() : 'N/A',
        PE: tx.pe?.nomPrenom || 'N/A', 
        Type: tx.type || 'N/A', 
        Montant: tx.montant || 0, 
        Statut: tx.statut || 'N/A'
      }));

      const ws = XLSX.utils.json_to_sheet(dataToExport);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Transactions");
      
      // Use writeFile which is robust for browsers
      XLSX.writeFile(wb, "Rapprochement_Khidmati.xlsx");
      
      if (triggerToast) triggerToast("Succès", (lang === 'ar' ? 'تم تصدير الملف بنجاح' : 'Fichier exporté avec succès'), "INFO");
    } catch (e) { 
      console.error("Export Error:", e);
      if (triggerToast) triggerToast("Erreur", (lang === 'ar' ? 'فشل تصدير الملف' : 'Échec de l\'exportation'), "URGENT");
    }
  };

  const handleOpenModal = (type, item = null) => {
    setSelectedItem(item);
    setActiveModal(type);
  };

  const handleCloseModal = () => {
    setActiveModal(null);
    setSelectedItem(null);
  };

  const handleDownloadFacture = (facture) => {
    if (triggerToast) triggerToast("Téléchargement", `Préparation de la facture ${facture.id}...`, "INFO");
    setTimeout(() => {
      const blob = new Blob([`Facture Khidmati\nID: ${facture.id}\nPE: ${facture.pe}\nPériode: ${facture.periode}\nMontant: ${facture.montant} MAD\nStatut: ${facture.statut}`], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${facture.id}.txt`;
      a.click();
    }, 1000);
  };

  const generateFactures = () => {
    if (triggerToast) triggerToast("Génération", "Analyse des transactions et création des factures...", "INFO");
    setTimeout(() => {
      const newFactId = `FACT-2026-0${factures.length + 2}`;
      setFactures([{ id: newFactId, pe: 'Nouveau PE', periode: 'Avril 2026', montant: 5000.00, statut: 'Émise', echeance: '2026-05-05' }, ...factures]);
      if (triggerToast) triggerToast("Succès", `Facture ${newFactId} générée avec succès !`, "INFO");
    }, 1500);
  };

  return (
    <div className="dashboard-view" style={{ animation: 'fadeIn 0.4s ease-out', direction: (lang === 'ar' ? 'rtl' : lang === 'en' ? 'ltr' : 'ltr') }}>
      
      {/* ══ HEADER ══════════════════════════════════════════ */}
      <div className="glass-panel reconciliation-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 2rem', borderRadius: '1.25rem', marginBottom: '1.5rem', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
          <div style={{ background: 'linear-gradient(135deg, var(--primary) 0%, #0ea5e9 100%)', padding: '0.75rem', borderRadius: '1rem' }}>
            <CreditCard color="white" size={20} />
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: '800' }}>{t.finances.title}</h2>
            <p className="no-mobile" style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t.finances.subtitle}</p>
          </div>
        </div>
        
        {/* Navigation Tabs */}
        <div className="reconciliation-tabs" style={{ display: 'flex', gap: '0.4rem', background: 'var(--surface-alt)', padding: '0.3rem', borderRadius: '0.85rem' }}>
          {[
            { id: 'rapprochement', icon: <CheckCircle size={14}/>, label: t.finances.tabs.recon },
            { id: 'annulations', icon: <XCircle size={14}/>, label: (lang === 'ar' ? 'الإلغاءات' : lang === 'en' ? 'Cancellations' : 'Annulations') },
            { id: 'facturation', icon: <FileCheck size={14}/>, label: (lang === 'ar' ? 'الفواتير' : lang === 'en' ? 'Billing' : 'Facturation') },
            { id: 'résiliation', icon: <Layers size={14}/>, label: (lang === 'ar' ? 'الإغلاق' : lang === 'en' ? 'Termination' : 'Résiliation') },
            { id: 'reporting', icon: <BarChart4 size={14}/>, label: t.finances.tabs.report }
          ].map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} 
              className={`btn-premium ${activeTab === tab.id ? 'btn-premium-primary' : 'btn-premium-secondary'}`}
              style={{ padding: '0.35rem 0.7rem', fontSize: '0.75rem', border: 'none' }}>
              {tab.icon} <span className="no-mobile">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ══ MAIN CONTENT ══════════════════════════════════════════ */}
      <div className="glass-panel" style={{ padding: '1.25rem', borderRadius: '1.25rem', minHeight: '400px' }}>
        
        {activeTab === 'rapprochement' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
              <div style={{ position: 'relative', width: '300px' }}>
                <Search size={16} style={{ position: 'absolute', [(lang === 'ar' ? 'right' : lang === 'en' ? 'left' : 'left')]: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input type="text" placeholder={t.common.search} value={search} onChange={e=>setSearch(e.target.value)} style={{ width: '100%', padding: (lang === 'ar' ? '0.6rem 2.5rem 0.6rem 1rem' : lang === 'en' ? '0.6rem 1rem 0.6rem 2.5rem' : '0.6rem 1rem 0.6rem 2.5rem'), borderRadius: '0.75rem', border: '1px solid var(--glass-border)', background: 'var(--surface-alt)' }} />
              </div>
              <button onClick={handleExport} className="btn-premium btn-premium-secondary"><Download size={16}/> {t.common.export}</button>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--glass-border)', textAlign: (lang === 'ar' ? 'right' : lang === 'en' ? 'left' : 'left') }}>
                  <th style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.75rem' }}>REF</th>
                  <th style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.75rem' }}>PE</th>
                  <th style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.75rem' }}>MONTANT</th>
                  <th style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.75rem' }}>STATUT</th>
                </tr>
              </thead>
              <tbody>
                {filteredTx.map(tx => (
                  <tr key={tx.id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                    <td style={{ padding: '0.75rem 1rem', fontSize: '0.8rem', fontWeight: '700' }}>{tx.id}</td>
                    <td style={{ padding: '0.75rem 1rem', fontSize: '0.8rem' }}>{tx.pe?.nomPrenom}</td>
                    <td style={{ padding: '0.75rem 1rem', fontSize: '0.8rem', fontWeight: '800' }}>{tx.montant.toLocaleString()} MAD</td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <span style={{ padding: '0.3rem 0.6rem', borderRadius: '0.5rem', fontSize: '0.7rem', fontWeight: '700', background: tx.statut === 'RAPPROCHEE' ? 'rgba(34,197,94,0.1)' : 'rgba(245,158,11,0.1)', color: tx.statut === 'RAPPROCHEE' ? '#22c55e' : '#f59e0b' }}>{tx.statut}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        {activeTab === 'annulations' && (
          <div style={{ animation: 'fadeIn 0.3s ease' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800' }}>{(lang === 'ar' ? 'طلبات الإلغاء' : lang === 'en' ? 'Cancellation Requests' : 'Demandes d\'Annulation')}</h3>
              <button onClick={() => handleOpenModal('new_annulation')} className="btn-premium btn-premium-primary"><Plus size={16} /> {(lang === 'ar' ? 'طلب جديد' : lang === 'en' ? 'New Request' : 'Nouvelle Demande')}</button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem' }}>
              {annulations.map(ann => (
                <div key={ann.id} className="glass-panel" style={{ padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--surface-alt)', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
                  <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
                    <div style={{ background: 'rgba(239, 68, 68, 0.1)', padding: '0.6rem', borderRadius: '0.75rem' }}>
                       <History size={20} color="#ef4444" />
                    </div>
                    <div style={{ textAlign: (lang === 'ar' ? 'right' : lang === 'en' ? 'left' : 'left') }}>
                      <div style={{ fontWeight: '800', fontSize: '0.9rem' }}>{ann.pe} - {ann.montant} MAD</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ID TX: {ann.txId} | Motif: {ann.motif}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: '700', color: ann.statut === 'Validée' ? '#22c55e' : '#f59e0b' }}>{ann.statut}</span>
                    <button onClick={() => handleOpenModal('annulation_detail', ann)} className="btn-premium btn-premium-secondary" style={{ padding: '0.4rem' }} title="Détails"><Eye size={14} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'résiliation' && (
          <div style={{ animation: 'fadeIn 0.3s ease' }}>
             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800' }}>{(lang === 'ar' ? 'إدارة الإغلاق' : lang === 'en' ? 'Termination & Closure' : 'Résiliation & Clôture')}</h3>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{(lang === 'ar' ? 'تتبع عمليات استعادة المعدات والتسوية النهائية' : lang === 'en' ? 'Material recovery and final settlement tracking' : 'Suivi de la récupération matériel et solde tout compte')}</div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem' }}>
              {resiliations.map(res => (
                <div key={res.id} className="glass-panel" style={{ padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--surface-alt)', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
                  <div style={{ flex: 1, textAlign: (lang === 'ar' ? 'right' : lang === 'en' ? 'left' : 'left') }}>
                    <div style={{ fontWeight: '800', fontSize: '0.9rem', marginBottom: '0.2rem' }}>{res.pe} <span style={{ color: 'var(--text-muted)', fontWeight: '400', fontSize: '0.7rem' }}>({res.id})</span></div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.75rem', color: 'var(--primary)', fontWeight: '700', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
                       <Layers size={14} /> {res.step}
                    </div>
                  </div>
                  <div style={{ width: '150px', margin: '0 1.5rem' }}>
                    <div style={{ height: '4px', background: 'rgba(0,0,0,0.05)', borderRadius: '2px', overflow: 'hidden', marginBottom: '0.35rem' }}>
                       <div style={{ height: '100%', width: `${res.progress}%`, background: 'var(--primary)', borderRadius: '2px' }}></div>
                    </div>
                    <div style={{ fontSize: '0.6rem', fontWeight: '800', color: 'var(--text-muted)', textAlign: 'center' }}>{res.progress}%</div>
                  </div>
                  <button onClick={() => handleOpenModal('gerer_resiliation', res)} className="btn-premium btn-premium-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.75rem' }}>{(lang === 'ar' ? 'إدارة' : lang === 'en' ? 'Manage' : 'Gérer')}</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'facturation' && (
          <div style={{ animation: 'fadeIn 0.3s ease' }}>
             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800' }}>{(lang === 'ar' ? 'إدارة الفواتير' : lang === 'en' ? 'Billing Management' : 'Gestion de la Facturation')}</h3>
              <button onClick={generateFactures} className="btn-premium btn-premium-primary"><RefreshCw size={16} /> {(lang === 'ar' ? 'توليد الفواتير' : lang === 'en' ? 'Generate Invoices' : 'Générer Factures')}</button>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--glass-border)', textAlign: (lang === 'ar' ? 'right' : lang === 'en' ? 'left' : 'left') }}>
                    <th style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.75rem' }}>FACTURE</th>
                    <th style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.75rem' }}>PÉRIODE</th>
                    <th style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.75rem' }}>MONTANT</th>
                    <th style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.75rem' }}>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {factures.map(f => (
                    <tr key={f.id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                      <td style={{ padding: '1rem', fontSize: '0.8rem', fontWeight: '700' }}>{f.id}</td>
                      <td style={{ padding: '1rem', fontSize: '0.8rem' }}>{f.periode}</td>
                      <td style={{ padding: '1rem', fontSize: '0.8rem', fontWeight: '800' }}>{f.montant.toLocaleString()} MAD</td>
                      <td style={{ padding: '1rem' }}>
                         <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button onClick={() => handleDownloadFacture(f)} className="btn-premium btn-premium-secondary" style={{ padding: '0.4rem' }} title="Télécharger"><Download size={14} /></button>
                            <button onClick={() => handleOpenModal('share_facture', f)} className="btn-premium btn-premium-secondary" style={{ padding: '0.4rem' }} title="Partager"><Share2 size={14} /></button>
                         </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'reporting' && (
           <div style={{ padding: '2rem', textAlign: 'center' }}>
              <BarChart4 size={48} color="var(--primary)" style={{ marginBottom: '1rem', opacity: 0.5 }} />
              <h3 style={{ fontWeight: '800' }}>{(lang === 'ar' ? 'تقارير الأداء' : lang === 'en' ? 'Reporting & Analytics' : 'Reporting & Analytics')}</h3>
              <p style={{ color: 'var(--text-muted)' }}>{(lang === 'ar' ? 'تصدير البيانات والتحليلات المتقدمة.' : lang === 'en' ? 'Export data and analyze performance.' : 'Exportez vos données et analysez vos performances.')}</p>
              <button onClick={handleExport} className="btn-premium btn-premium-primary" style={{ marginTop: '1rem' }}>
                <Download size={18} /> {(lang === 'ar' ? 'تحميل التقرير الكامل' : lang === 'en' ? 'Download Full Report' : 'Télécharger Rapport Complet')}
              </button>
           </div>
        )}

      </div>

      {/* ══ MODALS ══════════════════════════════════════════ */}
      {activeModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(4px)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'fadeIn 0.2s ease', direction: isRTL ? 'rtl' : 'ltr' }}>
          <div className="glass-panel" style={{ background: 'var(--surface)', padding: '2rem', borderRadius: '1.25rem', width: '90%', maxWidth: '500px', position: 'relative' }}>
            <button onClick={handleCloseModal} style={{ position: 'absolute', top: '1.25rem', [isRTL ? 'left' : 'right']: '1.25rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><XCircle size={24} /></button>
            
            {activeModal === 'annulation_detail' && selectedItem && (
              <div>
                <h3 style={{ margin: '0 0 1.5rem 0', fontWeight: '800' }}>{isRTL ? 'تفاصيل الإلغاء' : 'Détails d\'Annulation'}</h3>
                <div style={{ display: 'grid', gap: '1rem', fontSize: '0.9rem', background: 'var(--surface-alt)', padding: '1.5rem', borderRadius: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>ID Transaction:</span> <strong>{selectedItem.txId}</strong></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Point d'Encaissement:</span> <strong>{selectedItem.pe}</strong></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Montant:</span> <strong style={{ color: '#ef4444' }}>{selectedItem.montant} MAD</strong></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Motif:</span> <strong>{selectedItem.motif}</strong></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Statut:</span> <strong style={{ color: selectedItem.statut === 'Validée' ? '#22c55e' : '#f59e0b' }}>{selectedItem.statut}</strong></div>
                </div>
                <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                   {selectedItem.statut !== 'Validée' && <button onClick={() => {
                     setAnnulations(prev => prev.map(a => a.id === selectedItem.id ? { ...a, statut: 'Validée' } : a));
                     if(triggerToast) triggerToast("Succès", isRTL ? "تمت المصادقة" : "Demande validée avec succès", "INFO");
                     handleCloseModal();
                   }} className="btn-premium btn-premium-primary">{isRTL ? 'تأكيد' : 'Valider la demande'}</button>}
                   <button onClick={handleCloseModal} className="btn-premium btn-premium-secondary">{isRTL ? 'إغلاق' : 'Fermer'}</button>
                </div>
              </div>
            )}

            {activeModal === 'new_annulation' && (
              <div>
                <h3 style={{ margin: '0 0 1.5rem 0', fontWeight: '800' }}>{isRTL ? 'طلب إلغاء جديد' : 'Nouvelle Demande d\'Annulation'}</h3>
                <div style={{ display: 'grid', gap: '1rem' }}>
                   <input type="text" id="newAnnTx" placeholder="ID Transaction (ex: TX-2026-015)" style={{ padding: '0.8rem', borderRadius: '0.5rem', border: '1px solid var(--glass-border)', background: 'var(--surface-alt)' }} />
                   <input type="number" id="newAnnMontant" placeholder="Montant (MAD)" style={{ padding: '0.8rem', borderRadius: '0.5rem', border: '1px solid var(--glass-border)', background: 'var(--surface-alt)' }} />
                   <textarea id="newAnnMotif" placeholder={isRTL ? 'سبب الإلغاء' : 'Motif de l\'annulation'} style={{ padding: '0.8rem', borderRadius: '0.5rem', border: '1px solid var(--glass-border)', background: 'var(--surface-alt)', minHeight: '100px', resize: 'vertical' }}></textarea>
                </div>
                <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                   <button onClick={() => {
                     const tx = document.getElementById('newAnnTx').value;
                     const montant = document.getElementById('newAnnMontant').value;
                     const motif = document.getElementById('newAnnMotif').value;
                     if(tx && montant) {
                       setAnnulations([{ id: `ANN-00${annulations.length+1}`, txId: tx, pe: 'Nouveau PE', montant: parseFloat(montant), motif: motif, statut: 'En attente', date: new Date().toISOString() }, ...annulations]);
                       if(triggerToast) triggerToast("Succès", isRTL ? "تم إرسال الطلب" : "Demande soumise avec succès", "INFO");
                       handleCloseModal();
                     }
                   }} className="btn-premium btn-premium-primary">{isRTL ? 'إرسال' : 'Soumettre'}</button>
                </div>
              </div>
            )}

            {activeModal === 'gerer_resiliation' && selectedItem && (
               <div>
                <h3 style={{ margin: '0 0 1.5rem 0', fontWeight: '800' }}>{isRTL ? 'إدارة الإغلاق:' : 'Gérer Résiliation:'} {selectedItem.pe}</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                   <div style={{ padding: '1rem', background: 'var(--surface-alt)', borderRadius: '0.75rem', border: '1px solid var(--glass-border)' }}>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>{isRTL ? 'المرحلة الحالية' : 'Étape actuelle'}</div>
                      <div style={{ fontWeight: '700', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Layers size={16} /> {selectedItem.step}
                      </div>
                   </div>
                   <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      <label style={{ fontSize: '0.85rem', fontWeight: '700' }}>{isRTL ? 'الإجراء المطلوب' : 'Action requise'}</label>
                      <select id="resActionSelect" style={{ padding: '0.8rem', borderRadius: '0.5rem', border: '1px solid var(--glass-border)', background: 'var(--surface)', cursor: 'pointer' }}>
                        <option value="avancer">{isRTL ? 'انتقال للمرحلة التالية' : 'Faire avancer à l\'étape suivante'}</option>
                        <option value="cloturer">{isRTL ? 'إغلاق نهائي' : 'Clôturer définitivement'}</option>
                      </select>
                   </div>
                </div>
                <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                   <button onClick={() => {
                     const action = document.getElementById('resActionSelect').value;
                     setResiliations(prev => prev.map(r => r.id === selectedItem.id ? { 
                        ...r, 
                        progress: action === 'cloturer' ? 100 : Math.min(100, r.progress + 25),
                        step: action === 'cloturer' ? 'Terminé' : 'Étape suivante',
                        status: action === 'cloturer' ? 'Clôturé' : 'En cours'
                     } : r));
                     if(triggerToast) triggerToast("Succès", isRTL ? "تم تحديث الملف" : "Dossier de résiliation mis à jour", "INFO");
                     handleCloseModal();
                   }} className="btn-premium btn-premium-primary">{isRTL ? 'حفظ' : 'Valider'}</button>
                </div>
               </div>
            )}

            {activeModal === 'share_facture' && selectedItem && (
              <div>
                <h3 style={{ margin: '0 0 1.5rem 0', fontWeight: '800' }}>{isRTL ? 'مشاركة الفاتورة' : 'Partager la Facture'}</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>{isRTL ? 'إرسال الفاتورة' : 'Envoyer la facture'} <strong>{selectedItem.id}</strong> ({selectedItem.montant} MAD) {isRTL ? 'عبر البريد' : 'par email'}.</p>
                <div style={{ display: 'grid', gap: '1rem' }}>
                   <input type="email" id="shareEmail" placeholder={isRTL ? 'البريد الإلكتروني' : 'Adresse email du destinataire'} defaultValue="contact@pe.com" style={{ padding: '0.8rem', borderRadius: '0.5rem', border: '1px solid var(--glass-border)', background: 'var(--surface-alt)' }} />
                   <textarea placeholder={isRTL ? 'رسالة اختيارية' : 'Message optionnel'} style={{ padding: '0.8rem', borderRadius: '0.5rem', border: '1px solid var(--glass-border)', background: 'var(--surface-alt)', minHeight: '80px', resize: 'vertical' }}></textarea>
                </div>
                <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                   <button onClick={() => {
                     if(triggerToast) triggerToast("Envoyé", `Facture envoyée à ${document.getElementById('shareEmail').value}`, "INFO");
                     handleCloseModal();
                   }} className="btn-premium btn-premium-primary">{isRTL ? 'إرسال' : 'Envoyer'}</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// Helper for missing icon in some contexts
const Plus = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
);

export default ReconciliationCenter;
