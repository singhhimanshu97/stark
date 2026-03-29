import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import multer from 'multer';
import fs from 'fs/promises';
import path from 'path';
import pdfParse from 'pdf-parse';
import { readStructure, writeStructure, getChapterRef } from './dataStore.js';
import { generateQuestions } from './modelClient.js';

const app = express();
const port = process.env.PORT || 4000;
const uploadDir = path.resolve(process.cwd(), 'backend/uploads');

await fs.mkdir(uploadDir, { recursive: true });

app.use(cors());
app.use(express.json({ limit: '4mb' }));
app.use('/uploads', express.static(uploadDir));

const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, uploadDir),
  filename: (_, file, cb) => {
    const safe = file.originalname.replace(/\s+/g, '-');
    cb(null, `${Date.now()}-${safe}`);
  }
});

const upload = multer({
  storage,
  fileFilter: (_, file, cb) => {
    if (file.mimetype === 'application/pdf') return cb(null, true);
    cb(new Error('Only PDF files are allowed.'));
  }
});

app.get('/api/structure', async (_, res) => {
  const structure = await readStructure();
  res.json(structure);
});

app.post('/api/chapters/:classId/:subject/:chapterId/upload', upload.single('pdf'), async (req, res) => {
  try {
    const { classId, subject, chapterId } = req.params;

    if (!req.file) {
      return res.status(400).json({ message: 'No PDF uploaded.' });
    }

    const structure = await readStructure();
    const chapter = getChapterRef(structure, classId, subject, chapterId);

    chapter.pdfPath = req.file.path;
    chapter.fileName = req.file.originalname;

    await writeStructure(structure);

    res.json({ message: 'PDF uploaded successfully.', chapter });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

app.post('/api/questions', async (req, res) => {
  try {
    const { classId, subject, chapterId, markType, provider, apiKey, model, baseURL } = req.body;
    const structure = await readStructure();
    const chapter = getChapterRef(structure, classId, subject, chapterId);

    if (!chapter.pdfPath) {
      return res.status(400).json({ message: 'Upload a chapter PDF first.' });
    }

    const buffer = await fs.readFile(chapter.pdfPath);
    const parsed = await pdfParse(buffer);
    const chapterText = parsed.text?.slice(0, 16000) || '';

    const raw = await generateQuestions({
      provider,
      apiKey,
      model,
      baseURL,
      classId,
      subject,
      chapterId,
      markType,
      chapterText
    });

    let questions;
    try {
      questions = JSON.parse(raw);
      if (!Array.isArray(questions)) throw new Error('Output is not an array.');
    } catch {
      questions = raw
        .split('\n')
        .map((line) => line.replace(/^[-*\d.\s]+/, '').trim())
        .filter(Boolean);
    }

    res.json({ questions });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

app.get('/api/health', (_, res) => {
  res.json({ ok: true, at: new Date().toISOString() });
});

app.listen(port, () => {
  console.log(`Backend running on http://localhost:${port}`);
});
