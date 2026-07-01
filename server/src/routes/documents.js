import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import os from 'os';
import fs from 'fs/promises';
import { extractText } from '../services/fileExtract.js';
import {
  ingestDocument,
  listIngestedDocuments,
  deleteDocument,
} from '../services/vectorStore.js';

const router = Router();
const upload = multer({ dest: os.tmpdir() });

const VALID_TYPES = ['PRD', 'FRD', 'TRD', 'BRD', 'MoM', 'general'];

// POST /api/documents/upload - upload a file to ingest into the vector store
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    const { docType, title } = req.body;
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    if (!VALID_TYPES.includes(docType)) {
      return res.status(400).json({ error: `docType must be one of ${VALID_TYPES.join(', ')}` });
    }

    const content = await extractText(req.file.path, req.file.originalname);
    await fs.unlink(req.file.path).catch(() => {});

    if (!content || content.trim().length < 20) {
      return res.status(400).json({ error: 'Could not extract meaningful text from file' });
    }

    const result = await ingestDocument({
      title: title || req.file.originalname,
      docType,
      sourceFile: req.file.originalname,
      content,
    });

    res.json({ success: true, ...result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/documents/text - ingest raw pasted text
router.post('/text', async (req, res) => {
  try {
    const { docType, title, content } = req.body;
    if (!VALID_TYPES.includes(docType)) {
      return res.status(400).json({ error: `docType must be one of ${VALID_TYPES.join(', ')}` });
    }
    if (!content || content.trim().length < 20) {
      return res.status(400).json({ error: 'Content too short' });
    }

    const result = await ingestDocument({
      title: title || 'Untitled reference',
      docType,
      sourceFile: title,
      content,
    });

    res.json({ success: true, ...result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/documents - list all ingested reference documents
router.get('/', async (req, res) => {
  try {
    const docs = await listIngestedDocuments();
    res.json({ documents: docs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/documents/:docId
router.delete('/:docId', async (req, res) => {
  try {
    const result = await deleteDocument(req.params.docId);
    res.json({ success: true, ...result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
