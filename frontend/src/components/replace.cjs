const fs = require('fs');
const path = require('path');

const fr_to_en = {
    'Annuler': 'Cancel',
    'Ajouter un Agent': 'Add Agent',
    'Créer un nouveau compte': 'Create New Account',
    'Email': 'Email',
    'Rôle': 'Role',
    'Liste des Utilisateurs': 'Users List',
    'Actif': 'Active',
    'Directions Provinciales': 'Provincial Directorates',
    'Liste des Facturiers': 'Billers List',
    'Ajouter...': 'Add...',
    'Utilisateurs': 'Users',
    'Configuration': 'Configuration',
    'Assistance & Support': 'Help & Support',
    'Base de Connaissances': 'Knowledge Base',
    'Guides et manuels d\'utilisation': 'Guides and manuals',
    'Contact Support': 'Contact Support',
    'Créer un Ticket': 'Create Ticket',
    'Historique des Tickets': 'Tickets History',
    'Télécharger PDF': 'Download PDF',
    'Voir Vidéo': 'Watch Video',
    'Urgent': 'Urgent',
    'Statut': 'Status',
    'Centre Financier': 'Financial Center',
    'Tableau de Bord': 'Dashboard',
    'Journal des Actions': 'Audit Trail',
    'Notifications': 'Notifications',
    'Voir': 'View',
    'Toutes': 'All',
    'Fermer': 'Close',
    'Nouveau': 'New',
    'Rechercher...': 'Search...',
    'Filtrer': 'Filter',
    'Exporter': 'Export',
    'Aucune donnée': 'No data',
    'Chargement...': 'Loading...',
    'Suivant': 'Next',
    'Retour': 'Back',
    'Confirmer': 'Confirm',
    'Rejeter': 'Reject',
    'Imprimer': 'Print',
    'Enregistrer': 'Save',
    'Détails': 'Details',
    'Opérations': 'Operations',
    'Système': 'System',
    'Pilotage': 'Pilotage',
    'Déconnexion': 'Logout',
    'Clair': 'Light',
    'Sombre': 'Dark',
    'Gestion des PE': 'PE Management',
    'Finances & Flux': 'Finance & Flows',
    'Administration': 'Administration',
    'Mode Sombre': 'Dark Mode',
    'Mode Clair': 'Light Mode',
    'Recherche de transactions...': 'Search transactions...',
    'Type': 'Type',
    'Montant': 'Amount',
    'Date': 'Date',
    'Réf': 'Ref',
    'Facturier': 'Biller',
    'Point PE': 'PE Point',
    'Reçu': 'Receipt',
    'Facture': 'Invoice',
    'Actions': 'Actions',
    'Utilisateur': 'User',
    'Agent': 'Agent',
    'Dernière connexion': 'Last login',
    'Division': 'Division',
    'Recherche d\'actions...': 'Search actions...',
    'Action': 'Action',
    'Détails de l\'action': 'Action details',
    'Adresse IP': 'IP Address',
    'Naviguer vers...': 'Navigate to...',
    'Dossier PE': 'PE Dossier',
    'Dépôt de garantie': 'Security deposit',
    'Paiement caution': 'Caution payment',
    'Activation compte': 'Account activation',
    'Création SI': 'IS creation',
    'Validation': 'Validation',
    'Qualification': 'Qualification',
    'Visite PE': 'PE Visit',
    'Signature contrat': 'Contract signature',
    'Dépôt provision': 'Provision deposit',
    'Validation provision': 'Provision validation',
    'Étape': 'Step',
    'Aucune notification': 'No notification',
    'Marquer tout comme lu': 'Mark all as read',
    'Rapprochement': 'Reconciliation',
    'Reporting Excel': 'Excel Reporting',
    'Factures / Reçus': 'Invoices / Receipts',
    'Dépôt demande': 'Application deposit',
    'Historique': 'History',
    'Nouveau Dossier': 'New Dossier',
    'Chercher un PE...': 'Search a PE...',
    'Détails du Dossier': 'Dossier Details',
    'Nom et Prénom': 'Full Name',
    'Adresse exacte': 'Exact Address',
    'Coordonnées GPS': 'GPS Coordinates',
    'Superficie (m²)': 'Area (m²)',
    'Téléphone': 'Phone',
    'Direction Provinciale': 'Provincial Directorate',
    'Valider l\'étape': 'Validate step',
    'مركز المساعدة': 'Help Center'
};

const translateToEn = (frText) => {
    return fr_to_en[frText] || frText;
};

const pattern = /isRTL\s*\?\s*(['"])(.*?)\1\s*:\s*(['"])(.*?)\3/g;

const files = fs.readdirSync('.');

files.forEach(file => {
    if (file.endsWith('.jsx')) {
        let content = fs.readFileSync(file, 'utf8');
        let count = 0;
        
        const newContent = content.replace(pattern, (match, quoteAr, arText, quoteFr, frText) => {
            count++;
            const enText = translateToEn(frText);
            // Escape any single quotes if they exist in the text to avoid breaking the ternary
            const escapedEnText = enText.replace(/'/g, "\\'");
            const escapedArText = arText.replace(/'/g, "\\'");
            const escapedFrText = frText.replace(/'/g, "\\'");
            
            return `(lang === 'ar' ? '${escapedArText}' : lang === 'en' ? '${escapedEnText}' : '${escapedFrText}')`;
        });
        
        if (count > 0) {
            console.log(`Updated ${count} occurrences in ${file}`);
            fs.writeFileSync(file, newContent);
        }
    }
});
