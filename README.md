# School Question Generator (Classes 1-3)

This project is a **full-stack app from scratch** with:

- Front-end for Class 1, Class 2, Class 3
- Each class has subjects: **Science** and **Maths**
- Each subject has chapters: **Chapter 1, Chapter 2, Chapter 3**
- Each chapter can store/upload a PDF
- Buttons: **1 Mark Questions** and **2 Mark Questions**
- AI model integration options:
  - ChatGPT (OpenAI)
  - Gemini
  - Local open-source model through Ollama
  - Any OpenAI-compatible endpoint

---

## 1) Prerequisites

Install these first:

1. Node.js (LTS) from https://nodejs.org
2. npm (comes with Node.js)
3. (Optional) Ollama from https://ollama.com for local model usage

Verify installation:

```bash
node -v
npm -v
```

---

## 2) Project structure

```text
stark/
  backend/
    data/chapters.json
    src/dataStore.js
    src/modelClient.js
    src/server.js
    uploads/
  frontend/
    src/App.jsx
    src/main.jsx
    src/styles.css
    index.html
  package.json
```

---

## 3) Setup and run (very beginner-friendly)

Open terminal in project root (`/workspace/stark` or your local clone):

### Step A: Install dependencies

```bash
npm install
npm run install:all
```

### Step B: Start app (frontend + backend together)

```bash
npm run dev
```

After this:

- Frontend: http://localhost:5173
- Backend API: http://localhost:4000

---

## 4) How to use the app

1. Open `http://localhost:5173`
2. Select Class, Subject, Chapter
3. Upload chapter PDF
4. Choose AI provider and model settings
5. Click:
   - `1 Mark Questions`
   - `2 Mark Questions`
6. Questions appear in the list below

---

## 5) Provider setup examples

## A) ChatGPT (OpenAI)

- Provider: `ChatGPT (OpenAI)`
- API Key: your OpenAI API key
- Model: `gpt-4o-mini` (or any model you have access to)
- Base URL: leave empty

## B) Gemini

- Provider: `Gemini`
- API Key: your Gemini API key
- Model: `gemini-1.5-flash`
- Base URL: leave empty

## C) Local open-source model (Ollama)

First pull one model locally:

```bash
ollama pull llama3.1
```

Then in app:

- Provider: `Local open-source model (Ollama)`
- API Key: can stay empty
- Model: `llama3.1`
- Base URL: `http://localhost:11434/v1`

This gives you a place to use your own open-source model locally.

## D) Any OpenAI-compatible server

If you run your own endpoint:

- Provider: `Any OpenAI-compatible endpoint`
- API Key: your server key/token
- Model: your model id
- Base URL: your endpoint (example: `http://localhost:8000/v1`)

---

## 6) API endpoints (backend)

- `GET /api/health` → health check
- `GET /api/structure` → classes/subjects/chapters + PDF metadata
- `POST /api/chapters/:classId/:subject/:chapterId/upload` → upload chapter PDF
- `POST /api/questions` → generate 1-mark or 2-mark questions

---

## 7) Notes for production

- Never expose API keys in frontend in real production. Use server-side secrets.
- Add authentication for users/schools.
- Use a database (Postgres/Mongo) instead of JSON files.
- Add better PDF extraction/cleaning for better question quality.

---

## 8) Troubleshooting

### Problem: "Upload a chapter PDF first"
Upload PDF for selected class/subject/chapter before generating.

### Problem: model errors
- Check API key
- Check model name
- Check base URL
- Ensure Ollama is running if using local model

### Problem: CORS or connection errors
- Confirm backend is running on port 4000
- Confirm frontend is running on 5173

