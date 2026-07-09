import React, { useState, useMemo } from 'react';
import { 
  X, Bell, AlertTriangle, ShieldCheck, CreditCard, 
  ChevronRight, Info, Search, Trash2, 
  Settings, Filter, CheckCircle, Clock,
  MoreVertical, Eye
} from 'lucide-react';

const NotificationTray = ({ isOpen, onClose, notifications = [], onRead, onDelete, t, lang }) => {
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [settings, setSettings] = useState({
    showUrgent: true,
    showFinance: true,
    showSecurity: true,
    showInfo: true
  });

  const isRTL = lang === 'ar';

  const getIcon = (type) => {
    switch(type) {
      case 'URGENT': return <AlertTriangle size={18} color="#ef4444" />;
      case 'SECURITY': return <ShieldCheck size={18} color="#8b5cf6" />;
      case 'FINANCE': return <CreditCard size={18} color="#f59e0b" />;
      default: return <Info size={18} color="var(--primary)" />;
    }
  };

  const getTimeAgo = (dateStr) => {
    const diff = Math.floor((Date.now() - new Date(dateStr)) / 60000);
    if (diff < 1) return (lang === 'ar' ? 'الآن' : lang === 'en' ? 'Just now' : 'À l\'instant');
    if (diff < 60) return `${diff} min`;
    if (diff < 1440) return `${Math.floor(diff / 60)}h`;
    return `${Math.floor(diff / 1440)}j`;
  };

  const isToday = (timestamp) => {
    const today = new Date();
    const date = new Date(timestamp);
    return date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear();
  };

  const isYesterday = (timestamp) => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const date = new Date(timestamp);
    return date.getDate() === yesterday.getDate() &&
      date.getMonth() === yesterday.getMonth() &&
      date.getFullYear() === yesterday.getFullYear();
  };

  const filteredNotifications = useMemo(() => {
    return notifications.filter(n => {
      const matchesSearch = (n.title?.toLowerCase() || '').includes(search.toLowerCase()) || 
                           (n.message?.toLowerCase() || '').includes(search.toLowerCase());
      const matchesType = (filter === 'ALL') || 
                         (filter === 'URGENT' && n.type === 'URGENT') ||
                         (filter === 'FINANCE' && n.type === 'FINANCE');
      
      const allowedBySettings = (n.type === 'URGENT' && settings.showUrgent) ||
                               (n.type === 'FINANCE' && settings.showFinance) ||
                               (n.type === 'SECURITY' && settings.showSecurity) ||
                               (n.type === 'INFO' && settings.showInfo) ||
                               (!['URGENT', 'FINANCE', 'SECURITY', 'INFO'].includes(n.type));

      return matchesSearch && matchesType && allowedBySettings;
    });
  }, [notifications, search, filter, settings]);

  const groupedNotifications = useMemo(() => {
    const groups = {
      today: [],
      yesterday: [],
      older: []
    };
    filteredNotifications.forEach(n => {
      if (isToday(n.timestamp)) groups.today.push(n);
      else if (isYesterday(n.timestamp)) groups.yesterday.push(n);
      else groups.older.push(n);
    });
    return groups;
  }, [filteredNotifications]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  // Hook compliance: early return after all hooks
  if (!isOpen) return null;

  return (
    <>
      <div className="tray-overlay" onClick={onClose} />
      
      <div className={`notification-tray no-print ${(lang === 'ar' ? 'rtl' : lang === 'en' ? '' : '')}`} dir={(lang === 'ar' ? 'rtl' : lang === 'en' ? 'ltr' : 'ltr')}>
        {/* Header */}
        <div className="tray-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ background: 'rgba(0,163,224,0.1)', padding: '0.6rem', borderRadius: '0.75rem' }}>
               <Bell size={20} color="var(--primary)" />
            </div>
            <div>
               <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800' }}>
                 {t.notifications?.title || 'Notifications'}
               </h3>
               <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: '600' }}>
                 {unreadCount > 0 ? `${unreadCount} ${(lang === 'ar' ? 'غير مقروءة' : lang === 'en' ? 'unread' : 'non lus')}` : ((lang === 'ar' ? 'الكل مقروء' : lang === 'en' ? 'All read' : 'Tout est lu'))}
               </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="tray-action-btn" onClick={() => setShowSettings(!showSettings)}>
              <Settings size={18} />
            </button>
            <button className="tray-action-btn close" onClick={onClose}>
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div className="tray-settings-panel">
            <h4 style={{ fontSize: '0.8rem', marginBottom: '1rem', fontWeight: '700' }}>{(lang === 'ar' ? 'إظهار الأنواع:' : lang === 'en' ? 'Show types:' : 'Afficher les types :')}</h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              {Object.keys(settings).map(key => (
                <label key={key} className="settings-toggle">
                  <input type="checkbox" checked={settings[key]} onChange={() => setSettings({...settings, [key]: !settings[key]})} />
                  <span>{key === 'showUrgent' ? ((lang === 'ar' ? 'عاجل' : lang === 'en' ? 'Urgent' : 'Urgent')) : key === 'showFinance' ? ((lang === 'ar' ? 'مالية' : lang === 'en' ? 'Finance' : 'Finance')) : key === 'showSecurity' ? ((lang === 'ar' ? 'أمان' : lang === 'en' ? 'Security' : 'Sécurité')) : ((lang === 'ar' ? 'معلومات' : lang === 'en' ? 'Infos' : 'Infos'))}</span>
                </label>
              ))}
            </div>
            <button className="btn-close-settings" onClick={() => setShowSettings(false)}>{(lang === 'ar' ? 'إغلاق' : lang === 'en' ? 'Close' : 'Fermer')}</button>
          </div>
        )}

        {/* Search & Global Filter */}
        <div className="tray-controls">
          <div className="tray-search-bar">
            <Search size={14} color="var(--text-muted)" />
            <input type="text" placeholder={t.common.search} value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="tray-filter-tabs">
            <button className={`filter-tab ${filter === 'ALL' ? 'active' : ''}`} onClick={() => setFilter('ALL')}>{t.notifications?.all}</button>
            <button className={`filter-tab ${filter === 'URGENT' ? 'active' : ''}`} onClick={() => setFilter('URGENT')}>{t.notifications?.urgent}</button>
            <button className={`filter-tab ${filter === 'FINANCE' ? 'active' : ''}`} onClick={() => setFilter('FINANCE')}>{t.notifications?.finance}</button>
          </div>
        </div>

        {/* Notifications Content */}
        <div className="tray-scroll-area">
          {filteredNotifications.length === 0 ? (
            <div className="empty-state">
              <div className="empty-circle">
                <CheckCircle size={40} color="#22c55e" />
              </div>
              <h4>{t.notifications?.empty}</h4>
              <p>{t.notifications?.empty_sub}</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {Object.entries(groupedNotifications).map(([key, list]) => {
                if (!list || list.length === 0) return null;
                return (
                  <div key={key} className="notif-group">
                    <div className="group-label" style={{ fontWeight: '800', textTransform: 'uppercase', fontSize: '0.75rem', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>
                      {key === 'today' ? ((lang === 'ar' ? 'اليوم' : lang === 'en' ? 'Today' : 'Aujourd\'hui')) : key === 'yesterday' ? ((lang === 'ar' ? 'أمس' : lang === 'en' ? 'Yesterday' : 'Hier')) : ((lang === 'ar' ? 'قديم' : lang === 'en' ? 'Older' : 'Plus ancien'))}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      {list.map(n => (
                        <div key={n.id} className={`notif-item ${!n.isRead ? 'unread' : ''} ${n.type?.toLowerCase()}`} style={{ position: 'relative', background: 'var(--surface)', padding: '1rem', borderRadius: '1rem', border: '1px solid var(--glass-border)', display: 'flex', gap: '1rem' }}>
                          {!n.isRead && <div className="notif-indicator" style={{ position: 'absolute', [lang === 'ar' ? 'right' : 'left']: 0, top: '20%', bottom: '20%', width: '3px', background: 'var(--primary)' }}></div>}
                          <div className="notif-icon-box" style={{ width: '36px', height: '36px', borderRadius: '0.75rem', background: 'var(--surface-alt)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            {getIcon(n.type)}
                          </div>
                          <div className="notif-content" style={{ flex: 1 }}>
                            <div className="notif-meta" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                              <span className="notif-type-label" style={{ fontSize: '0.65rem', fontWeight: '800', color: 'var(--primary)' }}>{n.type}</span>
                              <span className="notif-time-ago" style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                                <Clock size={10} /> {getTimeAgo(n.timestamp)}
                              </span>
                            </div>
                            <h5 className="notif-title" style={{ margin: '0 0 0.15rem 0', fontSize: '0.9rem', fontWeight: '800', color: 'var(--text-main)' }}>{n.title}</h5>
                            <p className="notif-msg" style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{n.message}</p>
                            
                            <div className="notif-actions" style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
                               {!n.isRead && (
                                 <button onClick={() => onRead && onRead(n.id)} style={{ padding: '0.3rem 0.6rem', borderRadius: '0.5rem', border: '1px solid var(--glass-border)', background: 'var(--surface-alt)', fontSize: '0.7rem', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#22c55e' }}>
                                   <CheckCircle size={14} /> {(lang === 'ar' ? 'تم' : lang === 'en' ? 'Read' : 'Lu')}
                                 </button>
                               )}
                               <button onClick={() => onDelete && onDelete(n.id)} style={{ padding: '0.3rem 0.6rem', borderRadius: '0.5rem', border: '1px solid var(--glass-border)', background: 'var(--surface-alt)', fontSize: '0.7rem', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#ef4444' }}>
                                 <Trash2 size={14} />
                               </button>
                               {n.actionLabel && (
                                 <button style={{ padding: '0.3rem 0.6rem', borderRadius: '0.5rem', border: '1px solid var(--glass-border)', background: 'var(--surface-alt)', fontSize: '0.7rem', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                   {n.actionLabel} {isRTL ? <ChevronRight size={12} style={{transform: 'rotate(180deg)'}} /> : <ChevronRight size={12} />}
                                 </button>
                               )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        {notifications.length > 0 && (
          <div className="tray-footer">
            <button className="footer-btn primary" onClick={() => onRead('ALL')}>
              <CheckCircle size={16} /> {t.notifications?.mark_all}
            </button>
            <button className="footer-btn secondary" onClick={() => onDelete('ALL')}>
               {(lang === 'ar' ? 'حذف الكل' : lang === 'en' ? 'Clear all' : 'Vider tout')}
            </button>
          </div>
        )}
      </div>

      <style>{`
        .tray-overlay {
          position: fixed; top: 0; left: 0; width: 100%; height: 100%;
          background: rgba(15, 23, 42, 0.4); backdrop-filter: blur(4px);
          z-index: 2000; animation: fadeIn 0.3s ease;
        }
        .notification-tray {
          position: fixed; top: 0; right: 0; width: 415px; height: 100vh;
          background: var(--surface); border-left: 1px solid var(--glass-border);
          box-shadow: -15px 0 50px rgba(0,0,0,0.15); z-index: 2001;
          display: flex; flex-direction: column; transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
          animation: slideInRight 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .notification-tray.rtl {
          right: auto; left: 0; border-left: none; border-right: 1px solid var(--glass-border);
          box-shadow: 15px 0 50px rgba(0,0,0,0.15); animation: slideInLeft 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .tray-header { padding: 1.5rem; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--glass-border); }
        .tray-action-btn { width: 34px; height: 34px; border-radius: 0.75rem; border: 1px solid var(--glass-border); background: var(--surface-alt); color: var(--text-muted); cursor: pointer; display: flex; align-items: center; justify-content: center; }
        .tray-action-btn:hover { background: var(--surface); color: var(--primary); border-color: var(--primary); }
        .tray-action-btn.close:hover { background: #ef4444; color: white; border-color: #ef4444; }

        .tray-controls { padding: 1rem 1.5rem; background: var(--surface-light); border-bottom: 1px solid var(--glass-border); }
        .tray-search-bar { display: flex; align-items: center; gap: 0.75rem; background: var(--surface); padding: 0.6rem 1rem; border-radius: 0.75rem; border: 1px solid var(--glass-border); margin-bottom: 1rem; }
        .tray-search-bar input { flex: 1; border: none; background: transparent; font-size: 0.85rem; color: var(--text-main); outline: none; }
        .tray-filter-tabs { display: flex; gap: 0.5rem; }
        .filter-tab { flex: 1; padding: 0.45rem; border-radius: 0.6rem; border: none; background: transparent; font-size: 0.75rem; font-weight: 700; color: var(--text-muted); cursor: pointer; }
        .filter-tab.active { background: var(--surface); color: var(--primary); box-shadow: 0 2px 8px rgba(0,0,0,0.05); }

        .tray-scroll-area { 
          flex: 1; 
          overflow-y: auto; 
          padding: 1.25rem; 
          display: flex; 
          flex-direction: column; 
          gap: 1rem;
          scrollbar-width: thin;
          scrollbar-color: var(--primary) transparent;
        }
        .tray-scroll-area::-webkit-scrollbar { width: 6px; }
        .tray-scroll-area::-webkit-scrollbar-track { background: transparent; }
        .tray-scroll-area::-webkit-scrollbar-thumb { 
          background: rgba(14, 165, 233, 0.3); 
          border-radius: 10px; 
          border: 1px solid transparent;
        }
        .tray-scroll-area::-webkit-scrollbar-thumb:hover { 
          background: var(--primary); 
        }

        .notif-group { display: flex; flex-direction: column; gap: 0.75rem; }
        .group-label { font-size: 0.7rem; font-weight: 800; text-transform: uppercase; color: var(--text-muted); margin-bottom: 0.25rem; }
        .notif-item { position: relative; background: var(--surface); padding: 1rem; border-radius: 1.1rem; border: 1px solid var(--glass-border); display: flex; gap: 1rem; transition: all 0.2s; }
        .notif-item:hover { border-color: var(--primary); transform: translateY(-2px); }
        .notif-item.unread { background: rgba(14, 165, 233, 0.03); border-color: rgba(14, 165, 233, 0.2); }
        .notif-indicator { position: absolute; left: 0; top: 20%; bottom: 20%; width: 3px; background: var(--primary); opacity: 0; }
        .notif-item.unread .notif-indicator { opacity: 1; }
        .rtl .notif-indicator { left: auto; right: 0; }

        .notif-icon-box { width: 36px; height: 36px; border-radius: 0.85rem; background: var(--surface-alt); display: flex; align-items: center; justify-content: center; }
        .notif-content { flex: 1; min-width: 0; }
        .notif-meta { display: flex; justify-content: space-between; margin-bottom: 0.25rem; }
        .notif-type-label { font-size: 0.65rem; font-weight: 800; color: var(--primary); }
        .notif-time-ago { font-size: 0.65rem; color: var(--text-muted); display: flex; align-items: center; gap: 0.2rem; }
        .notif-title { margin: 0 0 0.15rem 0; font-size: 0.9rem; font-weight: 800; color: var(--text-main); }
        .notif-msg { margin: 0; font-size: 0.85rem; color: var(--text-muted); line-height: 1.5; white-space: pre-wrap; word-break: break-word; }

        .notif-actions { display: flex; gap: 0.5rem; margin-top: 0.75rem; }
        .notif-btn { padding: 0.3rem 0.6rem; border-radius: 0.5rem; border: 1px solid var(--glass-border); background: var(--surface-alt); font-size: 0.7rem; font-weight: 700; cursor: pointer; display: flex; align-items: center; gap: 0.3rem; }
        .notif-btn.read { color: #22c55e; }
        .notif-btn.delete { color: #ef4444; }

        .tray-footer { padding: 1.25rem; border-top: 1px solid var(--glass-border); display: flex; gap: 0.75rem; }
        .footer-btn { flex: 1; padding: 0.7rem; border-radius: 0.75rem; font-size: 0.8rem; font-weight: 700; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 0.5rem; }
        .footer-btn.primary { background: var(--primary); color: white; border: none; }
        .footer-btn.secondary { background: var(--surface-alt); border: 1px solid var(--glass-border); color: var(--text-muted); }

        .empty-state { text-align: center; margin-top: 4rem; }
        .empty-circle { width: 60px; height: 60px; border-radius: 50%; background: rgba(34, 197, 94, 0.05); display: flex; align-items: center; justify-content: center; margin: 0 auto 1rem; }

        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .tray-settings-panel { padding: 1rem 1.5rem; background: var(--surface-alt); border-bottom: 1px solid var(--glass-border); }
        .settings-toggle { display: flex; align-items: center; gap: 0.5rem; font-size: 0.75rem; margin-bottom: 0.4rem; cursor: pointer; }
        .btn-close-settings { width: 100%; padding: 0.4rem; margin-top: 0.5rem; border-radius: 0.4rem; border: 1px solid var(--glass-border); background: var(--surface); font-size: 0.7rem; font-weight: 700; cursor: pointer; }

        .notif-item.urgent { border-color: rgba(239, 68, 68, 0.2); background: rgba(239, 68, 68, 0.02); }
        .notif-item.urgent .notif-indicator { background: #ef4444; box-shadow: 0 0 10px #ef4444; animation: pulse 2s infinite; }

        @keyframes pulse { 0% { opacity: 0.4; } 50% { opacity: 1; } 100% { opacity: 0.4; } }
        @keyframes slideInRight { from { transform: translateX(100%); } to { transform: translateX(0); } }
        @keyframes slideInLeft { from { transform: translateX(-100%); } to { transform: translateX(0); } }
      `}</style>
    </>
  );
};

export default NotificationTray;
