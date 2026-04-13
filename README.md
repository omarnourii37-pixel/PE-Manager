# Khidmati Backoffice — SRM Casablanca-Settat

> Système de gestion Back-Office pour les Points d'Encaissement (PE) du réseau **Khidmati** de la Société de la Régie du Maroc (SRM-CS).

[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2.4-brightgreen)](https://spring.io/)
[![React](https://img.shields.io/badge/React-18-blue)](https://reactjs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue)](https://www.postgresql.org/)

---

## 📋 Fonctionnalités

| Module | Description |
|---|---|
| **Workflow PE** | Gestion du cycle complet : Inscription → Qualification → Caution → SI → Activation |
| **Reporting** | Suivi automatisé des flux d'encaissements et de la provision par PE |
| **Tableau de bord BI** | Graphiques analytiques temps réel (courbes, camemberts) |
| **Facturation** | Génération de factures PDF par Point d'Encaissement |
| **Transactions** | Recherche filtrée et réconciliation bancaire |
| **Cartographie** | Carte dynamique des PE avec marqueurs colorés par statut |
| **Administration** | Gestion des utilisateurs, facturiers et journal d'audit système |
| **Multilingue** | Interface disponible en Français et Arabe |
| **Mode Sombre** | Thème clair/sombre avec persistance |

---

## 🏗️ Architecture

```
khidmati-backoffice/
├── backend/
│   ├── pe-service/        ← API principale Spring Boot (port 8080)
│   │   ├── entity/        ← Entités JPA (PE, Transaction, Invoice, User...)
│   │   ├── repository/    ← Repositories Spring Data JPA
│   │   ├── controller/    ← REST Controllers
│   │   ├── security/      ← JWT Filter + Config
│   │   └── config/        ← Security, CORS, Database Seeder
│   ├── auth-service/      ← (Placeholder microservice Auth)
│   └── payment-service/   ← (Placeholder microservice Paiement)
└── frontend/
    └── src/
        ├── App.jsx        ← Application React principale
        ├── App.css        ← Styles composants
        └── index.css      ← Design system / variables CSS
```

---

## 🚀 Démarrage Rapide

### Prérequis

- **Java 17+**
- **Maven 3.8+**
- **Node.js 18+ / npm**
- **PostgreSQL 15+**

### 1. Base de données

```sql
CREATE DATABASE khidmati_db;
-- Mot de passe par défaut : 123456
-- Configurable dans application.properties
```

### 2. Backend (Spring Boot)

```bash
cd backend/pe-service
mvn spring-boot:run
# API disponible sur http://localhost:8080
```

> Au démarrage, le seeder crée automatiquement les comptes de test.

### 3. Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
# Application sur http://localhost:5173
```

---

## 🔐 Comptes de Test

| Email | Mot de passe | Rôle |
|---|---|---|
| `agent@srm.ma` | `123456` | Agent Clientèle |
| `si@srm.ma` | `123456` | Responsable SI |
| `daf@srm.ma` | `123456` | Agent Financier |

---

## 🔧 Configuration

### Backend (`application.properties`)
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/khidmati_db
spring.datasource.username=postgres
spring.datasource.password=123456
server.port=8080
```

### Frontend (`.env`)
```env
VITE_API_URL=http://localhost:8080
```

---

## 📊 Endpoints API Principaux

| Méthode | Route | Description |
|---|---|---|
| `POST` | `/api/auth/login` | Authentification JWT |
| `GET` | `/api/pe` | Liste des points d'encaissement |
| `POST` | `/api/pe` | Créer un nouveau PE |
| `GET` | `/api/stats` | Statistiques globales + données BI |
| `GET` | `/api/transactions` | Liste des transactions |
| `GET` | `/api/admin/users` | Gestion des utilisateurs |
| `GET` | `/api/admin/logs` | Journal d'audit système |

---

## 🛡️ Sécurité

- **Authentification** : JWT stateless (Bearer Token)
- **CORS** : Restreint à `localhost:5173`
- **Sessions** : Entièrement sans état (`STATELESS`)
- **Mots de passe** : Hashés avec BCrypt

---

## 📦 Build Production

```bash
# Frontend
cd frontend
npm run build
# Dossier dist/ prêt pour déploiement

# Backend
cd backend/pe-service
mvn package -DskipTests
# JAR dans target/
```

---

## 👨‍💻 Équipe

**SRM Casablanca-Settat** — Direction des Systèmes d'Information (DSI)

---

*Version 1.0 — Avril 2026*