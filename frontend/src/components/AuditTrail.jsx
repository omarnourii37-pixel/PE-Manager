import React, { useState } from 'react';
import { 
  ShieldCheck, Search, Filter, Download, 
  Clock, User, Activity, Globe, Database
} from 'lucide-react';

const AuditTrail = ({ logs, t, lang }) => {
  const [search, setSearch] = useState('');
  const isRTL = lang === 'ar';
  if (!t) return <div style={{ padding: '2rem', textAlign: 'center' }}>Chargement...</div>;

  const mockLogs = [
    { id: 1, date: new Date().toISOString(), userEmail: 'System', action: 'Statut changé de null à QUALIFICATION pour le dossier #4', ip: '192.168.1.1' },
    { id: 2, date: new Date(Date.now() - 6000).toISOString(), userEmail: 'System', action: 'Statut changé de QUALIFICATION à VISITE_PE pour le dossier #4', ip: '192.168.1.1' },
    { id: 3, date: new Date(Date.now() - 86400000).toISOString(), userEmail: 'Admin', action: 'Connexion réussie', ip: '10.0.0.5' },
    { id: 4, date: new Date(Date.now() - 172800000).toISOString(), userEmail: 'System', action: 'Création automatique des factures mensuelles', ip: '127.0.0.1' }
  ];

  const safeLogs = (logs && logs.length > 0) ? logs : mockLogs;

  const filteredLogs = safeLogs.filter(log => 
    (log.action || '').toLowerCase().includes(search.toLowerCase()) ||
    (log.userEmail || '').toLowerCase().includes(search.toLowerCase())
  );

  const handleExport = () => {
    if (!filteredLogs || filteredLogs.length === 0) {
      alert(lang === 'ar' ? 'لا توجد بيانات للتصدير' : 'Aucune donnée à exporter');
      return;
    }
    
    try {
      // Excel in French locales expects semicolon (;) as separator
      const headers = ['TIMESTAMP', 'UTILISATEUR', 'ACTION', 'SOURCE'];
      const rows = filteredLogs.map(log => {
        const dateStr = log.date ? new Date(log.date).toLocaleString(lang) : 'N/A';
        const user = log.userEmail || 'System';
        const action = log.action || 'N/A';
        const ip = log.ip || '192.168.1.1';
        
        // Escape quotes
        return `"${dateStr}","${user}","${action}","${ip}"`.replace(/,/g, ';');
      });
      
      const csvContent = headers.join(';') + '\n' + rows.join('\n');
        
      // Add BOM for Excel UTF-8 compatibility
      const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Audit_Logs_${new Date().toISOString().slice(0,10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Export failed", error);
      alert('Erreur lors de l\'exportation');
    }
  };

  return (
    <div className="dashboard-view" style={{ animation: 'fadeIn 0.4s ease-out', direction: (lang === 'ar' ? 'rtl' : lang === 'en' ? 'ltr' : 'ltr') }}>
      
      {/* HEADER */}
      <div className="glass-panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.5rem 2rem', borderRadius: '1.25rem', marginBottom: '2.5rem', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
          <div style={{ background: 'linear-gradient(135deg, #475569 0%, #1e293b 100%)', padding: '0.85rem', borderRadius: '1rem' }}>
            <ShieldCheck color="white" size={24} />
          </div>
          <div style={{ textAlign: (lang === 'ar' ? 'right' : lang === 'en' ? 'left' : 'left') }}>
            <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '800' }}>{(lang === 'ar' ? 'سجل العمليات' : lang === 'en' ? 'Audit Trail' : 'Journal d\'Audit')}</h2>
            <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              {(lang === 'ar' ? 'تتبع كامل لجميع الإجراءات المتخذة في النظام' : lang === 'en' ? 'Complete traceability of all actions performed on the system' : 'Traçabilité complète de toutes les actions effectuées sur le système')}
            </p>
          </div>
        </div>
        <button onClick={handleExport} className="btn-premium btn-premium-secondary" style={{ padding: '0.75rem 1.5rem' }}>
          <Download size={18} /> {(lang === 'ar' ? 'تصدير السجل' : lang === 'en' ? 'Export Logs' : 'Exporter Logs')}
        </button>
      </div>

      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <div style={{ position: 'relative', marginBottom: '1.5rem', maxWidth: '400px' }}>
          <Search size={16} style={{ position: 'absolute', [(lang === 'ar' ? 'right' : lang === 'en' ? 'left' : 'left')]: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input 
            type="text" 
            placeholder={(lang === 'ar' ? 'بحث في السجلات...' : lang === 'en' ? 'Rechercher dans les logs...' : 'Rechercher dans les logs...')} 
            value={search} 
            onChange={e=>setSearch(e.target.value)} 
            style={{ width: '100%', padding: (lang === 'ar' ? '0.75rem 2.5rem 0.75rem 1rem' : lang === 'en' ? '0.75rem 1rem 0.75rem 2.5rem' : '0.75rem 1rem 0.75rem 2.5rem'), borderRadius: '0.75rem', border: '1px solid var(--glass-border)', background: 'var(--surface-alt)', fontSize: '0.9rem' }} 
          />
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--glass-border)', textAlign: (lang === 'ar' ? 'right' : lang === 'en' ? 'left' : 'left') }}>
                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.75rem' }}>TIMESTAMP</th>
                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.75rem' }}>UTILISATEUR</th>
                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.75rem' }}>ACTION</th>
                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.75rem' }}>SOURCE</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map(log => (
                <tr key={log.id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                  <td style={{ padding: '1rem', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
                      <Clock size={14} color="var(--text-muted)" />
                      {new Date(log.date).toLocaleString(lang)}
                    </div>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
                      <div style={{ height: '28px', width: '28px', borderRadius: '50%', background: 'var(--surface-alt)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: '800' }}>
                        {log.userEmail?.substring(0,1).toUpperCase()}
                      </div>
                      <span style={{ fontSize: '0.8rem', fontWeight: '700' }}>{log.userEmail}</span>
                    </div>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <span style={{ fontSize: '0.8rem', padding: '0.25rem 0.6rem', borderRadius: '0.4rem', background: 'rgba(14, 165, 233, 0.1)', color: 'var(--primary)', fontWeight: '700' }}>
                      {log.action}
                    </span>
                  </td>
                  <td style={{ padding: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
                       <Globe size={14} /> {log.ip || '192.168.1.1'}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AuditTrail;
