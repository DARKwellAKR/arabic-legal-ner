<div align="center">

# Arabic Legal NER System

**Extracts structured entities from Arabic legal documents using transformer-based NLP in a production-grade microservices architecture.**

[![Model F1](https://img.shields.io/badge/Model%20F1-~80%25-brightgreen?style=flat-square)](.)
[![AraBERT](https://img.shields.io/badge/Model-AraBERT%20v2-blue?style=flat-square)](https://huggingface.co/aubmindlab/bert-base-arabertv2)
[![Stack](https://img.shields.io/badge/Stack-React%20%2F%20Node.js%20%2F%20Flask%20%2F%20PyTorch-orange?style=flat-square)](.)
[![License](https://img.shields.io/badge/License-ISC-purple?style=flat-square)](.)

[Live Demo](https://your-demo-url.vercel.app) · [Hugging Face Model](https://huggingface.co/your-model) · [Video Walkthrough](#)

</div>

---

## What it does

Given a raw Arabic legal document — a property registration deed, a court ruling, a legal notice — this system identifies and tags all key entities in real time:

| Entity | Example |
|:---|:---|
| `CASE_NUM` | عدد 4521/2024 |
| `DATE` | 15 جانفي 2024 |
| `PER` | محمد علي البشير |
| `ORG` | المحكمة الابتدائية بتونس |
| `LOC` | ولاية القيروان |
| `LAW` | الفصل 305 من مجلة الالتزامات |
| `LEGAL_ACTION` | تفويت / حجز / إيداع |
| `LEGAL_DOC` | عقد البيع / رسم الملكية |

> **Graduation project (PFE) — Faculté des Sciences de Monastir, 2025–2026.**  
> Built in collaboration with Sadik Aouled.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        React Frontend                           │
│   NER Visualizer · Admin Dashboard · RTL Arabic / FR / EN       │
└────────────────────────────┬────────────────────────────────────┘
                             │ REST
┌────────────────────────────▼────────────────────────────────────┐
│                  Node.js / Express Gateway                       │
│   JWT Auth · RBAC (User / Admin / Super Admin) · Feedback Queue  │
└──────────────────┬──────────────────────────┬───────────────────┘
                   │ REST                      │ MongoDB
┌──────────────────▼─────────────┐   ┌────────▼──────────────────┐
│     Python / Flask AI Engine   │   │        MongoDB Atlas        │
│  AraBERT Fine-tuned (PyTorch)  │   │  Users · Annotations ·     │
│  Mistral AI OCR / AI Fix       │   │  Feedback · Corrections    │
│  Batch Processing API          │   └───────────────────────────┘
└────────────────────────────────┘
         │
┌────────▼────────────────────────────────────────────────────────┐
│                     Deployment                                   │
│   Vercel (Frontend) · Render (API) · Hugging Face Spaces (AI)   │
└─────────────────────────────────────────────────────────────────┘
```

---

## Model Performance

Fine-tuned on a hybrid dataset of ~2,500 annotated Tunisian Arabic legal documents (real + synthetic), with a held-out real-document test set.

| Metric | Score |
|:---|:---|
| Token Accuracy | ~90% |
| Average F1 | ~0.80 |
| Training Epochs | 5 |
| Base Model | `aubmindlab/bert-base-arabertv2` |
| Dataset Size | ~2,500 documents (500 manual + ~2,000 synthetic) |
| Entity Types | 8 (CASE_NUM, DATE, LAW, LEGAL_ACTION, LEGAL_DOC, LOC, ORG, PER) |

Training config: `LR=2e-5`, `batch=8`, `MAX_LENGTH=256`, weighted cross-entropy loss with inverse-sqrt class weights clipped to `[0.5, 5.0]`.

---

## Key Features

**AI Engine (Python / Flask)**
- Fine-tuned AraBERT with BIO tagging — handles Arabic subword tokenization edge cases
- Mistral AI integration for PDF scraping, Arabic OCR, and "AI Fix" reasoning on low-confidence spans
- Lazy model loading to avoid CUDA OOM on free-tier GPU deployment
- Batch processing endpoint (`/api/ner/batch`) for concurrent document workloads

**Secure API Gateway (Node.js / Express)**
- Role-Based Access Control: `User` → `Admin` → `Super Admin`
- HTTP-only JWT cookies, `helmet.js`, bcrypt hashing, locked CORS
- Human-in-the-loop feedback pipeline: user corrections → admin review queue → model retraining data

**Frontend Dashboard (React / Vite / Tailwind)**
- Live NER visualization with interactive token highlighting and confidence scores
- Manual entity correction UI with one-click AI re-fix
- Executive admin dashboard: annotation volume, model accuracy trends, user activity (Recharts)
- Full RTL support — Arabic, French, English via `i18next`

---

## Local Setup

**Prerequisites:** Node.js 20+, Python 3.10+, MongoDB 7.x, (optional) CUDA GPU

```bash
# 1. AI Engine — port 5001
cd ner-arabic-v2
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
python app.py

# 2. API Gateway — port 5000 ANOTHER POWERSHELL !!!!!
cd backend
npm install
cp .env.example .env   # add your Mistral + MongoDB keys // u can skip this one if already has keys in .env
npm run dev

# 3. Frontend — port 5173 ANOTHER POWERSHELL !!!!!
cd frontend
npm install
npm run dev
```

---

## Stack

| Layer | Technologies |
|:---|:---|
| Frontend | React 18, Vite, Tailwind CSS, Framer Motion, Recharts, i18next |
| Backend | Node.js 20, Express.js, MongoDB + Mongoose, JWT, Helmet.js |
| AI Engine | Python 3.10, Flask, PyTorch, HuggingFace Transformers, Mistral AI |
| Deployment | Vercel, Render, Hugging Face Spaces |

---

<div align="center">

**Faculté des Sciences de Monastir · PFE 2025–2026**

</div>
