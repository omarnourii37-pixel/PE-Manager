import React, { useState } from 'react';
import { 
  LifeBuoy, Plus, Search, MessageSquare, Clock, CheckCircle, 
  AlertCircle, ChevronRight, Send, Paperclip, X, Filter
} from 'lucide-react';

const SupportCenter = ({ t, lang, userRole }) => {
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [replyText, setReplyText] = useState('');

  const [ticketsData, setTicketsData] = useState([
    { 
      id: 'TKT-001', subject: 'Problème de connexion terminal', pe: 'Ali Ouali', category: 'Technique', priority: 'High', status: 'Ouvert', date: '2026-03-24T10:00:00',
      messages: [
        { sender: 'pe', text: "Bonjour, mon terminal affiche une erreur de connexion (Error 404) depuis ce matin. J'ai redémarré mais le problème persiste.", time: '10:05' },
        { sender: 'support', text: "Bonjour. Nous avons détecté une maintenance sur votre zone. Nous relançons le signal à distance, merci de patienter 5 minutes.", time: '10:15' }
      ]
    },
    { 
      id: 'TKT-002', subject: 'Erreur sur facture Mars', pe: 'Mourad IT', category: 'Facturation', priority: 'Medium', status: 'En cours', date: '2026-03-23T15:30:00',
      messages: [
        { sender: 'pe', text: "Bonjour, le montant de la facture de mars semble incorrect.", time: '09:00' },
        { sender: 'support', text: "Bonjour, je transmets votre demande au service facturation. Ils vont vérifier cela aujourd'hui.", time: '09:30' }
      ]
    },
    { 
      id: 'TKT-003', subject: 'Demande de rouleaux papier', pe: 'Hassan', category: 'Matériel', priority: 'Low', status: 'Résolu', date: '2026-03-22T09:00:00',
      messages: [
        { sender: 'pe', text: "Bonjour, il me faut 5 rouleaux de papier thermique s'il vous plaît.", time: '14:00' },
        { sender: 'support', text: "C'est noté, l'envoi est programmé pour demain matin.", time: '14:20' }
      ]
    }
  ]);

  const isRTL = lang === 'ar';
  if (!t || !t.common) return <div style={{ padding: '2rem', textAlign: 'center' }}>Chargement...</div>;

  const getStatusColor = (s) => {
    switch(s) {
      case 'Ouvert': return '#ef4444';
      case 'En cours': return '#f59e0b';
      case 'Résolu': return '#22c55e';
      default: return '#94a3b8';
    }
  };

  const filteredTickets = ticketsData.filter(ticket => {
    const matchesFilter = activeFilter === 'ALL' || ticket.status === activeFilter;
    const matchesSearch = ticket.subject.toLowerCase().includes(search.toLowerCase()) || 
                          ticket.pe.toLowerCase().includes(search.toLowerCase()) || 
                          ticket.id.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleSendReply = () => {
    if (!replyText.trim() || !selectedTicket) return;
    const newMsg = { 
      sender: 'support', 
      text: replyText, 
      time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) 
    };
    
    setTicketsData(prev => prev.map(t => {
      if (t.id === selectedTicket.id) {
        const updatedTicket = { ...t, messages: [...t.messages, newMsg] };
        setSelectedTicket(updatedTicket);
        return updatedTicket;
      }
      return t;
    }));
    setReplyText('');
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSendReply();
    }
  };

  const handleMarkResolved = () => {
    if (!selectedTicket) return;
    setTicketsData(prev => prev.map(t => {
      if (t.id === selectedTicket.id) {
        const updatedTicket = { ...t, status: 'Résolu' };
        setSelectedTicket(updatedTicket);
        return updatedTicket;
      }
      return t;
    }));
  };

  return (
    <div className="dashboard-view fade-in-up" style={{ direction: (lang === 'ar' ? 'rtl' : lang === 'en' ? 'ltr' : 'ltr') }}>
      
      {/* ══ HEADER ══════════════════════════════════════════ */}
      <div className="glass-panel reconciliation-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.25rem 2rem', borderRadius: '1.25rem', marginBottom: '2rem', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
          <div style={{ background: 'linear-gradient(135deg, var(--primary) 0%, #0ea5e9 100%)', padding: '0.85rem', borderRadius: '1rem', boxShadow: '0 4px 15px rgba(14, 165, 233, 0.3)' }}>
            <LifeBuoy color="white" size={24} />
          </div>
          <div style={{ textAlign: (lang === 'ar' ? 'right' : lang === 'en' ? 'left' : 'left') }}>
            <h2 style={{ margin: 0, fontSize: '1.4rem', fontWeight: '800' }}>{(lang === 'ar' ? 'مركز المساعدة' : lang === 'en' ? 'Help & Support' : 'Assistance & Support')}</h2>
            <p className="no-mobile" style={{ margin: '0.2rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              {(lang === 'ar' ? 'إدارة تذاكر الدعم الفني والتقني' : lang === 'en' ? 'Help & Technical Support Management' : 'Gestion des tickets de support et d\'assistance')}
            </p>
          </div>
        </div>
        <button onClick={() => setIsCreating(true)} className="btn-premium btn-premium-primary" style={{ padding: '0.65rem 1.25rem', fontSize: '0.85rem' }}>
          <Plus size={16} /> {(lang === 'ar' ? 'تذكرة جديدة' : lang === 'en' ? 'New Ticket' : 'Nouveau Ticket')}
        </button>
      </div>

      <div className="workflow-main-layout" style={{ gap: '1.5rem', minHeight: 'calc(100vh - 220px)' }}>
        
        {/* ══ TICKET LIST ══════════════════════════════════════════ */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', borderRadius: '1.25rem', padding: 0 }}>
          <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--glass-border)', background: 'var(--surface-alt)' }}>
             <div style={{ position: 'relative', marginBottom: '1rem' }}>
                <Search size={16} style={{ position: 'absolute', [(lang === 'ar' ? 'right' : lang === 'en' ? 'left' : 'left')]: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input type="text" placeholder={t.common.search} value={search} onChange={e=>setSearch(e.target.value)} style={{ width: '100%', padding: (lang === 'ar' ? '0.65rem 2.5rem 0.65rem 1rem' : lang === 'en' ? '0.65rem 1rem 0.65rem 2.5rem' : '0.65rem 1rem 0.65rem 2.5rem'), borderRadius: '2rem', border: '1px solid var(--glass-border)', background: 'var(--surface)', fontSize: '0.85rem', transition: 'all 0.3s' }} className="focus-ring" />
             </div>
             <div style={{ display: 'flex', gap: '0.4rem', overflowX: 'auto', paddingBottom: '0.2rem' }} className="custom-scrollbar hide-scrollbar">
                {['ALL', 'Ouvert', 'En cours', 'Résolu'].map(f => (
                  <button key={f} onClick={() => setActiveFilter(f)} style={{ padding: '0.35rem 0.85rem', borderRadius: '2rem', border: '1px solid', borderColor: activeFilter === f ? 'var(--primary)' : 'var(--glass-border)', background: activeFilter === f ? 'var(--primary)' : 'var(--surface)', color: activeFilter === f ? 'white' : 'var(--text-muted)', fontSize: '0.7rem', fontWeight: '700', cursor: 'pointer', whiteSpace: 'nowrap', transition: 'all 0.2s', boxShadow: activeFilter === f ? '0 4px 10px rgba(14, 165, 233, 0.2)' : 'none' }}>
                    {f === 'ALL' ? ((lang === 'ar' ? 'الكل' : lang === 'en' ? 'All' : 'Tous')) : f}
                  </button>
                ))}
             </div>
          </div>
          
          <div style={{ flex: 1, overflowY: 'auto', padding: '0.75rem' }} className="custom-scrollbar">
             {filteredTickets.length > 0 ? filteredTickets.map(ticket => (
               <div key={ticket.id} onClick={() => setSelectedTicket(ticket)} className="ticket-item" style={{ padding: '1rem', borderRadius: '1rem', background: selectedTicket?.id === ticket.id ? 'var(--surface-alt)' : 'transparent', border: '1px solid', borderColor: selectedTicket?.id === ticket.id ? 'var(--primary)' : 'transparent', cursor: 'pointer', marginBottom: '0.5rem', transition: 'all 0.2s', position: 'relative', overflow: 'hidden' }}>
                  {selectedTicket?.id === ticket.id && <div style={{ position: 'absolute', [(lang === 'ar' ? 'right' : lang === 'en' ? 'left' : 'left')]: 0, top: 0, bottom: 0, width: '4px', background: 'var(--primary)', borderTopRightRadius: isRTL ? 0 : '1rem', borderBottomRightRadius: isRTL ? 0 : '1rem', borderTopLeftRadius: isRTL ? '1rem' : 0, borderBottomLeftRadius: isRTL ? '1rem' : 0 }}></div>}
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
                     <span style={{ fontSize: '0.7rem', fontWeight: '800', color: selectedTicket?.id === ticket.id ? 'var(--primary)' : 'var(--text-main)' }}>{ticket.id}</span>
                     <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{new Date(ticket.date).toLocaleDateString()}</span>
                  </div>
                  <div style={{ fontWeight: '700', fontSize: '0.85rem', marginBottom: '0.5rem', textAlign: (lang === 'ar' ? 'right' : lang === 'en' ? 'left' : 'left'), color: 'var(--text-main)' }}>{ticket.subject}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
                     <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{ticket.pe}</span>
                     <span style={{ padding: '0.2rem 0.6rem', borderRadius: '1rem', fontSize: '0.65rem', fontWeight: '700', background: getStatusColor(ticket.status) + '15', color: getStatusColor(ticket.status) }}>{ticket.status}</span>
                  </div>
               </div>
             )) : (
               <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                 <AlertCircle size={32} style={{ opacity: 0.3, marginBottom: '1rem' }} />
                 <div>{(lang === 'ar' ? 'لا توجد تذاكر' : lang === 'en' ? 'No tickets found' : 'Aucun ticket trouvé')}</div>
               </div>
             )}
          </div>
        </div>

        {/* ══ TICKET DETAIL / CHAT / NEW TICKET ══════════════════════════════════════════ */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', background: 'var(--surface)', overflow: 'hidden', borderRadius: '1.25rem', padding: 0 }}>
          {isCreating ? (
            <div style={{ flex: 1, padding: '2.5rem', display: 'flex', flexDirection: 'column', overflowY: 'auto' }} className="custom-scrollbar">
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
                 <h3 style={{ margin: 0, fontSize: '1.3rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                   <div style={{ padding: '0.5rem', background: 'rgba(14, 165, 233, 0.1)', borderRadius: '0.75rem', color: 'var(--primary)' }}><Plus size={20} /></div>
                   {(lang === 'ar' ? 'إنشاء تذكرة جديدة' : lang === 'en' ? 'Create New Ticket' : 'Créer un nouveau ticket')}
                 </h3>
                 <button onClick={() => setIsCreating(false)} style={{ background: 'var(--surface-alt)', border: '1px solid var(--glass-border)', borderRadius: '50%', padding: '0.5rem', cursor: 'pointer', color: 'var(--text-muted)', transition: 'all 0.2s' }} className="hover-scale">
                   <X size={18} />
                 </button>
               </div>
               
               <div style={{ display: 'grid', gap: '1.5rem' }}>
                 <div className="form-group" style={{ textAlign: (lang === 'ar' ? 'right' : lang === 'en' ? 'left' : 'left') }}>
                   <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '700', fontSize: '0.8rem', color: 'var(--text-muted)' }}>{(lang === 'ar' ? 'الموضوع' : lang === 'en' ? 'Subject' : 'Sujet')}</label>
                   <input id="new-ticket-subject" type="text" placeholder={(lang === 'ar' ? 'موضوع التذكرة' : lang === 'en' ? 'Ticket subject' : 'Ex: Problème de connexion...')} style={{ width: '100%', padding: '0.85rem 1rem', borderRadius: '0.85rem', border: '1px solid var(--glass-border)', background: 'var(--surface-alt)', color: 'var(--text-main)', fontSize: '0.9rem', outline: 'none', transition: 'border-color 0.2s' }} className="focus-ring" />
                 </div>
                 
                 <div className="form-group" style={{ textAlign: (lang === 'ar' ? 'right' : lang === 'en' ? 'left' : 'left') }}>
                   <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '700', fontSize: '0.8rem', color: 'var(--text-muted)' }}>{(lang === 'ar' ? 'الفئة' : lang === 'en' ? 'Category' : 'Catégorie')}</label>
                   <select id="new-ticket-category" style={{ width: '100%', padding: '0.85rem 1rem', borderRadius: '0.85rem', border: '1px solid var(--glass-border)', background: 'var(--surface-alt)', color: 'var(--text-main)', fontSize: '0.9rem', outline: 'none', cursor: 'pointer' }}>
                      <option value="Technique">Technique</option>
                      <option value="Facturation">Facturation</option>
                      <option value="Matériel">Matériel</option>
                      <option value="Autre">Autre</option>
                   </select>
                 </div>
                 
                 <div className="form-group" style={{ display: 'flex', flexDirection: 'column', textAlign: (lang === 'ar' ? 'right' : lang === 'en' ? 'left' : 'left') }}>
                   <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '700', fontSize: '0.8rem', color: 'var(--text-muted)' }}>{(lang === 'ar' ? 'الوصف' : lang === 'en' ? 'Description' : 'Description détaillée')}</label>
                   <textarea id="new-ticket-desc" placeholder={(lang === 'ar' ? 'تفاصيل المشكلة...' : lang === 'en' ? 'Problem details...' : 'Décrivez votre problème en détail...')} style={{ width: '100%', minHeight: '180px', resize: 'vertical', padding: '1rem', borderRadius: '0.85rem', border: '1px solid var(--glass-border)', background: 'var(--surface-alt)', color: 'var(--text-main)', fontSize: '0.9rem', outline: 'none', fontFamily: 'inherit' }} className="focus-ring"></textarea>
                 </div>
               </div>
               
               <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2.5rem', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
                 <button onClick={() => setIsCreating(false)} className="btn-premium btn-premium-secondary" style={{ padding: '0.75rem 1.5rem' }}>
                   {t.common.cancel}
                 </button>
                 <button 
                   onClick={() => {
                     const subject = document.getElementById('new-ticket-subject').value;
                     const category = document.getElementById('new-ticket-category').value;
                     const desc = document.getElementById('new-ticket-desc').value;
                     if (!subject.trim() || !desc.trim()) return;
                     
                     const newId = 'TKT-' + String(ticketsData.length + 1).padStart(3, '0');
                     const newTicket = {
                       id: newId,
                       subject,
                       pe: userRole === 'AGENT' ? 'PE Utilisateur' : 'Admin Khidmati',
                       category,
                       priority: 'Medium',
                       status: 'Ouvert',
                       date: new Date().toISOString(),
                       messages: [
                         { sender: 'pe', text: desc, time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) }
                       ]
                     };
                     setTicketsData([newTicket, ...ticketsData]);
                     setSelectedTicket(newTicket);
                     setIsCreating(false);
                     setActiveFilter('ALL');
                     setSearch('');
                   }} 
                   className="btn-premium btn-premium-primary"
                   style={{ padding: '0.75rem 1.5rem' }}
                 >
                   <Send size={16} /> {(lang === 'ar' ? 'إرسال التذكرة' : lang === 'en' ? 'Submit Ticket' : 'Envoyer le ticket')}
                 </button>
               </div>
            </div>
          ) : selectedTicket ? (
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--surface)' }}>
              {/* Chat Header */}
              <div style={{ padding: '1.25rem 2rem', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
                 <div>
                    <h3 style={{ margin: '0 0 0.35rem 0', fontSize: '1.15rem', fontWeight: '800' }}>{selectedTicket.subject}</h3>
                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', fontSize: '0.8rem', color: 'var(--text-muted)', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row') }}>
                       <span>ID: <strong style={{ color: 'var(--text-main)' }}>{selectedTicket.id}</strong></span>
                       <span>•</span>
                       <span>{selectedTicket.pe}</span>
                       <span>•</span>
                       <span style={{ padding: '0.15rem 0.5rem', borderRadius: '1rem', background: 'var(--surface-alt)', border: '1px solid var(--glass-border)' }}>{selectedTicket.category}</span>
                    </div>
                 </div>
                 <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <span style={{ padding: '0.4rem 1rem', borderRadius: '2rem', background: getStatusColor(selectedTicket.status) + '15', color: getStatusColor(selectedTicket.status), fontSize: '0.8rem', fontWeight: '800' }}>
                       {selectedTicket.status}
                    </span>
                    {selectedTicket.status !== 'Résolu' && (
                      <button onClick={handleMarkResolved} className="btn-premium btn-premium-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }} title={(lang === 'ar' ? 'تحديد كـ محلول' : lang === 'en' ? 'Mark as resolved' : 'Marquer comme résolu')}>
                        <CheckCircle size={14} /> {(lang === 'ar' ? 'محلول' : lang === 'en' ? 'Resolve' : 'Clôturer')}
                      </button>
                    )}
                 </div>
              </div>
              
              {/* Chat Messages */}
              <div style={{ flex: 1, padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem', overflowY: 'auto' }} className="custom-scrollbar">
                 <div style={{ textAlign: 'center', margin: '1rem 0 2rem 0' }}>
                    <span style={{ fontSize: '0.7rem', padding: '0.3rem 0.8rem', background: 'var(--surface-alt)', borderRadius: '1rem', color: 'var(--text-muted)' }}>{new Date(selectedTicket.date).toLocaleDateString()}</span>
                 </div>
                 {selectedTicket.messages.map((msg, idx) => {
                   const isSupport = msg.sender === 'support';
                   const isRightAligned = isSupport ? (lang === 'ar' ? false : true) : (lang === 'ar' ? true : false);
                   
                   return (
                     <div key={idx} style={{ alignSelf: isRightAligned ? 'flex-end' : 'flex-start', maxWidth: '75%', display: 'flex', flexDirection: 'column', alignItems: isRightAligned ? 'flex-end' : 'flex-start', animation: 'fadeInUp 0.3s ease' }}>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.3rem', padding: '0 0.5rem' }}>
                           {isSupport ? 'Support Khidmati' : selectedTicket.pe}
                        </div>
                        <div style={{ padding: '1rem 1.25rem', background: isSupport ? 'linear-gradient(135deg, var(--primary), #0ea5e9)' : 'var(--surface-alt)', color: isSupport ? 'white' : 'var(--text-main)', borderRadius: isRightAligned ? '1.25rem 1.25rem 0 1.25rem' : '1.25rem 1.25rem 1.25rem 0', boxShadow: isSupport ? '0 4px 15px rgba(14, 165, 233, 0.2)' : '0 2px 5px rgba(0,0,0,0.05)', textAlign: (lang === 'ar' ? 'right' : lang === 'en' ? 'left' : 'left'), border: isSupport ? 'none' : '1px solid var(--glass-border)' }}>
                           <p style={{ margin: 0, fontSize: '0.9rem', lineHeight: '1.5' }}>{msg.text}</p>
                        </div>
                        <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '0.3rem', padding: '0 0.5rem', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                           <Clock size={10} /> {msg.time}
                        </div>
                     </div>
                   );
                 })}
              </div>

              {/* Chat Input */}
              <div style={{ padding: '1.25rem 2rem', background: 'var(--surface-alt)', borderTop: '1px solid var(--glass-border)' }}>
                 <div style={{ display: 'flex', gap: '0.75rem', background: 'var(--surface)', padding: '0.5rem', borderRadius: '2rem', border: '1px solid var(--glass-border)', alignItems: 'center', boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)', flexDirection: (lang === 'ar' ? 'row-reverse' : lang === 'en' ? 'row' : 'row'), transition: 'all 0.2s' }} className="focus-within-ring">
                    <button style={{ padding: '0.6rem', background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', borderRadius: '50%', transition: 'all 0.2s' }} className="hover-bg"><Paperclip size={18}/></button>
                    <input 
                      type="text" 
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder={(lang === 'ar' ? 'اكتب ردك هنا...' : lang === 'en' ? 'Write your response here...' : 'Écrivez votre réponse ici...')} 
                      style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: 'var(--text-main)', fontSize: '0.9rem', padding: '0.2rem 0.5rem' }} 
                      disabled={selectedTicket.status === 'Résolu'}
                    />
                    <button onClick={handleSendReply} className="btn-premium btn-premium-primary" style={{ padding: '0.65rem', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: (!replyText.trim() || selectedTicket.status === 'Résolu') ? 0.5 : 1 }} disabled={!replyText.trim() || selectedTicket.status === 'Résolu'}>
                      <Send size={16} style={{ transform: isRTL ? 'scaleX(-1)' : 'none', marginLeft: isRTL ? 0 : '-2px', marginRight: isRTL ? '-2px' : 0 }} />
                    </button>
                 </div>
                 {selectedTicket.status === 'Résolu' && (
                   <div style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.75rem' }}>
                     {(lang === 'ar' ? 'هذه التذكرة مغلقة. لا يمكنك الرد.' : lang === 'en' ? 'This ticket is closed. You cannot reply.' : 'Ce ticket est clôturé. Vous ne pouvez plus y répondre.')}
                   </div>
                 )}
              </div>
            </div>
          ) : (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', background: 'var(--surface-alt)', opacity: 0.8 }}>
               <div style={{ background: 'var(--surface)', padding: '2rem', borderRadius: '50%', marginBottom: '1.5rem', boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.05)' }}>
                 <MessageSquare size={48} color="var(--primary)" style={{ opacity: 0.5 }} />
               </div>
               <h3 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-main)' }}>{(lang === 'ar' ? 'لا توجد محادثة محددة' : lang === 'en' ? 'No conversation selected' : 'Aucune conversation sélectionnée')}</h3>
               <p style={{ margin: 0, fontSize: '0.9rem' }}>{(lang === 'ar' ? 'اختر تذكرة لعرض المحادثة أو قم بإنشاء تذكرة جديدة.' : lang === 'en' ? 'Select a ticket to view conversation or create a new one.' : 'Sélectionnez un ticket pour afficher les détails ou créez-en un nouveau.')}</p>
            </div>
          )}
        </div>
      </div>
      
      <style>{`
        .ticket-item:hover { background: var(--surface-alt) !important; transform: translateY(-1px); box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
        .hover-bg:hover { background: rgba(0,0,0,0.05) !important; color: var(--text-main) !important; }
        .focus-within-ring:focus-within { border-color: var(--primary) !important; box-shadow: 0 0 0 2px rgba(14, 165, 233, 0.1) !important; }
      `}</style>
    </div>
  );
};

export default SupportCenter;

