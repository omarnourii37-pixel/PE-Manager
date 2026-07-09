import os, re

pattern = re.compile(r'isRTL\s*\?\s*([\'\"])(.*?)\1\s*:\s*([\'\"])(.*?)\3')

# A rough dictionary for French to English translation of common terms in these components
fr_to_en = {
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
    'Guides et manuels d\\'utilisation': 'Guides and manuals',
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
    'Recherche d\\'actions...': 'Search actions...',
    'Action': 'Action',
    'Détails de l\\'action': 'Action details',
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
    'Valider l\\'étape': 'Validate step'
}

def translate_to_en(fr_text):
    if fr_text in fr_to_en:
        return fr_to_en[fr_text]
    # Fallback: uppercase first letter or just return FR if not found
    return fr_text

def process_match(match):
    quote_ar = match.group(1)
    ar_text = match.group(2)
    quote_fr = match.group(3)
    fr_text = match.group(4)
    
    en_text = translate_to_en(fr_text)
    
    # We replace: isRTL ? 'ar' : 'fr'
    # With: lang === 'ar' ? 'ar' : lang === 'en' ? 'en' : 'fr'
    # Note: we need to handle the quotes correctly.
    replacement = f"(lang === 'ar' ? {quote_ar}{ar_text}{quote_ar} : lang === 'en' ? {quote_fr}{en_text}{quote_fr} : {quote_fr}{fr_text}{quote_fr})"
    return replacement

for f in os.listdir('.'):
    if f.endswith('.jsx'):
        content = open(f, encoding='utf-8').read()
        
        # Replace the pattern
        new_content, count = pattern.subn(process_match, content)
        
        if count > 0:
            print(f"Updated {count} occurrences in {f}")
            with open(f, 'w', encoding='utf-8') as out:
                out.write(new_content)
