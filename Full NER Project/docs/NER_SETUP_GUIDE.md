# Arabic NER Integration - Setup and Testing Guide

## 🎯 Overview

This guide will help you set up and test the integrated Arabic NER (Named Entity Recognition) system.

## 📋 Prerequisites

- Python 3.8+ installed
- Node.js 20+ installed
- MongoDB running
- All project files in place

---

## 🚀 Quick Start

### Step 1: Set Up Python NER Service

```bash
# Navigate to NER service directory
cd "C:\Users\samue\OneDrive\Bureau\NER ARABIC\ner-service"

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows PowerShell:
.\venv\Scripts\Activate.ps1
# On Windows CMD:
.\venv\Scripts\activate.bat

# Install dependencies
pip install -r requirements.txt

# Verify .env file exists and MODEL_PATH is correct
# The .env file should have:
# MODEL_PATH=../NER/arabert-ner-model

# Start the service
python app.py
```

**Expected output:**
```
🚀 Starting Arabic NER Microservice
============================================================
Model Path: C:\Users\samue\OneDrive\Bureau\NER ARABIC\NER\arabert-ner-model
Server: 0.0.0.0:5001
...
✅ Model loaded successfully! Server ready.
```

### Step 2: Start Node.js Backend

Open a **new terminal** (keep Python service running):

```bash
# Navigate to backend
cd "C:\Users\samue\OneDrive\Bureau\NER ARABIC\backend"

# Install dependencies (if not done)
npm install

# Start backend server
npm run dev
```

**Expected output:**
```
🚀 Server running in development mode on port 5000
```

### Step 3: Start React Frontend

Open **another new terminal**:

```bash
# Navigate to frontend
cd "C:\Users\samue\OneDrive\Bureau\NER ARABIC\frontend"

# Start frontend dev server
npm run dev
```

**Expected output:**
```
  VITE v... ready in ...ms
  ➜  Local:   http://localhost:5173/
```

---

## 🧪 Testing

### Test 1: Health Check (Python Service)

```bash
# In a new terminal
curl http://localhost:5001/health
```

**Expected response:**
```json
{
  "status": "healthy",
  "model_loaded": true,
  "device": "cpu",
  "labels": ["O", "B-CASE_NUM", ...]
}
```

### Test 2: Direct NER Extraction (Python Service)

```bash
curl -X POST http://localhost:5001/api/ner/extract \
  -H "Content-Type: application/json" \
  -d "{\"text\": \"في يوم الاثنين 12 فيفري 2024 زار الرئيس قيس سعيد البنك الوطني الفلاحي\"}"
```

**Expected response:**
```json
{
  "success": true,
  "entities": [
    {
      "type": "DATE",
      "text": "يوم الاثنين 12 فيفري 2024",
      "start": 3,
      "end": 29,
      "confidence": 0.95
    },
    {
      "type": "PER",
      "text": "قيس سعيد",
      "start": 43,
      "end": 52,
      "confidence": 0.98
    },
    ...
  ]
}
```

### Test 3: Backend Proxy (Requires Auth)

First, create a user account and log in through the frontend at `http://localhost:5173`

Then test the backend endpoint:

```bash
# You'll need the JWT token from login
curl -X POST http://localhost:5000/api/ner/extract \
  -H "Content-Type: application/json" \
  -H "Cookie: token=YOUR_JWT_TOKEN" \
  -d "{\"text\": \"في يوم الاثنين 12 فيفري 2024 زار الرئيس قيس سعيد البنك الوطني الفلاحي\"}"
```

### Test 4: Frontend Integration

1. Open browser to `http://localhost:5173`
2. Log in (or create an account)
3. Navigate to NER Demo page (you'll need to add this to your navigation)
4. Enter Arabic text:
   ```
   في يوم الاثنين 12 فيفري 2024 زار الرئيس قيس سعيد البنك الوطني الفلاحي
   ```
5. Click "استخراج الكيانات" (Extract Entities)
6. Verify entities are highlighted with colors

---

## 🔧 Troubleshooting

### Python Service Won't Start

**Problem:** Model path not found
```
⚠️  Warning: Model path does not exist
```

**Solution:**
Edit `ner-service/.env` and update `MODEL_PATH` to the correct absolute path:
```
MODEL_PATH=C:\Users\samue\OneDrive\Bureau\NER ARABIC\NER\arabert-ner-model
```

### Connection Refused Error

**Problem:** Backend can't reach Python service
```
NER service is not available
```

**Solution:**
1. Verify Python service is running on port 5001
2. Check firewall isn't blocking the port
3. Verify `NER_SERVICE_URL` in `backend/.env` is correct

### CORS Errors

**Problem:** Frontend can't access backend
```
CORS policy: No 'Access-Control-Allow-Origin' header
```

**Solution:**
Verify `CORS_ORIGIN` in `backend/.env` matches frontend URL:
```
CORS_ORIGIN=http://localhost:5173
```

---

## 📊 Entity Types

The model extracts these entity types:

| Type | Arabic | Description | Color |
|------|--------|-------------|-------|
| PER | شخص | Person names | Blue |
| ORG | منظمة | Organizations | Green |
| LOC | موقع | Locations | Purple |
| DATE | تاريخ | Dates | Yellow |
| LAW | قانون | Laws/Regulations | Red |
| LEGAL_ACTION | إجراء قانوني | Legal actions | Orange |
| LEGAL_DOC | وثيقة قانونية | Legal documents | Pink |
| CASE_NUM | رقم قضية | Case numbers | Indigo |

---

## 🎨 Next Steps

1. **Add NER Demo to Navigation**: Update your app routing to include the NER demo page
2. **Customize Colors**: Modify `ENTITY_COLORS` in `NERDemo.jsx` to match your design
3. **Add Persistence**: Save extracted entities to MongoDB
4. **Add Annotation**: Allow users to correct and improve entity labels
5. **Batch Processing**: Use the batch endpoint for processing multiple documents

---

## 📞 Support

If you encounter issues:

1. Check all three services are running (Python, Node.js, MongoDB)
2. Verify environment variables are set correctly
3. Check console logs for errors
4. Ensure model files are in the correct location
